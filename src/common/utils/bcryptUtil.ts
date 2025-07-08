import * as bcrypt from 'bcrypt';
export class BcryptUtil {
    private static readonly SALT_ROUNDS = 10;

    static async hashPassword(password: string): Promise<string> {
        const hashedPassword = await bcrypt.hash(password, this.SALT_ROUNDS);
        return hashedPassword;
    }

    static async comparePasswords(
        password: string,
        hashed: string,
    ): Promise<boolean> {
        const isMatch = await bcrypt.compare(password, hashed);
        return isMatch;
    }
}
