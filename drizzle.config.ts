import 'dotenv/config';
import { defineConfig } from "drizzle-kit";

const databaseUrl = process.env.DATABASE_URL;

// Default to SQLite if no DATABASE_URL is provided
if (!databaseUrl) {
  console.log('🗄️  Using default SQLite database for development');
}

const isLibSQL = databaseUrl?.startsWith('libsql://');
const isSQLite = !databaseUrl || databaseUrl?.startsWith('file:') || !databaseUrl.includes('://');

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: isLibSQL ? "sqlite" : isSQLite ? "sqlite" : "postgresql",
  dbCredentials: isSQLite 
    ? { url: databaseUrl || "./dev.sqlite" }
    : { url: databaseUrl! },
});
