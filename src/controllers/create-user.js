import { CreateUserUseCase } from '../use-cases/create-user.js'
import { badRequest, created, serverError } from '../helpers/http-helper.js'
import {
    findMissingField,
    isValidEmail,
    isValidName,
    isValidPassword,
    MAX_NAME_LENGTH,
    MAX_PASSWORD_LENGTH,
    MIN_PASSWORD_LENGTH,
} from '../helpers/validation.js'
import { EmailAlreadyExistsError } from '../errors/user.js'

export class CreateUserController {
    async execute(httpRequest) {
        try {
            const params = httpRequest.body ?? {}

            const missingField = findMissingField(params, [
                'first_name',
                'last_name',
                'email',
                'password',
            ])
            if (missingField) {
                return badRequest({
                    message: `Missing param: ${missingField}`,
                })
            }

            if (
                !isValidName(params.first_name) ||
                !isValidName(params.last_name)
            ) {
                return badRequest({
                    message: `First and last name must be between 1 and ${MAX_NAME_LENGTH} characters long.`,
                })
            }

            if (!isValidPassword(params.password)) {
                return badRequest({
                    message: `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters long.`,
                })
            }

            if (!isValidEmail(params.email)) {
                return badRequest({ message: 'Invalid email format.' })
            }

            const createUserUseCase = new CreateUserUseCase()
            const createdUser = await createUserUseCase.execute(params)

            return created(createdUser)
        } catch (error) {
            if (error instanceof EmailAlreadyExistsError) {
                return badRequest({ message: error.message })
            }
            console.error(error)
            return serverError()
        }
    }
}
