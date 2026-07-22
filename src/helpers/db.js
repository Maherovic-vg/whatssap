import { createClient } from '@supabase/supabase-js';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

// 1. Initialize Prisma Client with the pg adapter
const connectionString = process.env.DATABASE_URL;

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
export const prisma = new PrismaClient({ adapter });

// 2. Supabase Client (for API/Auth usage)
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';
export const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

/**
 * Checks the direct PostgreSQL database connection via Prisma.
 * Used primarily during server startup (instrumentation) to verify connectivity.
 */
export async function checkDbConnection() {
  if (!process.env.DATABASE_URL) {
    console.warn('[Database] ⚠️ DATABASE_URL is not set in environment variables.');
    return false;
  }

  try {
    // Execute a simple query via Prisma to ensure the connection is fully functional
    const result = await prisma.$queryRaw`SELECT NOW() as current_time`;
    console.log(`[Database] ✅ Successfully connected to PostgreSQL via Prisma! (Server time: ${result[0].current_time})`);
    return true;
  } catch (error) {
    console.error('[Database] ❌ Failed to connect to PostgreSQL via Prisma:', error.message);
    return false;
  }
}
