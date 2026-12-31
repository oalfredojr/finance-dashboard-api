import { UpdateUserUseCase } from '../use-cases/update-user.js'
import {
    badRequest,
    notFound,
    ok,
    serverError,
} from '../helpers/http-helper.js'
import {
    hasNoFields,
    isValidEmail,
    isValidPassword,
    isValidUuid,
    MAX_PASSWORD_LENGTH,
    MIN_PASSWORD_LENGTH,
} from '../helpers/validation.js'
import { EmailAlreadyExistsError } from '../errors/user.js'

export class UpdateUserController {
    async execute(httpRequest) {
        try {
            if (!isValidUuid(httpRequest.params.userId)) {
                return badRequest({ message: 'The provided id is not valid.' })
            }

            const params = httpRequest.body

            if (hasNoFields(params)) {
                return badRequest({
                    message: 'At least one field must be provided to update.',
                })
            }

            if (params.email && !isValidEmail(params.email)) {
                return badRequest({ message: 'Invalid email format.' })
            }

            if (params.password && !isValidPassword(params.password)) {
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
