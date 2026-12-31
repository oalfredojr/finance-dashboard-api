import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CreateTransactionController } from './create-transaction.js'
import { CreateUserController } from './create-user.js'
import { UpdateTransactionController } from './update-transaction.js'
import { UpdateUserController } from './update-user.js'

// Estes testes cobrem só os caminhos de validação (400 antes de tocar no
// banco), então rodam sem Postgres.

const USER_ID = '11111111-1111-4111-8111-111111111111'
const TRANSACTION_ID = '22222222-2222-4222-8222-222222222222'

test('update user rejeita campo desconhecido e tentativa de trocar id', async () => {
    const controller = new UpdateUserController()

    const withId = await controller.execute({
        params: { userId: USER_ID },
        body: { id: TRANSACTION_ID, first_name: 'Novo' },
    })
    assert.equal(withId.statusCode, 400)
    assert.match(withId.body.message, /Unknown field\(s\): id/)

    const withRole = await controller.execute({
        params: { userId: USER_ID },
        body: { role: 'admin' },
    })
    assert.equal(withRole.statusCode, 400)
})

test('update user rejeita nome vazio/longo e senha curta', async () => {
    const controller = new UpdateUserController()

    for (const body of [
        { first_name: '   ' },
        { last_name: 'a'.repeat(51) },
        { password: '1234567' },
        { email: 'nao-e-email' },
        { email: 123 },
    ]) {
        const result = await controller.execute({
            params: { userId: USER_ID },
            body,
        })
        assert.equal(result.statusCode, 400, JSON.stringify(body))
    }
})

test('update transaction rejeita user_id/id e valores inválidos', async () => {
    const controller = new UpdateTransactionController()
    const base = {
        params: { transactionId: TRANSACTION_ID },
        user: { id: USER_ID },
    }

    for (const body of [
        { user_id: USER_ID, name: 'x' },
        { id: TRANSACTION_ID },
        { amount: 100000000 },
        { amount: 10.999 },
        { amount: Number.NaN },
        { date: '2026-02-30' },
        { name: 'a'.repeat(101) },
        { name: '' },
        { type: 'OTHER' },
    ]) {
        const result = await controller.execute({ ...base, body })
        assert.equal(result.statusCode, 400, JSON.stringify(body))
    }
})

test('create user rejeita nome longo e senha de 7 caracteres', async () => {
    const controller = new CreateUserController()
    const valid = {
        first_name: 'Alfredo',
        last_name: 'Lima',
        email: 'alfredo@example.com',
        password: '12345678',
    }

    const longName = await controller.execute({
        body: { ...valid, first_name: 'a'.repeat(51) },
    })
    assert.equal(longName.statusCode, 400)

    const shortPassword = await controller.execute({
        body: { ...valid, password: '1234567' },
    })
    assert.equal(shortPassword.statusCode, 400)
    assert.match(shortPassword.body.message, /between 8 and 72/)
})

test('create transaction rejeita amount acima do teto e nome longo', async () => {
    const controller = new CreateTransactionController()
    const base = {
        user: { id: USER_ID },
        body: {
            name: 'Mercado',
            date: '2026-01-15',
            amount: 50,
            type: 'EXPENSE',
        },
    }

    const bigAmount = await controller.execute({
        ...base,
        body: { ...base.body, amount: 99999999.99 + 1 },
    })
    assert.equal(bigAmount.statusCode, 400)

    const longName = await controller.execute({
        ...base,
        body: { ...base.body, name: 'a'.repeat(101) },
    })
    assert.equal(longName.statusCode, 400)

    const badDate = await controller.execute({
        ...base,
        body: { ...base.body, date: '9999-01-01' },
    })
    assert.equal(badDate.statusCode, 400)
})
