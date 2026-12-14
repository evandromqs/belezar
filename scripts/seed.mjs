// Dados de demonstração: node scripts/seed.mjs  (apaga o banco atual de demonstração se SEED_RESET=1)
import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import path from "node:path";

const caminho = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "belezar.db");
const db = new DatabaseSync(caminho);
db.exec("PRAGMA foreign_keys = ON");
const hash = (s) => { const sal = crypto.randomBytes(16).toString("hex"); return `${sal}:${crypto.scryptSync(s, sal, 64).toString("hex")}`; };
const tabela = db.prepare("SELECT name FROM sqlite_master WHERE name='usuarios'").get();
if (!tabela) { console.error("Rode o app uma vez (npm run dev) para criar as tabelas."); process.exit(1); }
if (db.prepare("SELECT 1 FROM usuarios WHERE email='dono@demo.com'").get()) { console.log("Dados de demonstração já existem."); process.exit(0); }

const dono = db.prepare("INSERT INTO usuarios (nome,email,senha_hash,papel) VALUES (?,?,?,'dono')").run("Marina Souza", "dono@demo.com", hash("demo123")).lastInsertRowid;
db.prepare("INSERT INTO usuarios (nome,email,senha_hash,papel) VALUES (?,?,?,'cliente')").run("Carla Lima", "cliente@demo.com", hash("demo123"));
const hoje = new Date(); hoje.setDate(hoje.getDate() + 30);
const salao = db.prepare(`INSERT INTO saloes (dono_id,nome,slug,cidade,endereco,telefone,descricao,abre,fecha,dias,fundador,teste_ate)
  VALUES (?,?,?,?,?,?,?,?,?,?,1,?)`).run(dono, "Studio Marina", "studio-marina-sao-paulo", "São Paulo", "Rua das Flores, 120 · Pinheiros", "(11) 99999-0000",
  "Cortes, coloração e cuidados com as unhas em um espaço acolhedor.", 540, 1140, "1,2,3,4,5,6", hoje.toISOString().slice(0, 10)).lastInsertRowid;
const serv = {};
for (const [n, d, p] of [["Corte feminino", 60, 9000], ["Escova", 45, 6000], ["Coloração", 120, 18000], ["Manicure", 45, 4000], ["Barba", 30, 3500]])
  serv[n] = db.prepare("INSERT INTO servicos (salao_id,nome,duracao,preco) VALUES (?,?,?,?)").run(salao, n, d, p).lastInsertRowid;
const profs = [["Camila", "Cabeleireira", ["Corte feminino", "Escova", "Coloração"]], ["Dani", "Manicure", ["Manicure"]], ["Rafa", "Barbeiro e cabeleireiro", ["Corte feminino", "Barba"]]];
for (const [n, e, ss] of profs) {
  const id = db.prepare("INSERT INTO profissionais (salao_id,nome,especialidade) VALUES (?,?,?)").run(salao, n, e).lastInsertRowid;
  for (const s of ss) db.prepare("INSERT INTO profissional_servicos VALUES (?,?)").run(id, serv[s]);
}
console.log("Pronto. Dono: dono@demo.com / demo123 · Cliente: cliente@demo.com / demo123");
