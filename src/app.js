import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import usersRouter from './routes/users.js'
import transactionsRouter from './routes/transactions.js'
import authRouter from './routes/auth.js'
import { authMiddleware } from './middlewares/auth.js'

// Origens permitidas no CORS: lista separada por vírgula em CORS_ORIGINS.
// Sem a variável, só o frontend local (desenvolvimento) é aceito.
export const getAllowedOrigins = () => {
    const configured = (process.env.CORS_ORIGINS || '')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)

    return configured.length > 0
        ? configured
        : ['http://localhost:3000', 'http://127.0.0.1:3000']
}

// Atrás do proxy do Render/Railway, req.ip só é o IP real do cliente com
// trust proxy ligado (senão o rate limit contaria todo mundo como o IP do
// proxy). TRUST_PROXY permite ajustar: 'false', 'true' ou nº de hops.
// Sem a variável: 1 hop em produção, desligado em desenvolvimento.
export const getTrustProxy = () => {
    const configured = process.env.TRUST_PROXY
    if (configured === undefined || configured === '') {
        return process.env.NODE_ENV === 'production' ? 1 : false
    }
    if (configured === 'true') return true
    if (configured === 'false') return false
    const hops = Number(configured)
    return Number.isInteger(hops) && hops >= 0 ? hops : configured
}

export const createApp = () => {
    const app = express()
    const allowedOrigins = getAllowedOrigins()

    app.set('trust proxy', getTrustProxy())

    // Security middleware
    app.use(helmet())
    app.use(
        cors({
            origin: (origin, callback) => {
                // Requisições sem Origin (curl, health check) são permitidas.
                if (!origin || allowedOrigins.includes(origin)) {
                    return callback(null, true)
                }
                return callback(new Error('Origin not allowed by CORS'))
            },
        }),
    )

    // Body parsing (payloads desta API são pequenos; 100kb basta e
    // evita abuso de memória com JSON gigante)
    app.use(express.json({ limit: '100kb' }))

    // Health check leve (liveness): não toca no banco, é o que o
    // Render/Railway deve usar para saber se o processo está de pé.
    app.get('/health', (req, res) => {
        res.status(200).json({
            status: 'OK',
            timestamp: new Date().toISOString(),
        })
    })

    // Readiness: confirma que o banco responde. Import preguiçoso para
    // o app (e os testes) não criarem o pool sem precisar.
    app.get('/health/db', async (req, res) => {
        try {
            const { PostgresHelper } = await import(
                './db/postgres/helper.js'
            )
            await PostgresHelper.query('SELECT 1')
            return res.status(200).json({
                status: 'OK',
                database: 'OK',
                timestamp: new Date().toISOString(),
            })
        } catch (error) {
            console.error('Database health check failed:', error.message)
            return res.status(503).json({
                status: 'ERROR',
                database: 'UNAVAILABLE',
                timestamp: new Date().toISOString(),
            })
        }
    })

    // mount routers
    app.use('/api/auth', authRouter)
    app.use('/api/users', authMiddleware, usersRouter)
    app.use('/api/transactions', authMiddleware, transactionsRouter)

    // 404 handler
    app.use('*', (req, res) => {
        res.status(404).json({ message: 'Route not found' })
    })

    // Error handler
    // eslint-disable-next-line no-unused-vars
    app.use((err, req, res, next) => {
        if (err.message === 'Origin not allowed by CORS') {
            return res.status(403).json({ message: err.message })
        }
        // JSON malformado é erro do cliente (400), não do servidor.
        if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
            return res.status(400).json({ message: 'Invalid JSON body' })
        }
        if (err.type === 'entity.too.large') {
            return res
                .status(413)
                .json({ message: 'Request body too large' })
        }
        console.error(err.stack)
        return res.status(500).json({ message: 'Internal server error' })
    })

    return app
}
