import { PostgresGetTransactionsRepository } from '../repositories/postgres/get-transactions.js'

export class GetTransactionsUseCase {
    async execute(userId, filters = {}) {
        return new PostgresGetTransactionsRepository().execute(userId, filters)
    }
}
