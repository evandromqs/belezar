// Regenera lib/schema.ts a partir de schema.sql (npm run schema:sync)
import fs from "node:fs";

const sql = fs.readFileSync("schema.sql", "utf8");
fs.writeFileSync(
  "lib/schema.ts",
  `// Gerado a partir de schema.sql (npm run schema:sync). Embutido para não depender de arquivos em disco.\nexport const SCHEMA_SQL = String.raw\`\n${sql}\`;\n`,
);
console.log("lib/schema.ts atualizado.");
