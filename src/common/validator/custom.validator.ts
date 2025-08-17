import { ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments } from 'class-validator';
import { BfmRequestInput } from '@/bfm/bfm.schema';
@ValidatorConstraint({ name: 'PassengerCountValidator', async: false })
export class PassengerCountValidator implements ValidatorConstraintInterface {
    validate(_: any, args: ValidationArguments) {
        const input = args.object as BfmRequestInput;

        const { adult, children, infant, labour, student } = input;
        const adultEquivalency = adult + labour + student;

        if (children > adultEquivalency || infant > adultEquivalency) return false;
        return adultEquivalency + children + infant <= 9;
    }

    defaultMessage(args: ValidationArguments) {
        const input = args.object as BfmRequestInput;

        if (input.children > input.adult) {
            return 'Children cannot exceed number of adults.';
        }

        if (input.infant > input.adult) {
            return 'Infants cannot exceed number of adults.';
        }

        const total = input.adult + input.children + input.infant + input.labour + input.student;
        if (total > 9) {
            return `Total number of passengers (${total}) cannot exceed 9.`;
        }

        return 'Invalid passenger configuration.';
    }
}
