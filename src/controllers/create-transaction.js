import { CreateTransactionUseCase } from '../use-cases/create-transaction.js'
import { badRequest, created, serverError } from '../helpers/http-helper.js'
import {
    findMissingField,
    isPositiveAmount,
    isValidDate,
    isValidTransactionType,
    isValidUuid,
} from '../helpers/validation.js'

export class CreateTransactionController {
    async execute(httpRequest) {
        try {
            // O dono da transação é sempre o dono do token.
            const params = { ...httpRequest.body, user_id: httpRequest.user.id }

            const missingField = findMissingField(params, [
                'name',
                'date',
                'amount',
                'type',
            ])
            if (missingField) {
                return badRequest({
                    message: `Missing param: ${missingField}`,
                })
            }

            if (!isValidUuid(params.user_id)) {
                return badRequest({ message: 'Invalid user_id format' })
            }

            if (!isValidDate(params.date)) {
                return badRequest({
                    message: 'Invalid date format (use ISO 8601)',
                })
            }

            if (!isPositiveAmount(params.amount)) {
                return badRequest({
                    message: 'Amount must be a positive number',
                })
            }

            if (!isValidTransactionType(params.type)) {
                return badRequest({ message: 'Invalid transaction type' })
            }

            const createTransactionUseCase = new CreateTransactionUseCase()
            const createdTransaction =
                await createTransactionUseCase.execute(params)

            return created(createdTransaction)
        } catch (error) {
            console.error(error)
            if (
                error.message.includes('Missing required field') ||
                error.message.includes('Invalid') ||
                error.message.includes('must be greater than')
            ) {
                return badRequest({ message: error.message })
            }
            return serverError()
        }
    }
}
