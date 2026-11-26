/**
 * MySQL connection pool configuration.
 * Uses environment variables from .env
 * Supports TLS/SSL for TiDB Cloud Serverless (DB_SSL=true, port 4000, or *.tidbcloud.com host)
 * Omits SSL for local MySQL (DB_SSL=false or unset)
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Detect if SSL/TLS should be enabled for TiDB Cloud Serverless
const useSsl = process.env.DB_SSL === 'true'
  || process.env.DB_PORT === '4000'
  || (process.env.DB_HOST?.endsWith('.tidbcloud.com') ?? false);

// SSL configuration for TiDB Cloud (TLSv1.2+, verify cert)
const sslConfig = useSsl
  ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
  : undefined;

// Local MySQL fallback (non-SSL) — uncomment and comment out the pool above to switch
// const pool = mysql.createPool({
//   host: 'localhost',
//   port: 3306,
//   user: 'root',
//   password: 'your_local_password',
//   database: 'fitness_app',
//   waitForConnections: true,
//   connectionLimit: 5,
//   queueLimit: 0,
//   dateStrings: true,
// });

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'fitness_app',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_LIMIT) || 5,
  queueLimit: 0,
  // Return dates as strings (YYYY-MM-DD) not Date objects
  dateStrings: true,
  // SSL/TLS for TiDB Cloud Serverless; undefined = no SSL (local MySQL)
  ssl: sslConfig,
});

/** Test the database connection */
export async function testConnection(): Promise<void> {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL connected successfully');
    connection.release();
  } catch (error) {
    console.error('❌ MySQL connection failed:', error);
    throw error;
  }
}

/** Execute a query with parameters */
export async function query<T>(sql: string, params?: unknown[]): Promise<T[]> {
  const [rows] = await pool.execute(sql, params);
  return rows as T[];
}

/** Execute a query and return first row */
export async function queryOne<T>(sql: string, params?: unknown[]): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] || null;
}

/** Execute an insert/update/delete and return affected rows / insertId */
export async function execute(sql: string, params?: unknown[]): Promise<{ affectedRows: number; insertId: number }> {
  const [result] = await pool.execute(sql, params);
  return result as { affectedRows: number; insertId: number };
}

export default pool;