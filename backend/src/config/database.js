import pg from 'pg';
const { Pool } = pg;

// Master database connection pool
const masterPool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  database: process.env.MASTER_DB_NAME || 'budget_master',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Cache for user database pools
const userPools = new Map();

/**
 * Get or create a connection pool for a user database
 * @param {string} databaseName - The name of the user database
 * @returns {Pool} PostgreSQL pool instance
 */
export function getUserPool(databaseName) {
  if (!userPools.has(databaseName)) {
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD,
      database: databaseName,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    userPools.set(databaseName, pool);
  }

  return userPools.get(databaseName);
}

/**
 * Get the master database pool
 * @returns {Pool} Master database pool
 */
export function getMasterPool() {
  return masterPool;
}

/**
 * Close all database connections
 */
export async function closeAllPools() {
  await masterPool.end();

  for (const [dbName, pool] of userPools.entries()) {
    await pool.end();
    userPools.delete(dbName);
  }
}

/**
 * Test database connection
 * @param {Pool} pool - Database pool to test
 * @returns {Promise<boolean>} True if connection successful
 */
export async function testConnection(pool) {
  try {
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    return true;
  } catch (error) {
    console.error('Database connection error:', error.message);
    return false;
  }
}

// Error handling for pools
masterPool.on('error', (err) => {
  console.error('Unexpected error on master database pool:', err);
});

export default {
  getMasterPool,
  getUserPool,
  closeAllPools,
  testConnection,
};
