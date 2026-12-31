import { PostgresHelper } from '../../db/postgres/helper.js'
import { buildUpdateClause } from './query-helpers.js'

// Só estes campos podem ser atualizados (nunca id/user_id, por exemplo).
const ALLOWED_FIELDS = ['name', 'date', 'amount', 'type']

export class PostgresUpdateTransactionRepository {
    async execute(transactionId, userId, updateTransactionParams) {
        const { setClause, values } = buildUpdateClause(
            ALLOWED_FIELDS,
            updateTransactionParams,
        )

        values.push(transactionId, userId)

        const updatedTransaction = await PostgresHelper.query(
            `UPDATE transactions
             SET ${setClause}
             WHERE id = $${values.length - 1} AND user_id = $${values.length}
             RETURNING id, user_id, name, date, amount::float AS amount, type`,
            values,
        )

        return updatedTransaction[0]
    }
}
