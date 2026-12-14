// Dados de demonstração (Postgres). Uso: DATABASE_URL=... npm run seed
import pg from "pg";
import fs from "node:fs";
import crypto from "node:crypto";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) { console.error("Defina DATABASE_URL."); process.exit(1); }
const c = new pg.Client({ connectionString: url });
await c.connect();
await c.query(fs.readFileSync("schema.sql", "utf8"));
const hash = (s) => { const sal = crypto.randomBytes(16).toString("hex"); return `${sal}:${crypto.scryptSync(s, sal, 64).toString("hex")}`; };
const q = async (sql, p = []) => (await c.query(sql, p)).rows;

if ((await q("SELECT 1 FROM usuarios WHERE email='dono@demo.com'")).length) { console.log("Dados de demonstração já existem."); await c.end(); process.exit(0); }
const [{ id: dono }] = await q("INSERT INTO usuarios (nome,email,senha_hash,papel) VALUES ($1,$2,$3,'dono') RETURNING id", ["Marina Souza", "dono@demo.com", hash("demo123")]);
await q("INSERT INTO usuarios (nome,email,senha_hash,papel) VALUES ($1,$2,$3,'cliente')", ["Carla Lima", "cliente@demo.com", hash("demo123")]);
const fim = new Date(); fim.setDate(fim.getDate() + 30);
const [{ id: salao }] = await q(`INSERT INTO saloes (dono_id,nome,slug,cidade,endereco,telefone,descricao,abre,fecha,dias,fundador,teste_ate)
  VALUES ($1,$2,$3,$4,$5,$6,$7,540,1140,'1,2,3,4,5,6',1,$8) RETURNING id`,
  [dono, "Studio Marina", "studio-marina-sao-paulo", "São Paulo", "Rua das Flores, 120 · Pinheiros", "(11) 99999-0000", "Cortes, coloração e cuidados com as unhas em um espaço acolhedor.", fim.toISOString().slice(0, 10)]);
const serv = {};
for (const [n, d, p] of [["Corte feminino", 60, 9000], ["Escova", 45, 6000], ["Coloração", 120, 18000], ["Manicure", 45, 4000], ["Barba", 30, 3500]])
  serv[n] = (await q("INSERT INTO servicos (salao_id,nome,duracao,preco) VALUES ($1,$2,$3,$4) RETURNING id", [salao, n, d, p]))[0].id;
for (const [n, e, ss] of [["Camila", "Cabeleireira", ["Corte feminino", "Escova", "Coloração"]], ["Dani", "Manicure", ["Manicure"]], ["Rafa", "Barbeiro e cabeleireiro", ["Corte feminino", "Barba"]]]) {
  const [{ id }] = await q("INSERT INTO profissionais (salao_id,nome,especialidade) VALUES ($1,$2,$3) RETURNING id", [salao, n, e]);
  for (const s of ss) await q("INSERT INTO profissional_servicos VALUES ($1,$2)", [id, serv[s]]);
}
console.log("Pronto. Dono: dono@demo.com / demo123 · Cliente: cliente@demo.com / demo123");
await c.end();
