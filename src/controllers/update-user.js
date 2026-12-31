import { UpdateUserUseCase } from '../use-cases/update-user.js'
import {
    badRequest,
    notFound,
    ok,
    serverError,
} from '../helpers/http-helper.js'
import {
    findUnknownFields,
    hasNoFields,
    isValidEmail,
    isValidName,
    isValidPassword,
    isValidUuid,
    MAX_NAME_LENGTH,
    MAX_PASSWORD_LENGTH,
    MIN_PASSWORD_LENGTH,
} from '../helpers/validation.js'
import { EmailAlreadyExistsError } from '../errors/user.js'

// Só estes campos podem ser atualizados; qualquer outro (id, por
// exemplo) é rejeitado em vez de ignorado em silêncio.
const ALLOWED_FIELDS = ['first_name', 'last_name', 'email', 'password']

export class UpdateUserController {
    async execute(httpRequest) {
        try {
            if (!isValidUuid(httpRequest.params.userId)) {
                return badRequest({ message: 'The provided id is not valid.' })
            }

            const params = httpRequest.body ?? {}

            if (hasNoFields(params)) {
                return badRequest({
                    message: 'At least one field must be provided to update.',
                })
            }

            const unknownFields = findUnknownFields(params, ALLOWED_FIELDS)
            if (unknownFields.length > 0) {
                return badRequest({
                    message: `Unknown field(s): ${unknownFields.join(', ')}`,
                })
            }

            for (const field of ['first_name', 'last_name']) {
                if (params[field] !== undefined && !isValidName(params[field])) {
                    return badRequest({
                        message: `First and last name must be between 1 and ${MAX_NAME_LENGTH} characters long.`,
                    })
                }
            }

            if (params.email !== undefined && !isValidEmail(params.email)) {
                return badRequest({ message: 'Invalid email format.' })
            }

            if (
                params.password !== undefined &&
                !isValidPassword(params.password)
            ) {
                return badRequest({
                    message: `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters long.`,
                })
            }

            const updateUserUseCase = new UpdateUserUseCase()
            const updatedUser = await updateUserUseCase.execute(
                httpRequest.params.userId,
                params,
            )

            if (!updatedUser) {
                return notFound({ message: 'User not found.' })
            }

            return ok(updatedUser)
        } catch (error) {
            if (error instanceof EmailAlreadyExistsError) {
                return badRequest({ message: error.message })
            }
            if (error.message === 'User not found') {
                return notFound({ message: error.message })
            }
            console.error(error)
            return serverError()
        }
    }
}
