import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';
import { PassengerInput } from '@/pnr/pnr.schema';

export function NoDuplicatePassengers(validationOptions?: ValidationOptions) {
    return function (object: object, propertyName: string) {
        registerDecorator({
            name: 'noDuplicatePassengers',
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            validator: {
                validate(passengers: PassengerInput[], args: ValidationArguments) {
                    if (!Array.isArray(passengers)) return false;

                    const seen = new Set<string>();
                    for (const p of passengers) {
                        const key = `${p.firstName?.toLowerCase()}-${p.lastName?.toLowerCase()}-${p.dob}-${p.passportNumber}`;
                        if (seen.has(key)) return false;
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
