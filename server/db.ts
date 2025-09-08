import { drizzle } from 'drizzle-orm/better-sqlite3';
import { drizzle as drizzleTurso } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import Database from 'better-sqlite3';
import * as schema from "@shared/schema";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get current directory for SQLite file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database setup based on environment
function createDatabase() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    // Default to SQLite for development
    const dbPath = join(__dirname, '..', 'dev.sqlite');
    console.log('🗄️  Using SQLite database:', dbPath);
    const sqlite = new Database(dbPath);
    return drizzle(sqlite, { schema });
  }
  
  if (databaseUrl.startsWith('libsql://') || databaseUrl.startsWith('file:')) {
    // Turso or local SQLite
    console.log('🌍 Using Turso/LibSQL database');
    const client = createClient({ url: databaseUrl });
    return drizzleTurso(client, { schema });
  }
  
  if (databaseUrl.startsWith('file:')) {
    // Local SQLite file
    const dbPath = databaseUrl.replace('file:', '');
    console.log('🗄️  Using SQLite database:', dbPath);
    const sqlite = new Database(dbPath);
    return drizzle(sqlite, { schema });
  }
  
  // Fallback for other database types (keeping compatibility)
  throw new Error(
    'Unsupported database URL. Please use SQLite (file:path) or Turso (libsql://...)',
  );
}

export const db = createDatabase();
