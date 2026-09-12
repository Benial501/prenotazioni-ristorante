import assert from "node:assert/strict";
import test from "node:test";
import { compareSchemas } from "./check-prisma-schemas.mjs";

test("accetta modelli identici con provider SQLite e PostgreSQL", () => {
  const sqlite = 'datasource db {\n provider = "sqlite"\n}\nmodel Product {\n id String @id\n}\n';
  const postgres = 'datasource db {\n provider = "postgresql"\n}\nmodel Product {\n id String @id\n}\n';
  assert.equal(compareSchemas(sqlite, postgres), true);
});

test("segnala un campo diverso nelle due varianti", () => {
  const sqlite = 'datasource db {\n provider = "sqlite"\n}\nmodel Product {\n id String @id\n}\n';
  const postgres = 'datasource db {\n provider = "postgresql"\n}\nmodel Product {\n id Int @id\n}\n';
  assert.equal(compareSchemas(sqlite, postgres), false);
});
