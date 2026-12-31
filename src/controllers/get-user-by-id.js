import {
    badRequest,
    notFound,
    ok,
    serverError,
} from '../helpers/http-helper.js'
import { GetUserByIdUseCase } from '../use-cases/get-user-by-id.js'
import { isValidUuid } from '../helpers/validation.js'

export class GetUserByIdController {
    async execute(httpRequest) {
        try {
            if (!isValidUuid(httpRequest.params.userId)) {
                return badRequest({ message: 'The provide id is not valid.' })
            }

            const getUserByIdUseCase = new GetUserByIdUseCase()
            const user = await getUserByIdUseCase.execute(
                httpRequest.params.userId,
            )

            if (!user) {
                return notFound({ message: 'User not found.' })
            }

            return ok(user)
        } catch (error) {
            console.error(error)
            return serverError()
        }
    }
}
