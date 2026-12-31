import { PostgresUpdateTransactionRepository } from '../repositories/postgres/update-transaction.js'
import { ensureTransactionExists } from './ensure-transaction-exists.js'
import {
    isValidAmount,
    isValidTransactionType,
    trimName,
} from '../helpers/validation.js'

// Defesa em profundidade: só estes campos chegam ao repositório
// (nunca id/user_id, por exemplo).
const ALLOWED_FIELDS = ['name', 'date', 'amount', 'type']

export class UpdateTransactionUseCase {
    async execute(transactionId, userId, updateTransactionParams) {
        await ensureTransactionExists(transactionId, userId)

        const paramsToUpdate = {}
        for (const field of ALLOWED_FIELDS) {
            if (updateTransactionParams[field] !== undefined) {
                paramsToUpdate[field] = updateTransactionParams[field]
            }
        }

        if (paramsToUpdate.name !== undefined) {
            paramsToUpdate.name = trimName(paramsToUpdate.name)
        }

        if (
            paramsToUpdate.type &&
            !isValidTransactionType(paramsToUpdate.type)
        ) {
            throw new Error('Invalid transaction type')
        }

        if (
            paramsToUpdate.amount !== undefined &&
            !isValidAmount(paramsToUpdate.amount)
        ) {
            throw new Error('Invalid amount: must be greater than 0')
        }

        const updateTransactionRepository =
            new PostgresUpdateTransactionRepository()
        return updateTransactionRepository.execute(
            transactionId,
            userId,
            paramsToUpdate,
        )
    }
}
