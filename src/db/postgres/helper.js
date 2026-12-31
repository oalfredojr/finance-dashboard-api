import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

// Em produção (Neon/Render/Railway) use DATABASE_URL; localmente, as
// variáveis POSTGRES_* separadas continuam funcionando.
const pool = process.env.DATABASE_URL
    ? new Pool({
          connectionString: process.env.DATABASE_URL,
          connectionTimeoutMillis: 5000,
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
          connectionTimeoutMillis: 5000,
      })

// Erro num client ocioso do pool (ex.: Neon derrubou a conexão) não pode
// derrubar o processo: sem este handler, o pg emite 'error' sem listener
// e o Node encerra.
pool.on('error', (error) => {
    console.error('Unexpected idle pool client error:', error)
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

    // Fecha o pool (shutdown gracioso).
    static async close() {
        await pool.end()
    }
}

// export pool for migration scripts or low-level access
export { pool }
