import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'

process.env.JWT_SECRET = 'test-secret'
process.env.CORS_ORIGINS = 'http://localhost:3000,https://app.example.com'

const { createApp } = await import('./app.js')

let server
let baseUrl

before(async () => {
    server = createApp().listen(0)
    await new Promise((resolve) => server.once('listening', resolve))
    baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(() => server.close())

const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET)

test('GET /health responde OK', async () => {
    const res = await fetch(`${baseUrl}/health`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.status, 'OK')
})

test('rota inexistente responde 404', async () => {
    const res = await fetch(`${baseUrl}/nao-existe`)
    assert.equal(res.status, 404)
})

test('CORS permite origem configurada', async () => {
    const res = await fetch(`${baseUrl}/health`, {
        headers: { Origin: 'https://app.example.com' },
    })
    assert.equal(
        res.headers.get('access-control-allow-origin'),
        'https://app.example.com',
    )
})

test('CORS bloqueia origem não configurada', async () => {
    const res = await fetch(`${baseUrl}/health`, {
        headers: { Origin: 'https://site-malicioso.example' },
    })
    assert.equal(res.status, 403)
})

test('rota protegida sem token responde 401', async () => {
    const res = await fetch(
        `${baseUrl}/api/users/11111111-1111-4111-8111-111111111111`,
    )
    assert.equal(res.status, 401)
})

test('token inválido responde 401', async () => {
    const res = await fetch(
        `${baseUrl}/api/users/11111111-1111-4111-8111-111111111111`,
        { headers: { Authorization: 'Bearer token-invalido' } },
    )
    assert.equal(res.status, 401)
})

test('usuário logado não acessa dados de outro userId (403)', async () => {
    const mine = '11111111-1111-4111-8111-111111111111'
    const other = '22222222-2222-4222-8222-222222222222'

    for (const path of [
        `/api/users/${other}`,
        `/api/transactions/user/${other}`,
        `/api/transactions/dashboard/${other}`,
    ]) {
        const res = await fetch(`${baseUrl}${path}`, {
            headers: { Authorization: `Bearer ${tokenFor(mine)}` },
        })
        assert.equal(res.status, 403, path)
    }
})

test('criar transação para outro user_id responde 403', async () => {
    const mine = '11111111-1111-4111-8111-111111111111'
    const other = '22222222-2222-4222-8222-222222222222'

    const res = await fetch(`${baseUrl}/api/transactions`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${tokenFor(mine)}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            user_id: other,
            name: 'Teste',
            date: '2026-01-01',
            amount: 10,
            type: 'EXPENSE',
        }),
    })
    assert.equal(res.status, 403)
})

test('register tem rate limit por IP (429 após o limite)', async () => {
    // Corpo vazio: a validação responde 400 sem tocar no banco, mas o
    // rate limiter roda antes e conta cada tentativa. Limite padrão: 10/h.
    let lastStatus
    for (let i = 0; i < 11; i++) {
        const res = await fetch(`${baseUrl}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
        })
        lastStatus = res.status
        await res.text()
    }
    assert.equal(lastStatus, 429)
})

test('GET /health/db responde 200 com banco ou 503 sem banco', async () => {
    const res = await fetch(`${baseUrl}/health/db`)
    assert.ok([200, 503].includes(res.status))
    const body = await res.json()
    assert.equal(body.database, res.status === 200 ? 'OK' : 'UNAVAILABLE')
})

test('JSON malformado responde 400, não 500', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{json quebrado',
    })
    assert.equal(res.status, 400)
    const body = await res.json()
    assert.equal(body.message, 'Invalid JSON body')
})

test('body acima de 100kb responde 413', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'a@b.com', password: 'x'.repeat(200_000) }),
    })
    assert.equal(res.status, 413)
})
