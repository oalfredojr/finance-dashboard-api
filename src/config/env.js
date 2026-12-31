// Validação das variáveis de ambiente na subida do servidor. Falhar
// rápido com uma mensagem clara é melhor do que subir e quebrar no
// primeiro login (JWT_SECRET ausente) ou na primeira query (banco).

const MIN_JWT_SECRET_LENGTH = 32

const isBlank = (value) => value === undefined || String(value).trim() === ''

export const collectEnvErrors = (env = process.env) => {
    const errors = []
    const isProduction = env.NODE_ENV === 'production'

    if (isBlank(env.JWT_SECRET)) {
        errors.push(
            'JWT_SECRET is required (generate one with: openssl rand -hex 32)',
        )
    } else if (
        isProduction &&
        env.JWT_SECRET.length < MIN_JWT_SECRET_LENGTH
    ) {
        errors.push(
            `JWT_SECRET must be at least ${MIN_JWT_SECRET_LENGTH} characters long in production`,
        )
    }

    if (isBlank(env.DATABASE_URL)) {
        const requiredPostgresVars = [
            'POSTGRES_USER',
            'POSTGRES_PASSWORD',
            'POSTGRES_HOST',
            'POSTGRES_DB',
        ]
        const missing = requiredPostgresVars.filter((name) =>
            isBlank(env[name]),
        )
        if (missing.length > 0) {
            errors.push(
                `Database is not configured: set DATABASE_URL or all of ${requiredPostgresVars.join(', ')} (missing: ${missing.join(', ')})`,
            )
        }
    }

    if (!isBlank(env.PORT)) {
        const port = Number(env.PORT)
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
            errors.push('PORT must be an integer between 1 and 65535')
        }
    }

    if (!isBlank(env.POSTGRES_PORT)) {
        const port = Number(env.POSTGRES_PORT)
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
            errors.push(
                'POSTGRES_PORT must be an integer between 1 and 65535',
            )
        }
    }

    return errors
}

export const validateEnv = (env = process.env) => {
    const errors = collectEnvErrors(env)

    if (errors.length > 0) {
        throw new Error(
            `Invalid environment configuration:\n${errors
                .map((error) => `  - ${error}`)
                .join('\n')}`,
        )
    }
}
