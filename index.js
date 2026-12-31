import 'dotenv/config.js'
import { createApp } from './src/app.js'
import { validateEnv } from './src/config/env.js'
import { PostgresHelper } from './src/db/postgres/helper.js'

// Falha rápido se o ambiente estiver mal configurado (ex.: sem
// JWT_SECRET), em vez de subir e quebrar na primeira requisição.
try {
    validateEnv()
} catch (error) {
    console.error(error.message)
    process.exit(1)
}

const app = createApp()

const PORT = process.env.PORT || 8080
const server = app.listen(PORT, () =>
    console.log(`Server listening on port ${PORT}`),
)

// Shutdown gracioso: Render/Railway mandam SIGTERM no deploy/restart.
// Para de aceitar conexões novas, termina as em andamento, fecha o pool
// e só então sai. Se algo travar, força a saída após 10s.
let shuttingDown = false
const shutdown = (signal) => {
    if (shuttingDown) return
    shuttingDown = true
    console.log(`${signal} received, shutting down gracefully...`)

    const forceExit = setTimeout(() => {
        console.error('Graceful shutdown timed out, forcing exit')
        process.exit(1)
    }, 10_000)
    forceExit.unref()

    server.close(async () => {
        try {
            await PostgresHelper.close()
        } catch (error) {
            console.error('Error closing database pool:', error)
        }
        process.exit(0)
    })
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
