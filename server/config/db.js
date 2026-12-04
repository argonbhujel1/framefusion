import { neon } from '@neondatabase/serverless';

let sqlClient;
let schemaPromise;

function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured');
  }
  if (!sqlClient) sqlClient = neon(process.env.DATABASE_URL);
  return sqlClient;
}

export async function query(text, params = []) {
  return getSql().query(text, params);
}

export async function connectDB() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const sql = getSql();
      await sql.query(`
        CREATE TABLE IF NOT EXISTS products (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          slug TEXT UNIQUE,
          description TEXT DEFAULT '',
          category TEXT DEFAULT '',
          price NUMERIC,
          images JSONB NOT NULL DEFAULT '[]'::jsonb,
          active BOOLEAN NOT NULL DEFAULT TRUE,
          "prebookingDays" INTEGER NOT NULL DEFAULT 0,
          "customizationFields" JSONB NOT NULL DEFAULT '[]'::jsonb,
          "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await sql.query(`
        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          product TEXT NOT NULL,
          name TEXT NOT NULL,
          phone TEXT NOT NULL,
          size TEXT DEFAULT '',
          theme TEXT DEFAULT '',
          text TEXT DEFAULT '',
          notes TEXT DEFAULT '',
          address TEXT DEFAULT '',
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          photos JSONB NOT NULL DEFAULT '[]'::jsonb,
          currency TEXT NOT NULL DEFAULT 'NPR',
          status TEXT NOT NULL DEFAULT 'new',
          "paymentStatus" TEXT NOT NULL DEFAULT 'unpaid',
          "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await sql.query(`
        CREATE TABLE IF NOT EXISTS site_settings (
          key TEXT PRIMARY KEY,
          phone TEXT NOT NULL DEFAULT '',
          whatsapp TEXT NOT NULL DEFAULT '',
          email TEXT NOT NULL DEFAULT '',
          address TEXT NOT NULL DEFAULT '',
          instagram TEXT NOT NULL DEFAULT '',
          facebook TEXT NOT NULL DEFAULT '',
          tiktok TEXT NOT NULL DEFAULT '',
          "openingHours" TEXT NOT NULL DEFAULT '',
          "contactMessage" TEXT NOT NULL DEFAULT '',
          "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await sql.query(`
        INSERT INTO site_settings (key) VALUES ('main')
        ON CONFLICT (key) DO NOTHING
      `);
      return true;
    })().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
  return true;
}
