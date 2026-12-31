import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRateLimiter } from './rate-limit.js'

const runRequest = (limiter, ip = '203.0.113.10') => {
    const headers = {}
    let statusCode = null
    let body = null
    let nextCalled = false

    const req = { ip, socket: { remoteAddress: ip } }
    const res = {
        setHeader(name, value) {
            headers[name] = value
        },
        status(code) {
            statusCode = code
            return this
        },
        json(payload) {
            body = payload
            return this
        },
    }

    limiter(req, res, () => {
        nextCalled = true
    })

    return { headers, statusCode, body, nextCalled }
}

test('rate limiter permite até o limite e bloqueia com 429 depois', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 3 })

    for (let i = 0; i < 3; i++) {
        const result = runRequest(limiter)
        assert.equal(result.nextCalled, true)
        assert.equal(result.statusCode, null)
    }

    const blocked = runRequest(limiter)
    assert.equal(blocked.nextCalled, false)
    assert.equal(blocked.statusCode, 429)
    assert.match(blocked.body.message, /Too many requests/)
    assert.ok(Number(blocked.headers['Retry-After']) > 0)
    assert.equal(blocked.headers['RateLimit-Limit'], '3')
    assert.equal(blocked.headers['RateLimit-Remaining'], '0')
})

test('rate limiter conta por IP separadamente', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 1 })

    assert.equal(runRequest(limiter, '203.0.113.1').nextCalled, true)
    assert.equal(runRequest(limiter, '203.0.113.1').statusCode, 429)
    assert.equal(runRequest(limiter, '203.0.113.2').nextCalled, true)
})

test('rate limiter libera de novo quando a janela expira', () => {
    let currentTime = 1_000_000
    const limiter = createRateLimiter({
        windowMs: 60_000,
        max: 1,
        now: () => currentTime,
    })

    assert.equal(runRequest(limiter).nextCalled, true)
    assert.equal(runRequest(limiter).statusCode, 429)

    currentTime += 60_001
    assert.equal(runRequest(limiter).nextCalled, true)
})

test('createRateLimiter valida as opções', () => {
    assert.throws(() => createRateLimiter({ windowMs: 0, max: 1 }))
    assert.throws(() => createRateLimiter({ windowMs: 1000, max: 0 }))
})
