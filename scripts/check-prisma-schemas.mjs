import { readFile } from "node:fs/promises";

function withoutProvider(schema) {
  return schema.replace(/(datasource\s+db\s*\{[^}]*?provider\s*=\s*")[^"]+("[^}]*\})/s, "$1DATABASE_PROVIDER$2");
}

export function compareSchemas(sqlite, postgres) {
  return withoutProvider(sqlite) === withoutProvider(postgres);
}

if (process.argv[1]?.endsWith("check-prisma-schemas.mjs")) {
  const [sqlite, postgres] = await Promise.all([
    readFile("prisma/schema.prisma", "utf8"),
    readFile("prisma/schema.postgres.prisma", "utf8"),
  ]);
  if (!compareSchemas(sqlite, postgres)) {
    console.error("Gli schemi SQLite e PostgreSQL non hanno gli stessi modelli.");
    process.exitCode = 1;
  } else {
    console.log("Schemi SQLite e PostgreSQL allineati.");
  }
}
