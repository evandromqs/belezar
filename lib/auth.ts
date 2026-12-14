import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { um, type Linha } from "./db";

const COOKIE = "belezar_sessao";
const DURACAO = 60 * 60 * 24 * 30;

function segredo(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const arq = path.join(process.cwd(), "data", ".segredo");
  try {
    return fs.readFileSync(arq, "utf8");
  } catch {
    const s = crypto.randomBytes(32).toString("hex");
    fs.mkdirSync(path.dirname(arq), { recursive: true });
    fs.writeFileSync(arq, s, { mode: 0o600 });
    return s;
  }
}

const assinar = (v: string) => crypto.createHmac("sha256", segredo()).update(v).digest("hex");

export function hashSenha(senha: string) {
  const sal = crypto.randomBytes(16).toString("hex");
  const h = crypto.scryptSync(senha, sal, 64).toString("hex");
  return `${sal}:${h}`;
}

export function confereSenha(senha: string, guardado: string) {
  const [sal, h] = guardado.split(":");
  if (!sal || !h) return false;
  const calc = crypto.scryptSync(senha, sal, 64);
  const orig = Buffer.from(h, "hex");
  return orig.length === calc.length && crypto.timingSafeEqual(orig, calc);
}

export async function iniciarSessao(usuarioId: number) {
  const exp = Math.floor(Date.now() / 1000) + DURACAO;
  const base = `${usuarioId}.${exp}`;
  (await cookies()).set(COOKIE, `${base}.${assinar(base)}`, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: DURACAO,
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_INSECURE !== "1",
  });
}

export async function encerrarSessao() {
  (await cookies()).delete(COOKIE);
}

export type Usuario = { id: number; nome: string; email: string; papel: "cliente" | "dono"; telefone: string | null };

export async function usuarioAtual(): Promise<Usuario | null> {
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c) return null;
  const [id, exp, sig] = c.split(".");
  if (!id || !exp || !sig) return null;
  const esperado = assinar(`${id}.${exp}`);
  const a = Buffer.from(sig), b = Buffer.from(esperado);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  if (Number(exp) < Date.now() / 1000) return null;
  const u = um("SELECT id, nome, email, papel, telefone FROM usuarios WHERE id = ?", Number(id));
  return (u as Usuario) ?? null;
}

export async function exigirUsuario(papel?: "cliente" | "dono", voltar = "/") {
  const u = await usuarioAtual();
  if (!u) redirect(`/entrar?proximo=${encodeURIComponent(voltar)}`);
  if (papel && u.papel !== papel) redirect(u.papel === "dono" ? "/painel" : "/meus-agendamentos");
  return u;
}

export async function salaoDoDono(donoId: number): Promise<Linha | undefined> {
  return um("SELECT * FROM saloes WHERE dono_id = ?", donoId);
}
