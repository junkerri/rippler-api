import { Pool, PoolClient, QueryResult } from "pg";
import dotenv from "dotenv";

dotenv.config();

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "rippler",
  user: process.env.DB_USER || "admin",
  password: process.env.DB_PASSWORD || "password123",
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
};

// Create connection pool
const pool = new Pool(dbConfig);

// Test database connection
pool.on("connect", () => {
  console.log("✅ Connected to PostgreSQL database");
});

pool.on("error", (err) => {
  console.error("❌ Database connection error:", err);
  process.exit(-1);
});

// Helper function to run queries
const query = async (text: string, params?: any[]): Promise<QueryResult> => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log(
      `📊 Executed query in ${duration}ms:`,
      text.substring(0, 50) + "..."
    );
    return res;
  } catch (error) {
    console.error("❌ Query error:", error);
    throw error;
  }
};

// Initialize database tables
const initDatabase = async () => {
  try {
    // Test connection
    await query("SELECT NOW()");
    console.log("✅ Database connection test successful");

    // Check if table exists
    const tableExists = await query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'ripple_referrals'
      );
    `);

    if (!tableExists.rows[0].exists) {
      console.log(
        "⚠️  ripple_referrals table not found. Please run the Docker setup first."
      );
    } else {
      console.log("✅ ripple_referrals table found");
    }
  } catch (error) {
    console.error("❌ Database initialization failed:", error.message);
    throw error;
  }
};

export { pool, query, initDatabase };
