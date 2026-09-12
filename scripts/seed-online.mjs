import { spawnSync } from "node:child_process";

export function validateOnlineSeedEnvironment(environment) {
  if (!/^postgres(?:ql)?:\/\//.test(environment.DATABASE_URL ?? "")) {
    throw new Error("Il seed online richiede un indirizzo PostgreSQL in DATABASE_URL.");
  }
  const password = environment.DEMO_RESTAURANT_PASSWORD ?? "";
  if (password.length < 12 || password === "demo-ristorante") {
    throw new Error("Imposta una password ristoratore nuova di almeno 12 caratteri.");
  }
}

if (process.argv[1]?.endsWith("seed-online.mjs")) {
  try {
    validateOnlineSeedEnvironment(process.env);
    const generated = spawnSync("./node_modules/.bin/prisma", ["generate", "--schema", "prisma/schema.postgres.prisma"], {
      stdio: "inherit",
      env: process.env,
    });
    if (generated.status !== 0) {
      process.exitCode = generated.status ?? 1;
      process.exit();
    }
    const result = spawnSync("./node_modules/.bin/tsx", ["prisma/seed.ts"], {
      stdio: "inherit",
      env: { ...process.env, ONLINE_SEED: "1" },
    });
    process.exitCode = result.status ?? 1;
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Seed online non riuscito.");
    process.exitCode = 1;
  }
}
