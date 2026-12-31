import { v4 as uuidv4 } from 'uuid'
import { PostgresCreateTransactionRepository } from '../repositories/postgres/create-transaction.js'
import {
    findMissingField,
    isValidTransactionType,
} from '../helpers/validation.js'

export class CreateTransactionUseCase {
    async execute(createTransactionParams) {
        const missingField = findMissingField(createTransactionParams, [
            'user_id',
            'name',
            'date',
            'amount',
            'type',
        ])
        if (missingField) {
            throw new Error(`Missing required field: ${missingField}`)
        }

        if (!isValidTransactionType(createTransactionParams.type)) {
            throw new Error('Invalid transaction type')
        }

        if (createTransactionParams.amount <= 0) {
            throw new Error('Amount must be greater than 0')
        }

        const transaction = {
            ...createTransactionParams,
            id: uuidv4(),
        }

        const createTransactionRepository =
            new PostgresCreateTransactionRepository()
        return createTransactionRepository.execute(transaction)
    }
}
