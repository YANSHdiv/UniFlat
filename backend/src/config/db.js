import pg from 'pg';

const { Pool } = pg;

const dbUrl = process.env.DATABASE_URL || '';
const isLocalDb =
  !dbUrl ||
  dbUrl.includes('localhost') ||
  dbUrl.includes('127.0.0.1') ||
  dbUrl.includes('@db:');

const useSsl =
  process.env.DATABASE_SSL === 'true' ||
  (process.env.NODE_ENV === 'production' && !isLocalDb);

/**
 * PostgreSQL connection pool.
 * Reads DATABASE_URL from environment variables.
 * @type {pg.Pool}
 */
const pool = new Pool({
  connectionString: dbUrl,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
  // Connection pool tuning
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Log pool errors so they don't crash the process silently
pool.on('error', (err) => {
  console.error('[DB] Unexpected pool error:', err.message);
});

/**
 * Execute a SQL query against the pool.
 * @param {string} text  - SQL statement (parameterised with $1, $2, …)
 * @param {any[]}  [params] - Bind parameters
 * @returns {Promise<pg.QueryResult>}
 */
export const query = (text, params) => pool.query(text, params);

export default pool;
