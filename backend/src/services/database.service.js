import pg from 'pg';
const { Client } = pg;
import { getMasterPool, getUserPool } from '../config/database.js';
import logger from '../utils/logger.js';
import { readFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Create a new user database by cloning the template
 * @param {number} userId - User ID
 * @returns {Promise<string>} Database name
 */
export async function createUserDatabase(userId) {
  const databaseName = `budget_user_${userId}`;
  const templateName = process.env.TEMPLATE_DB_NAME || 'budget_user_template';

  // Create client with elevated permissions to create databases
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    database: 'postgres', // Connect to postgres db to create new databases
  });

  try {
    await client.connect();
    logger.info(`Creating database: ${databaseName} from template: ${templateName}`);

    // Check if database already exists
    const checkResult = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [databaseName]
    );

    if (checkResult.rows.length > 0) {
      logger.warn(`Database ${databaseName} already exists`);
      await client.end();
      return databaseName;
    }

    // Create database from template
    // Note: This requires the template database to be marked as a template
    await client.query(`CREATE DATABASE ${databaseName} TEMPLATE ${templateName}`);

    logger.info(`Successfully created database: ${databaseName}`);
    await client.end();

    // Run seed data on the new database
    await seedUserDatabase(databaseName);

    return databaseName;
  } catch (error) {
    logger.error('Error creating user database:', { error: error.message, userId });
    await client.end();
    throw new Error(`Failed to create user database: ${error.message}`);
  }
}

/**
 * Seed a user database with default data
 * @param {string} databaseName - Database name
 */
async function seedUserDatabase(databaseName) {
  const pool = getUserPool(databaseName);

  try {
    // Read and execute seed SQL
    const seedSqlPath = join(__dirname, '../sql/seed_data.sql');
    const seedSql = await readFile(seedSqlPath, 'utf8');

    await pool.query(seedSql);
    logger.info(`Seeded database: ${databaseName}`);
  } catch (error) {
    logger.error('Error seeding database:', { error: error.message, databaseName });
    // Don't throw - seeding is optional
  }
}

/**
 * Grant user access to a database
 * @param {number} userId - User ID
 * @param {string} databaseName - Database name
 * @param {string} accessLevel - Access level (owner/admin/member)
 */
export async function grantDatabaseAccess(userId, databaseName, accessLevel) {
  const masterPool = getMasterPool();

  try {
    await masterPool.query(
      `INSERT INTO user_database_access (user_id, database_name, access_level)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, database_name)
       DO UPDATE SET access_level = $3`,
      [userId, databaseName, accessLevel]
    );

    logger.info(`Granted ${accessLevel} access to ${databaseName} for user ${userId}`);
  } catch (error) {
    logger.error('Error granting database access:', { error: error.message, userId, databaseName });
    throw error;
  }
}

/**
 * Revoke user access from a database
 * @param {number} userId - User ID
 * @param {string} databaseName - Database name
 */
export async function revokeDatabaseAccess(userId, databaseName) {
  const masterPool = getMasterPool();

  try {
    await masterPool.query(
      'DELETE FROM user_database_access WHERE user_id = $1 AND database_name = $2',
      [userId, databaseName]
    );

    logger.info(`Revoked access to ${databaseName} for user ${userId}`);
  } catch (error) {
    logger.error('Error revoking database access:', { error: error.message, userId, databaseName });
    throw error;
  }
}

/**
 * Get all databases accessible by a user
 * @param {number} userId - User ID
 * @returns {Promise<Array>} List of databases with access levels
 */
export async function getUserDatabases(userId) {
  const masterPool = getMasterPool();

  try {
    const result = await masterPool.query(
      'SELECT database_name, access_level, created_at FROM user_database_access WHERE user_id = $1 ORDER BY created_at',
      [userId]
    );

    return result.rows;
  } catch (error) {
    logger.error('Error getting user databases:', { error: error.message, userId });
    throw error;
  }
}

/**
 * Check if database exists
 * @param {string} databaseName - Database name
 * @returns {Promise<boolean>} True if exists
 */
export async function databaseExists(databaseName) {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    database: 'postgres',
  });

  try {
    await client.connect();
    const result = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [databaseName]
    );
    await client.end();

    return result.rows.length > 0;
  } catch (error) {
    logger.error('Error checking database existence:', { error: error.message, databaseName });
    await client.end();
    return false;
  }
}

export default {
  createUserDatabase,
  grantDatabaseAccess,
  revokeDatabaseAccess,
  getUserDatabases,
  databaseExists,
};
