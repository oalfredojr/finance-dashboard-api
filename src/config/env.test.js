import { test } from 'node:test'
import assert from 'node:assert/strict'
import { collectEnvErrors, validateEnv } from './env.js'

const validEnv = {
    NODE_ENV: 'production',
    JWT_SECRET: 'x'.repeat(32),
    DATABASE_URL: 'postgresql://user:pass@host:5432/db',
    PORT: '8080',
}

test('ambiente válido não gera erros', () => {
    assert.deepEqual(collectEnvErrors(validEnv), [])
    assert.doesNotThrow(() => validateEnv(validEnv))
})

test('JWT_SECRET ausente falha em qualquer ambiente', () => {
    const errors = collectEnvErrors({ ...validEnv, JWT_SECRET: '' })
    assert.equal(errors.length, 1)
    assert.match(errors[0], /JWT_SECRET is required/)
    assert.throws(
        () => validateEnv({ ...validEnv, JWT_SECRET: undefined }),
        /Invalid environment configuration/,
    )
})

test('JWT_SECRET curto falha em produção, mas passa em desenvolvimento', () => {
    const shortSecret = { ...validEnv, JWT_SECRET: 'curto' }
    assert.match(collectEnvErrors(shortSecret)[0], /at least 32 characters/)

    const devEnv = { ...shortSecret, NODE_ENV: 'development' }
    assert.deepEqual(collectEnvErrors(devEnv), [])
})

test('sem DATABASE_URL exige as variáveis POSTGRES_*', () => {
    const errors = collectEnvErrors({
        NODE_ENV: 'development',
        JWT_SECRET: 'dev-secret',
        POSTGRES_USER: 'postgres',
    })
    assert.equal(errors.length, 1)
    assert.match(errors[0], /POSTGRES_PASSWORD/)
    assert.match(errors[0], /POSTGRES_HOST/)
    assert.match(errors[0], /POSTGRES_DB/)
})

test('variáveis POSTGRES_* completas dispensam DATABASE_URL', () => {
    const errors = collectEnvErrors({
        NODE_ENV: 'development',
        JWT_SECRET: 'dev-secret',
        POSTGRES_USER: 'postgres',
        POSTGRES_PASSWORD: 'postgres',
        POSTGRES_HOST: 'localhost',
        POSTGRES_DB: 'financeapp',
    })
    assert.deepEqual(errors, [])
})

test('PORT inválida é rejeitada', () => {
    for (const port of ['abc', '0', '70000', '80.5']) {
        const errors = collectEnvErrors({ ...validEnv, PORT: port })
        assert.match(errors[0], /PORT must be an integer/, port)
    }
})
