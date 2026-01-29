import { registerEnumType } from '@nestjs/graphql';

export enum SettlementTicketCategory {
    DATE_CHANGE_REQUEST = 'DATE_CHANGE_REQUEST',
    CANCELLATION = 'CANCELLATION',
    MEAL_REQUEST = 'MEAL_REQUEST',
    WHEEL_CHAIR_REQUEST = 'WHEEL_CHAIR_REQUEST',
    BAGGAGE_ADDITION = 'BAGGAGE_ADDITION',
    'VOID_CLAIM_REQUEST' = 'VOID_CLAIM_REQUEST',
}

export enum SupportTicketStatus {
    OPEN = 'OPEN',
    IN_PROGRESS = 'IN_PROGRESS',
    RESOLVED = 'RESOLVED',
    CLOSED = 'CLOSED',
    ASSIGNED = 'ASSIGNED',
}

export enum SupportTicketCategory {
    DATE_CHANGE_REQUEST = 'DATE_CHANGE_REQUEST',
    CANCELLATION = 'CANCELLATION',
    MEAL_REQUEST = 'MEAL_REQUEST',
    WHEEL_CHAIR_REQUEST = 'WHEEL_CHAIR_REQUEST',
    BAGGAGE_ADDITION = 'BAGGAGE_ADDITION',
    PAYMENT = 'PAYMENT',
    TECHNICAL_SUPPORT = 'TECHNICAL_SUPPORT',
}

export enum SupportMessageType {
    TEXT = 'TEXT',
    IMAGE = 'IMAGE',
    VIDEO = 'VIDEO',
    ATTACHMENT = 'ATTACHMENT',
}

export enum ChatType {
    SUPPORT = 'SUPPORT',
    SETTLEMENT = 'SETTLEMENT',
}

export enum SupportMessageSenderType {
    USER = 'USER',
    ADMIN = 'ADMIN',
}

registerEnumType(SupportTicketStatus, {
    name: 'SupportTicketStatus',
    description: 'The status of the support ticket',
});

registerEnumType(SettlementTicketCategory, {
    name: 'SettlementTicketCategory',
    description: 'The support ticket category ',
});

registerEnumType(SupportTicketCategory, {
    name: 'SupportTicketCategory',
    description: 'The category of the support ticket',
});

registerEnumType(SupportMessageType, {
    name: 'SupportMessageType',
    description: 'The type of the chat message',
});

registerEnumType(SupportMessageSenderType, {
    name: 'SupportMessageSenderType',
    description: 'The role of the message sender',
});
registerEnumType(ChatType, {
    name: 'ChatType',
    description: 'Types of chat',
});
