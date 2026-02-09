import { registerEnumType } from '@nestjs/graphql';

export enum WalletAction {
    ADD = 'add',
    SUB = 'sub',
}
registerEnumType(WalletAction, { name: 'WalletAction' });