import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildUpdateClause, monthYearCondition } from './query-helpers.js'

test('buildUpdateClause monta SET só com campos permitidos', () => {
    const { setClause, values } = buildUpdateClause(
        ['name', 'date', 'amount', 'type'],
        { name: 'Mercado', amount: 50, id: 'novo-id', user_id: 'outro' },
    )
    assert.equal(setClause, 'name = $1, amount = $2')
    assert.deepEqual(values, ['Mercado', 50])
})

test('buildUpdateClause lança erro sem nenhum campo válido', () => {
    assert.throws(
        () => buildUpdateClause(['name'], { id: 'x' }),
        /Invalid fields to update/,
    )
})

test('monthYearCondition usa os placeholders informados', () => {
    assert.equal(
        monthYearCondition(2),
        'AND EXTRACT(MONTH FROM date) = $2 AND EXTRACT(YEAR FROM date) = $3',
    )
})
