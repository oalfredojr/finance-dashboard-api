import { PostgresHelper } from '../../db/postgres/helper.js'

export class PostgresDeleteTransactionRepository {
    async execute(transactionId, userId) {
        const result = await PostgresHelper.query(
            'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id, user_id, name, date, amount::float AS amount, type;',
            [transactionId, userId],
        )
        return result[0]
    }
}
