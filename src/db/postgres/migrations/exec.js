import 'dotenv/config.js'
import fs from 'fs'
import { pool } from '../helper.js'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Executa todos os arquivos NN-*.sql desta pasta em ordem. As migrações
// são idempotentes (IF NOT EXISTS), então rodar de novo é seguro.
const execMigrations = async () => {
    const client = await pool.connect()

    try {
        const files = fs
            .readdirSync(__dirname)
            .filter((file) => file.endsWith('.sql'))
            .sort()

        for (const file of files) {
            const script = fs.readFileSync(path.join(__dirname, file), 'utf-8')
            await client.query(script)
            console.log(`Migration executed: ${file}`)
        }

        console.log('All migrations executed successfully')
    } catch (error) {
        console.error(error)
        process.exitCode = 1
    } finally {
        client.release()
        await pool.end()
    }
}

execMigrations()
