import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { PostgresGetUserByEmailRepository } from '../repositories/postgres/get-user-by-email.js'
import { findMissingField, normalizeEmail } from '../helpers/validation.js'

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

        if (!user) {
            throw new Error('Invalid credentials')
        }

        const passwordMatch = await bcrypt.compare(
            loginParams.password,
            user.password,
        )
        if (!passwordMatch) {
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
