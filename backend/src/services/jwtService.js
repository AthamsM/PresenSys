import crypto from 'crypto'
import jwt from 'jsonwebtoken'

class JwtService {

    #fallbackKey = crypto.randomBytes(32).toString("hex");

    #getSecretKey() {
        return process.env.JWT_SECRET || this.#fallbackKey;
    }

    generateToken(data) {

        const user = {
            id: data.id,
            name: data.name,
            email: data.email,
            role: data.role
        };

        const token = jwt.sign(user, this.#getSecretKey(), {expiresIn: '12h'});

        return token;
    }

    verifyToken(token) {

        try {
            
            return jwt.verify(token, this.#getSecretKey());

        } catch {

            const error = new Error('Token inválido');
            error.statusCode = 401;
            throw error;
            
        }


    }

}

export default new JwtService();