import * as bcrypt from 'bcrypt';
import { Injectable } from '@nestjs/common';

@Injectable()
export class BcryptUtil {
    private readonly SALT_ROUNDS = 14;

    async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, this.SALT_ROUNDS);
    }

    async comparePasswords(password: string, hashed: string): Promise<boolean> {
        return bcrypt.compare(password, hashed);
    }
}
