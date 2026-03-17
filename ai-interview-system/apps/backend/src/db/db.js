import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

let pool = null;

/**
 * Get or create PostgreSQL connection pool.
 * Backend works without real DB; pool may be null if DATABASE_URL is missing or connection fails.
 */
export async function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    return null;
  }
  if (!pool) {
    pool = new Pool({
      connectionString: url,
      max: 10,
    });
  }
  try {
    const client = await pool.connect();
    client.release();
    return pool;
  } catch (err) {
    console.warn('DB connection not available, using in-memory data:', err.message);
    return null;
  }
}

/**
 * Placeholder: run migrations to create tables (users, resumes, interviews, scores).
 * Called on startup when DB is available.
 */
export async function initTables(poolInstance) {
  if (!poolInstance) return;
  const client = await poolInstance.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS resumes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        file_name TEXT,
        file_path TEXT,
        uploaded_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS interviews (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        started_at TIMESTAMPTZ DEFAULT NOW(),
        status TEXT DEFAULT 'in_progress'
      );
      CREATE TABLE IF NOT EXISTS scores (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        interview_id UUID REFERENCES interviews(id),
        technical_score NUMERIC,
        communication_score NUMERIC,
        confidence_score NUMERIC,
        overall_score NUMERIC,
        strengths JSONB,
        improvements JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
  } finally {
    client.release();
  }
}
