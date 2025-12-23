import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';
import { PassengerInput } from '@/pnr/pnr.schema';
import { PassengerType } from '@/common/enum/pnr.enum';

export function NoDuplicatePassengers(validationOptions?: ValidationOptions) {
    return function (object: object, propertyName: string) {
        registerDecorator({
            name: 'noDuplicatePassengers',
            target: object.constructor,
            propertyName,
            options: validationOptions,
            validator: {
                validate(passengers: PassengerInput[], args: ValidationArguments) {
                    if (!Array.isArray(passengers)) return false;

                    const seen = new Set<string>();

                    for (const p of passengers) {
                        const firstName = p.firstName?.trim().toLowerCase();
                        const middleName = p.middleName?.trim().toLowerCase() ?? ''; // optional
                        const lastName = p.lastName?.trim().toLowerCase();
                        const dob = p.dob?.trim();
                        const passportNumber = p.passportNumber?.trim().toUpperCase(); // passport numbers are case-insensitive

                        const key = `${firstName}-${middleName}-${lastName}-${dob}-${passportNumber}`;

                        if (seen.has(key)) {
                            return false;
                        }

                        seen.add(key);
                    }

                    return true;
                },

                defaultMessage(args: ValidationArguments) {
                    return 'Duplicate passengers detected. Each passenger must be unique.';
                },
            },
        });
    };
}

function calculateAge(dob: string): number {
    const birthDate = new Date(dob);
    const today = new Date();

    const diff = today.getTime() - birthDate.getTime();
    return diff / (365.25 * 24 * 60 * 60 * 1000);
}

export function ValidatePassengerAge(validationOptions?: ValidationOptions) {
    return function (object: any, propertyName: string) {
        registerDecorator({
            name: 'ValidatePassengerAge',
            target: object.constructor,
            propertyName,
            options: validationOptions,
            validator: {
                validate(value: string, args: ValidationArguments) {
                    const obj = args.object as any;
                    const age = calculateAge(value);

                    switch (obj.passengerType) {
                        case PassengerType.INF:
                            return age < 2;

                        case PassengerType.CNN:
                            return age >= 2 && age < 12;
                        default:
                            return true;
                    }
                },
                defaultMessage(args: ValidationArguments) {
                    const obj = args.object as any;

                    if (obj.passengerType === PassengerType.INF) {
                        return 'Infant age must be less than 2 years';
                    }
                    if (obj.passengerType === PassengerType.CNN) {
                        return 'Child age must be between 2 and 12 years';
                    }

                    return 'Invalid passenger age';
                },
            },
        });
    };
}
