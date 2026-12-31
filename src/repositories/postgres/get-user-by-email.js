import { PostgresHelper } from '../../db/postgres/helper.js'

export class PostgresGetUserByEmailRepository {
    async execute(email) {
        const user = await PostgresHelper.query(
            'SELECT * FROM users WHERE LOWER(email) = LOWER($1)',
            [email],
        )

        return user[0]
    }
}
