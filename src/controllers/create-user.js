import { CreateUserUseCase } from '../use-cases/create-user.js'
import { badRequest, created, serverError } from '../helpers/http-helper.js'
import {
    findMissingField,
    isValidEmail,
    isValidPassword,
} from '../helpers/validation.js'
import { EmailAlreadyExistsError } from '../errors/user.js'

export class CreateUserController {
    async execute(httpRequest) {
        try {
            const params = httpRequest.body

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

            if (!isValidPassword(params.password)) {
                return badRequest({
                    message: 'Password must be at least 6 characters long.',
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
