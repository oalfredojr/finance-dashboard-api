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

export const createApp = () => {
    const app = express()
    const allowedOrigins = getAllowedOrigins()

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

    // Body parsing
    app.use(express.json({ limit: '10mb' }))

    // Health check
    app.get('/health', (req, res) => {
        res.status(200).json({
            status: 'OK',
            timestamp: new Date().toISOString(),
        })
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
        console.error(err.stack)
        return res.status(500).json({ message: 'Internal server error' })
    })

    return app
}
