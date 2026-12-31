import { PostgresHelper } from '../../db/postgres/helper.js'
import { monthYearCondition } from './query-helpers.js'

export class PostgresGetTransactionsRepository {
    async execute(userId, filters = {}) {
        let query = 'SELECT id, user_id, name, date, amount::float AS amount, type FROM transactions WHERE user_id = $1'
        const params = [userId]
        let paramIndex = 2

        if (filters.id) {
            query += ` AND id = $${paramIndex}`
            params.push(filters.id)
            paramIndex++
        }

        if (filters.type) {
            query += ` AND type = $${paramIndex}`
            params.push(filters.type)
            paramIndex++
        }

        if (filters.month && filters.year) {
            query += ` ${monthYearCondition(paramIndex)}`
            params.push(filters.month, filters.year)
            paramIndex += 2
        }

        query += ' ORDER BY date DESC'

        if (filters.limit) {
            query += ` LIMIT $${paramIndex}`
            params.push(filters.limit)
        }

        const transactions = await PostgresHelper.query(query, params)
        return transactions
    }
}
