import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

// Em produção (Neon/Render/Railway) use DATABASE_URL; localmente, as
// variáveis POSTGRES_* separadas continuam funcionando.
const pool = process.env.DATABASE_URL
    ? new Pool({
          connectionString: process.env.DATABASE_URL,
          ssl:
              process.env.POSTGRES_SSL === 'false'
                  ? false
                  : { rejectUnauthorized: false },
      })
    : new Pool({
          user: process.env.POSTGRES_USER,
          password: process.env.POSTGRES_PASSWORD,
          port: process.env.POSTGRES_PORT,
          database: process.env.POSTGRES_DB,
          host: process.env.POSTGRES_HOST,
      })

// unified helper class used throughout the repo
export class PostgresHelper {
    static async query(text, params) {
        const client = await pool.connect()
        try {
            const res = await client.query(text, params)
            return res.rows
        } finally {
            client.release()
        }
    }
}

// export pool for migration scripts or low-level access
export { pool }
