import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";

const caminho = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "belezar.db");

const g = globalThis as unknown as { __belezarDb?: DatabaseSync };

function abrir() {
  fs.mkdirSync(path.dirname(caminho), { recursive: true });
  const d = new DatabaseSync(caminho);
  d.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha_hash TEXT NOT NULL,
      papel TEXT NOT NULL CHECK (papel IN ('cliente','dono')),
      telefone TEXT,
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS saloes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dono_id INTEGER NOT NULL UNIQUE REFERENCES usuarios(id),
      nome TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      cidade TEXT NOT NULL,
      endereco TEXT,
      telefone TEXT,
      descricao TEXT,
      abre INTEGER NOT NULL DEFAULT 540,
      fecha INTEGER NOT NULL DEFAULT 1140,
      dias TEXT NOT NULL DEFAULT '1,2,3,4,5,6',
      fundador INTEGER NOT NULL DEFAULT 0,
      teste_ate TEXT,
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS servicos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      salao_id INTEGER NOT NULL REFERENCES saloes(id) ON DELETE CASCADE,
      nome TEXT NOT NULL,
      duracao INTEGER NOT NULL CHECK (duracao > 0),
      preco INTEGER NOT NULL CHECK (preco >= 0),
      ativo INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS profissionais (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      salao_id INTEGER NOT NULL REFERENCES saloes(id) ON DELETE CASCADE,
      nome TEXT NOT NULL,
      especialidade TEXT,
      ativo INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS profissional_servicos (
      profissional_id INTEGER NOT NULL REFERENCES profissionais(id) ON DELETE CASCADE,
      servico_id INTEGER NOT NULL REFERENCES servicos(id) ON DELETE CASCADE,
      PRIMARY KEY (profissional_id, servico_id)
    );

    CREATE TABLE IF NOT EXISTS agendamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      salao_id INTEGER NOT NULL REFERENCES saloes(id),
      servico_id INTEGER NOT NULL REFERENCES servicos(id),
      profissional_id INTEGER NOT NULL REFERENCES profissionais(id),
      cliente_id INTEGER NOT NULL REFERENCES usuarios(id),
      data TEXT NOT NULL,
      inicio INTEGER NOT NULL,
      fim INTEGER NOT NULL,
      preco INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmado' CHECK (status IN ('confirmado','cancelado')),
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_ag_prof_data ON agendamentos(profissional_id, data);
    CREATE INDEX IF NOT EXISTS idx_ag_cliente ON agendamentos(cliente_id);
    CREATE INDEX IF NOT EXISTS idx_ag_salao_data ON agendamentos(salao_id, data);

    CREATE TABLE IF NOT EXISTS lista_espera (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      whatsapp TEXT,
      salao TEXT NOT NULL,
      cidade TEXT NOT NULL,
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  return d;
}

export const db: DatabaseSync = (g.__belezarDb ??= abrir());

// Helpers tipados de forma simples.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Linha = Record<string, any>;
export const todos = (sql: string, ...p: (string | number | null)[]) => db.prepare(sql).all(...p).map((r) => ({ ...r })) as Linha[];
export const um = (sql: string, ...p: (string | number | null)[]) => {
  const r = db.prepare(sql).get(...p);
  return r ? ({ ...r } as Linha) : undefined; // node:sqlite devolve objetos sem protótipo
};
export const exec = (sql: string, ...p: (string | number | null)[]) => db.prepare(sql).run(...p);

export function transacao<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const r = fn();
    db.exec("COMMIT");
    return r;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
