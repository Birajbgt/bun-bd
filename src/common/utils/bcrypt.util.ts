import * as bcrypt from 'bcrypt';

export class BcryptUtil {
    private static readonly SALT_ROUNDS = 12;

    static async hashPassword(password: string): Promise<string> {
        return await bcrypt.hash(password, this.SALT_ROUNDS);
    }

    static async comparePasswords(
        password: string,
        hashed: string
    ): Promise<boolean> {
        return await bcrypt.compare(password, hashed);
    }
}
