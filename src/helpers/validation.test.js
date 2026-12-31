import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
    findMissingField,
    hasNoFields,
    isPositiveAmount,
    findUnknownFields,
    isValidAmount,
    isValidDate,
    isValidEmail,
    isValidName,
    isValidPassword,
    isValidUuid,
    MAX_AMOUNT,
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

test('isValidAmount respeita teto do NUMERIC(10,2) e 2 casas decimais', () => {
    assert.equal(isValidAmount(0.01), true)
    assert.equal(isValidAmount(MAX_AMOUNT), true)
    assert.equal(isValidAmount(MAX_AMOUNT + 0.01), false)
    assert.equal(isValidAmount(10.999), false)
    assert.equal(isValidAmount(Number.NaN), false)
    assert.equal(isValidAmount(Number.POSITIVE_INFINITY), false)
    assert.equal(isValidAmount(-5), false)
    assert.equal(isValidAmount('10.00'), false)
})

test('isValidDate rejeita data impossível e ano absurdo', () => {
    assert.equal(isValidDate('2026-01-15'), true)
    assert.equal(isValidDate('2026-02-30'), false)
    assert.equal(isValidDate('2026-13-01'), false)
    assert.equal(isValidDate('9999-01-01'), false)
    assert.equal(isValidDate('15/01/2026'), false)
    assert.equal(isValidDate(20260115), false)
    assert.equal(isValidDate(undefined), false)
})

test('isValidName aplica trim e limite de tamanho', () => {
    assert.equal(isValidName('  Alfredo  '), true)
    assert.equal(isValidName('   '), false)
    assert.equal(isValidName('a'.repeat(50)), true)
    assert.equal(isValidName('a'.repeat(51)), false)
    assert.equal(isValidName('a'.repeat(100), 100), true)
    assert.equal(isValidName(42), false)
})

test('validadores não lançam com tipos inesperados', () => {
    assert.equal(isValidEmail(123), false)
    assert.equal(isValidEmail(null), false)
    assert.equal(isValidEmail('a'.repeat(95) + '@example.com'), false)
    assert.equal(isValidUuid(123), false)
    assert.equal(isValidUuid(undefined), false)
})

test('findUnknownFields aponta campos fora da lista permitida', () => {
    assert.deepEqual(
        findUnknownFields({ name: 'x', id: '1', user_id: '2' }, ['name']),
        ['id', 'user_id'],
    )
    assert.deepEqual(findUnknownFields({ name: 'x' }, ['name']), [])
    assert.deepEqual(findUnknownFields(undefined, ['name']), [])
})

test('parseMonthYearFilter rejeita valores não numéricos', () => {
    assert.equal(parseMonthYearFilter({ month: 'abc', year: '2026' }), null)
    assert.equal(parseMonthYearFilter({ month: '5', year: 'abc' }), null)
})
