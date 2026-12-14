// Cria (ou recria) logins de teste com senhas ALEATÓRIAS, geradas na hora e só impressas no terminal.
// Uso: DATABASE_URL="<url do Neon>" npm run teste:logins
// Rodar de novo troca as senhas e mantém o salão de exemplo. Para apagar: npm run teste:logins -- --remover
import pg from "pg";
import fs from "node:fs";
import crypto from "node:crypto";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) { console.error("Defina DATABASE_URL (a mesma do projeto na Vercel/Neon)."); process.exit(1); }

const EMAIL_DONO = "dono.teste@belezar.app";
const EMAIL_CLIENTE = "cliente.teste@belezar.app";
const alfabeto = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const senhaAleatoria = (n = 14) => Array.from(crypto.randomBytes(n), (b) => alfabeto[b % alfabeto.length]).join("");
const hash = (s) => { const sal = crypto.randomBytes(16).toString("hex"); return `${sal}:${crypto.scryptSync(s, sal, 64).toString("hex")}`; };

const c = new pg.Client({ connectionString: url });
await c.connect();
const q = async (sql, p = []) => (await c.query(sql, p)).rows;
await c.query(fs.readFileSync("schema.sql", "utf8"));

if (process.argv.includes("--remover")) {
  const [d] = await q("SELECT id FROM usuarios WHERE email = $1", [EMAIL_DONO]);
  const [cl] = await q("SELECT id FROM usuarios WHERE email = $1", [EMAIL_CLIENTE]);
  if (cl) { await q("DELETE FROM agendamentos WHERE cliente_id = $1", [cl.id]); await q("DELETE FROM usuarios WHERE id = $1", [cl.id]); }
  if (d) {
    const [s] = await q("SELECT id FROM saloes WHERE dono_id = $1", [d.id]);
    if (s) { await q("DELETE FROM agendamentos WHERE salao_id = $1", [s.id]); await q("DELETE FROM saloes WHERE id = $1", [s.id]); }
    await q("DELETE FROM usuarios WHERE id = $1", [d.id]);
  }
  console.log("Logins e salão de teste removidos.");
  await c.end(); process.exit(0);
}

const senhaDono = senhaAleatoria(), senhaCliente = senhaAleatoria();
let [dono] = await q("SELECT id FROM usuarios WHERE email = $1", [EMAIL_DONO]);
if (dono) await q("UPDATE usuarios SET senha_hash = $1 WHERE id = $2", [hash(senhaDono), dono.id]);
else [dono] = await q("INSERT INTO usuarios (nome,email,senha_hash,papel) VALUES ($1,$2,$3,'dono') RETURNING id", ["Dono de Teste", EMAIL_DONO, hash(senhaDono)]);
const [cli] = await q("SELECT id FROM usuarios WHERE email = $1", [EMAIL_CLIENTE]);
if (cli) await q("UPDATE usuarios SET senha_hash = $1 WHERE id = $2", [hash(senhaCliente), cli.id]);
else await q("INSERT INTO usuarios (nome,email,senha_hash,papel) VALUES ($1,$2,$3,'cliente')", ["Cliente de Teste", EMAIL_CLIENTE, hash(senhaCliente)]);

let [salao] = await q("SELECT id FROM saloes WHERE dono_id = $1", [dono.id]);
if (!salao) {
  const slug = "salao-de-teste-" + crypto.randomBytes(2).toString("hex");
  [salao] = await q(`INSERT INTO saloes (dono_id,nome,slug,cidade,endereco,telefone,descricao,abre,fecha,dias,fundador)
    VALUES ($1,'Salão de Teste','${slug}','São Paulo','Rua de Teste, 100 · Centro','(11) 90000-0000','Salão de exemplo para testar a interface.',540,1140,'1,2,3,4,5,6',0) RETURNING id`, [dono.id]);
  const serv = {};
  for (const [n, d, p] of [["Corte feminino", 60, 9000], ["Escova", 45, 6000], ["Coloração", 120, 18000], ["Manicure", 45, 4000], ["Barba", 30, 3500]])
    serv[n] = (await q("INSERT INTO servicos (salao_id,nome,duracao,preco) VALUES ($1,$2,$3,$4) RETURNING id", [salao.id, n, d, p]))[0].id;
  for (const [n, e, ss] of [["Camila", "Cabeleireira", ["Corte feminino", "Escova", "Coloração"]], ["Dani", "Manicure", ["Manicure"]], ["Rafa", "Barbeiro", ["Corte feminino", "Barba"]]]) {
    const [{ id }] = await q("INSERT INTO profissionais (salao_id,nome,especialidade) VALUES ($1,$2,$3) RETURNING id", [salao.id, n, e]);
    for (const s of ss) await q("INSERT INTO profissional_servicos VALUES ($1,$2)", [id, serv[s]]);
  }
}
const [{ slug }] = await q("SELECT slug FROM saloes WHERE id = $1", [salao.id]);
console.log(`\nDono:    ${EMAIL_DONO}   senha: ${senhaDono}\nCliente: ${EMAIL_CLIENTE}   senha: ${senhaCliente}\nSalão:   /saloes/${slug}\n`);
await c.end();
