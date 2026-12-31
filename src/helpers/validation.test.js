import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
    findMissingField,
    hasNoFields,
    isPositiveAmount,
    isValidPassword,
    isValidTransactionType,
    normalizeEmail,
    parseMonthYearFilter,
} from './validation.js'
import { controllerHandler } from './http-helper.js'

test('findMissingField aponta o primeiro campo ausente ou vazio', () => {
    const fields = ['name', 'amount', 'type']
    assert.equal(
        findMissingField({ amount: 10, type: 'EXPENSE' }, fields),
        'name',
    )
    assert.equal(
        findMissingField({ name: '  ', amount: 10, type: 'EXPENSE' }, fields),
        'name',
    )
    assert.equal(
        findMissingField(
            { name: 'Mercado', amount: 0, type: 'EXPENSE' },
            fields,
        ),
        'amount',
    )
    assert.equal(
        findMissingField(
            { name: 'Mercado', amount: 10, type: 'EXPENSE' },
            fields,
        ),
        null,
    )
})

test('isValidTransactionType aceita só os tipos conhecidos', () => {
    assert.equal(isValidTransactionType('EARNING'), true)
    assert.equal(isValidTransactionType('EXPENSE'), true)
    assert.equal(isValidTransactionType('INVESTMENT'), true)
    assert.equal(isValidTransactionType('OTHER'), false)
})

test('parseMonthYearFilter trata ausência, validade e faixa', () => {
    assert.deepEqual(parseMonthYearFilter({}), {})
    assert.deepEqual(parseMonthYearFilter({ month: '5' }), {})
    assert.deepEqual(parseMonthYearFilter({ month: '5', year: '2026' }), {
        month: 5,
        year: 2026,
    })
    assert.equal(parseMonthYearFilter({ month: '13', year: '2026' }), null)
    assert.equal(parseMonthYearFilter({ month: '5', year: '1999' }), null)
})

test('normalizeEmail, hasNoFields e isPositiveAmount', () => {
    assert.equal(normalizeEmail('  User@Example.COM '), 'user@example.com')
    assert.equal(hasNoFields(undefined), true)
    assert.equal(hasNoFields({}), true)
    assert.equal(hasNoFields({ name: 'x' }), false)
    assert.equal(isPositiveAmount(10), true)
    assert.equal(isPositiveAmount(0), false)
    assert.equal(isPositiveAmount('10'), false)
})

test('controllerHandler responde com statusCode e body do controller', async () => {
    class FakeController {
        async execute(req) {
            return { statusCode: 201, body: { received: req.body } }
        }
    }

    let status
    let payload
    const res = {
        status(code) {
            status = code
            return this
        },
        json(body) {
            payload = body
        },
    }

    await controllerHandler(FakeController)({ body: { ok: true } }, res)
    assert.equal(status, 201)
    assert.deepEqual(payload, { received: { ok: true } })
})

test('isValidPassword exige de 8 a 72 caracteres', () => {
    assert.equal(isValidPassword('1234567'), false)
    assert.equal(isValidPassword('12345678'), true)
    assert.equal(isValidPassword('a'.repeat(72)), true)
    assert.equal(isValidPassword('a'.repeat(73)), false)
    assert.equal(isValidPassword(12345678), false)
    assert.equal(isValidPassword(undefined), false)
})
