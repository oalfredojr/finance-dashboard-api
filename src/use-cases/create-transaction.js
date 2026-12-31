import { v4 as uuidv4 } from 'uuid'
import { PostgresCreateTransactionRepository } from '../repositories/postgres/create-transaction.js'
import {
    findMissingField,
    isValidAmount,
    isValidTransactionType,
    trimName,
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

        if (!isValidAmount(createTransactionParams.amount)) {
            throw new Error('Invalid amount: must be greater than 0')
        }

        // Só os campos conhecidos vão para o banco (nada de mass assignment).
        const transaction = {
            id: uuidv4(),
            user_id: createTransactionParams.user_id,
            name: trimName(createTransactionParams.name),
            date: createTransactionParams.date,
            amount: createTransactionParams.amount,
            type: createTransactionParams.type,
        }

        const createTransactionRepository =
            new PostgresCreateTransactionRepository()
        return createTransactionRepository.execute(transaction)
    }
}
