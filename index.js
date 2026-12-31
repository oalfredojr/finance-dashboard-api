import 'dotenv/config.js'
import { createApp } from './src/app.js'
import { validateEnv } from './src/config/env.js'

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
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`))
