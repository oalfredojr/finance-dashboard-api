import { LoginUseCase } from '../use-cases/login.js'
import { badRequest, ok, serverError } from '../helpers/http-helper.js'
import { findMissingField, isValidEmail } from '../helpers/validation.js'

export class LoginController {
    async execute(httpRequest) {
        try {
            const params = httpRequest.body

            const missingField = findMissingField(params, ['email', 'password'])
            if (missingField) {
                return badRequest({
                    message: `Missing param: ${missingField}`,
                })
            }

            if (!isValidEmail(params.email)) {
                return badRequest({ message: 'Invalid email format.' })
            }

            const loginUseCase = new LoginUseCase()
            const result = await loginUseCase.execute(params)

            return ok(result)
        } catch (error) {
            console.error(error)
            if (error.message === 'Invalid credentials') {
                return badRequest({ message: 'Invalid email or password' })
            }
            if (error.message.includes('Missing required field')) {
                return badRequest({ message: error.message })
            }
            return serverError()
        }
    }
}
