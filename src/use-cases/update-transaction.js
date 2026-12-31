import { PostgresUpdateTransactionRepository } from '../repositories/postgres/update-transaction.js'
import { ensureTransactionExists } from './ensure-transaction-exists.js'
import { isValidTransactionType } from '../helpers/validation.js'

export class UpdateTransactionUseCase {
    async execute(transactionId, userId, updateTransactionParams) {
        await ensureTransactionExists(transactionId, userId)

        if (
            updateTransactionParams.type &&
            !isValidTransactionType(updateTransactionParams.type)
        ) {
            throw new Error('Invalid transaction type')
        }

        if (
            updateTransactionParams.amount !== undefined &&
            updateTransactionParams.amount <= 0
        ) {
            throw new Error('Amount must be greater than 0')
        }

        const updateTransactionRepository =
            new PostgresUpdateTransactionRepository()
        return updateTransactionRepository.execute(
            transactionId,
            userId,
            updateTransactionParams,
        )
    }
}
