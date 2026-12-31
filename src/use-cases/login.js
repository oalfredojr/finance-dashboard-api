import jwt from 'jsonwebtoken'
import { PostgresGetUserByEmailRepository } from '../repositories/postgres/get-user-by-email.js'
import { findMissingField, normalizeEmail } from '../helpers/validation.js'
import { verifyPassword } from '../helpers/password.js'

export class LoginUseCase {
    async execute(loginParams) {
        const missingField = findMissingField(loginParams, [
            'email',
            'password',
        ])
        if (missingField) {
            throw new Error(`Missing required field: ${missingField}`)
        }

        const getUserByEmailRepository = new PostgresGetUserByEmailRepository()
        const user = await getUserByEmailRepository.execute(
            normalizeEmail(loginParams.email),
        )

        // Compara sempre (contra um hash dummy se o e-mail não existir)
        // para o tempo de resposta não revelar se a conta existe.
        const passwordMatch = await verifyPassword(
            loginParams.password,
            user?.password,
        )
        if (!user || !passwordMatch) {
            throw new Error('Invalid credentials')
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name,
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' },
        )

        return {
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
            },
            token,
        }
    }
}
