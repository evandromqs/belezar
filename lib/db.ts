import { Pool, types, type PoolClient, type QueryResultRow } from "pg";
import { SCHEMA_SQL } from "./schema";

// bigint (COUNT) -> number; DATE -> "YYYY-MM-DD" (sem fuso)
types.setTypeParser(20, (v) => Number(v));
types.setTypeParser(1082, (v) => v);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Linha = Record<string, any>;
type Param = string | number | null;

const g = globalThis as unknown as { __belezarPool?: Pool; __belezarSchema?: Promise<void> };

function pool(): Pool {
  if (!g.__belezarPool) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error("DATABASE_URL não definida (integração Neon na Vercel ou .env.local).");
    g.__belezarPool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10_000 });
  }
  return g.__belezarPool;
}

/** Aplica schema.sql (idempotente) uma vez por instância; o advisory lock evita corrida entre cold starts. */
function garantirSchema(): Promise<void> {
  if (!g.__belezarSchema) {
    g.__belezarSchema = (async () => {
      const c = await pool().connect();
      try {
        await c.query("BEGIN");
        await c.query("SELECT pg_advisory_xact_lock(727274)");
        await c.query(SCHEMA_SQL);
        await c.query("COMMIT");
      } catch (e) {
        await c.query("ROLLBACK").catch(() => {});
        throw e;
      } finally {
        c.release();
      }
    })().catch((e) => {
      g.__belezarSchema = undefined;
      throw e;
    });
  }
  return g.__belezarSchema;
}

// Troca "?" por $1, $2... para manter o SQL legível.
const numerar = (sql: string) => {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
};

type Consulta = {
  query: (t: string, v?: Param[]) => Promise<{ rows: QueryResultRow[]; rowCount: number | null }>;
};

function ligar(q: () => Promise<Consulta>) {
  const rodar = async (sql: string, p: Param[]) => (await q()).query(numerar(sql), p);
  return {
    todos: async (sql: string, ...p: Param[]) => (await rodar(sql, p)).rows as Linha[],
    um: async (sql: string, ...p: Param[]) => (await rodar(sql, p)).rows[0] as Linha | undefined,
    exec: async (sql: string, ...p: Param[]) => {
      await rodar(sql, p);
    },
    /** INSERT que devolve o id criado. */
    inserir: async (sql: string, ...p: Param[]) => (await rodar(sql + " RETURNING id", p)).rows[0].id as number,
  };
}

export type Banco = ReturnType<typeof ligar>;

const padrao = ligar(async () => {
  await garantirSchema();
  return pool();
});
export const { todos, um, exec, inserir } = padrao;

export async function transacao<T>(fn: (tx: Banco) => Promise<T>): Promise<T> {
  await garantirSchema();
  const c: PoolClient = await pool().connect();
  try {
    await c.query("BEGIN");
    const r = await fn(ligar(async () => c));
    await c.query("COMMIT");
    return r;
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

export const violouExclusao = (e: unknown) => (e as { code?: string })?.code === "23P01";
