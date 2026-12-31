import { PostgresDeleteTransactionRepository } from '../repositories/postgres/delete-transaction.js'
import { ensureTransactionExists } from './ensure-transaction-exists.js'

export class DeleteTransactionUseCase {
    async execute(transactionId, userId) {
        await ensureTransactionExists(transactionId, userId)

        const deleteTransactionRepository =
            new PostgresDeleteTransactionRepository()
        return deleteTransactionRepository.execute(transactionId, userId)
    }
}
