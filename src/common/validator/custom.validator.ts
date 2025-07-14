import {
    ValidatorConstraint,
    ValidatorConstraintInterface,
    ValidationArguments,
} from 'class-validator';
import { BfmRequestInput } from '@/bfm/bfm.schema';
@ValidatorConstraint({ name: 'PassengerCountValidator', async: false })
export class PassengerCountValidator implements ValidatorConstraintInterface {
    validate(_: any, args: ValidationArguments) {
        const input = args.object as BfmRequestInput;
        console.log(input);

        const { adult, children, infant } = input;

        if (children > adult || infant > adult) return false;
        if (adult + children + infant > 9) return false;

        return true;
    }

    defaultMessage(args: ValidationArguments) {
        const input = args.object as BfmRequestInput;

        if (input.children > input.adult) {
            return 'Children cannot exceed number of adults.';
        }

        if (input.infant > input.adult) {
            return 'Infants cannot exceed number of adults.';
        }

        const total = input.adult + input.children + input.infant;
        if (total > 9) {
            return `Total number of passengers (${total}) cannot exceed 9.`;
        }

        return 'Invalid passenger configuration.';
    }
}
