import { PostgresHelper } from '../../db/postgres/helper.js'
import { buildUpdateClause } from './query-helpers.js'

// Só estes campos podem ser atualizados (nunca id, por exemplo).
const ALLOWED_FIELDS = ['first_name', 'last_name', 'email', 'password']

export class PostgresUpdateUserRepository {
    async execute(userId, updateUserParams) {
        const { setClause, values } = buildUpdateClause(
            ALLOWED_FIELDS,
            updateUserParams,
        )

        values.push(userId)

        const updatedUser = await PostgresHelper.query(
            `UPDATE users
             SET ${setClause}
             WHERE id = $${values.length}
             RETURNING id, first_name, last_name, email`,
            values,
        )

        return updatedUser[0]
    }
}
