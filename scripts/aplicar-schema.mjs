// Aplica schema.sql manualmente (opcional: o app já faz isso sozinho). Uso: DATABASE_URL=... npm run db:schema
import pg from "pg";
import fs from "node:fs";
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) { console.error("Defina DATABASE_URL."); process.exit(1); }
const c = new pg.Client({ connectionString: url });
await c.connect();
await c.query(fs.readFileSync("schema.sql", "utf8"));
await c.end();
console.log("Schema aplicado.");
