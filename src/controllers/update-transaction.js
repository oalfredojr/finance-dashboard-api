import { UpdateTransactionUseCase } from '../use-cases/update-transaction.js'
import {
    badRequest,
    notFound,
    ok,
    serverError,
} from '../helpers/http-helper.js'
import {
    findUnknownFields,
    hasNoFields,
    isValidAmount,
    isValidDate,
    isValidName,
    isValidTransactionType,
    isValidUuid,
    MAX_AMOUNT,
    MAX_TRANSACTION_NAME_LENGTH,
} from '../helpers/validation.js'

// Só estes campos podem ser atualizados; qualquer outro (id, user_id,
// por exemplo) é rejeitado em vez de ignorado em silêncio.
const ALLOWED_FIELDS = ['name', 'date', 'amount', 'type']

export class UpdateTransactionController {
    async execute(httpRequest) {
        try {
            const { transactionId } = httpRequest.params
            const params = httpRequest.body ?? {}

            if (!isValidUuid(transactionId)) {
                return badRequest({ message: 'Invalid transactionId format' })
            }

            if (hasNoFields(params)) {
                return badRequest({
                    message: 'At least one field must be provided to update',
                })
            }

            const unknownFields = findUnknownFields(params, ALLOWED_FIELDS)
            if (unknownFields.length > 0) {
                return badRequest({
                    message: `Unknown field(s): ${unknownFields.join(', ')}`,
                })
            }

            if (
                params.name !== undefined &&
                !isValidName(params.name, MAX_TRANSACTION_NAME_LENGTH)
            ) {
                return badRequest({
                    message: `Name must be between 1 and ${MAX_TRANSACTION_NAME_LENGTH} characters long`,
                })
            }

            if (params.date !== undefined && !isValidDate(params.date)) {
                return badRequest({
                    message: 'Invalid date format (use ISO 8601)',
                })
            }

            if (params.amount !== undefined && !isValidAmount(params.amount)) {
                return badRequest({
                    message: `Amount must be a positive number up to ${MAX_AMOUNT} with at most 2 decimal places`,
                })
            }

            if (params.type !== undefined && !isValidTransactionType(params.type)) {
                return badRequest({ message: 'Invalid transaction type' })
            }

            const updateTransactionUseCase = new UpdateTransactionUseCase()
            const updatedTransaction = await updateTransactionUseCase.execute(
                transactionId,
                httpRequest.user.id,
                params,
            )

            if (!updatedTransaction) {
                return notFound({ message: 'Transaction not found' })
            }

            return ok(updatedTransaction)
        } catch (error) {
            console.error(error)
            if (error.message === 'Transaction not found') {
                return notFound({ message: error.message })
            }
            if (
                error.message.includes('Invalid') ||
                error.message.includes('must be')
            ) {
                return badRequest({ message: error.message })
            }
            return serverError()
        }
    }
}
