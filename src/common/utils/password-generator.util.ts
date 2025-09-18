import otpGen from 'otp-generator';

export const PasswordUtil = {
    generatePassword: (): string => {
        const passwordLength = 10;
        const allowedSpecialChars = '!@#$%^&*';

        const isValid = (password: string): boolean => {
            return (
                /[A-Z]/.test(password) &&
                /[0-9]/.test(password) &&
                new RegExp(`[${allowedSpecialChars}]`).test(password) &&
                [...password].every((char) => /[a-zA-Z0-9]/.test(char) || allowedSpecialChars.includes(char))
            );
        };

        let password = '';

        while (true) {
            password = otpGen.generate(passwordLength, {
                upperCaseAlphabets: true,
                lowerCaseAlphabets: true,
                digits: true,
                specialChars: true,
            });

            if (isValid(password)) {
                return password;
            }
        }
    },
};
