import mysql from 'mysql2/promise'

// Database connection pool configuration - optimized for memory
const dbConfig = {
  host: process.env.MYSQL_HOST || process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.MYSQL_PORT || process.env.DB_PORT || '8889'),
  user: process.env.MYSQL_USERNAME || process.env.DB_USER || 'root',
  password: process.env.MYSQL_PASSWORD || process.env.DB_PASSWORD || 'root',
  database: process.env.MYSQL_DATABASE || process.env.DB_NAME || 'tap_hoa_xanh',
  waitForConnections: true,
  connectionLimit: 5, // Reduced from 10 to save memory
  queueLimit: 5, // Limited queue to prevent memory buildup
  acquireTimeout: 30000, // Reduced timeout
  timeout: 30000, // Reduced timeout
  reconnect: true,
  charset: 'utf8mb4',
  // Memory optimization settings
  multipleStatements: false, // Disable for security and memory
  dateStrings: true, // Use strings instead of Date objects
  supportBigNumbers: false, // Disable if not needed
  bigNumberStrings: false, // Disable if not needed
}

// Create connection pool
let pool: mysql.Pool | null = null

// Function to reset the pool
export function resetPool(): void {
  if (pool) {
    pool.end()
    pool = null
  }
}

export function getPool(): mysql.Pool {
  if (!pool) {
    console.log('Creating database pool with config:', {
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      database: dbConfig.database
    })
    
    try {
      pool = mysql.createPool(dbConfig)
      
      // Handle pool events
      pool.on('connection', (connection) => {
        console.log('Database connected as id ' + connection.threadId)
      })

      pool.on('acquire', (connection) => {
        console.log('Connection %d acquired', connection.threadId)
      })

      pool.on('release', (connection) => {
        console.log('Connection %d released', connection.threadId)
      })
    } catch (error) {
      console.error('Failed to create database pool:', error)
      throw error
    }
  }
  
  return pool
}

// Execute query with connection pool
export async function executeQuery<T>(
  query: string, 
  params: any[] = []
): Promise<T> {
  const pool = getPool()
  
  try {
    const [rows] = await pool.execute(query, params)
    return rows as T
  } catch (error) {
    console.error('Database query error:', error)
    console.error('Query:', query)
    console.error('Params:', params)
    
    // If it's a connection error, reset the pool and retry once
    if (error instanceof Error && error.message.includes('PROTOCOL_CONNECTION_LOST')) {
      console.log('Connection lost, resetting pool and retrying...')
      resetPool()
      const newPool = getPool()
      const [rows] = await newPool.execute(query, params)
      return rows as T
    }
    
    throw error
  }
}

// Get connection for transactions
export async function getConnection(): Promise<mysql.PoolConnection> {
  const pool = getPool()
  return await pool.getConnection()
}

// Close pool (for graceful shutdown)
export async function closePool(): Promise<void> {
  resetPool()
}

export default {
  getPool,
  executeQuery,
  getConnection,
  closePool,
  resetPool
}