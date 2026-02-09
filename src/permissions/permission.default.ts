import { Permissions } from '@/permissions/permissions.constants';
import { UserRole } from '@/common/enum/user.enum';

export const DEFAULT_ROLE_PERMISSIONS = {
    [UserRole.ADMIN]: [
        // user
        Permissions.USER_READ,
        Permissions.USER_UPDATE,
        Permissions.USER_DELETE,

        // agent
        Permissions.AGENT_READ,
        Permissions.AGENT_UPDATE,
        Permissions.AGENT_DELETE,

        // agency
        Permissions.AGENCY_CREATE,
        Permissions.AGENCY_READ,
        Permissions.AGENCY_UPDATE,
        Permissions.AGENCY_DELETE,

        // banner
        Permissions.BANNER_READ,

        // bookings
        Permissions.BOOKINGS_READ,
        Permissions.BOOKINGS_UPDATE,
        Permissions.BOOKINGS_DELETE,

        // settlement
        Permissions.SETTLEMENT_READ,
        Permissions.SETTLEMENT_UPDATE,
        Permissions.SETTLEMENT_DELETE,

        // commission
        Permissions.COMMISSION_READ,

        // discount
        Permissions.DISCOUNT_READ,

        // notification
        Permissions.NOTIFICATION_READ,

        // email
        Permissions.EMAIL_READ,

        // pnr
        Permissions.PNR_READ,
        Permissions.PNR_UPDATE,
        Permissions.PNR_DELETE,

        // upload
        Permissions.UPLOAD_CREATE,
        Permissions.UPLOAD_READ,
        Permissions.UPLOAD_UPDATE,
        Permissions.UPLOAD_DELETE,

        // payment
        Permissions.PAYMENT_READ,
        Permissions.PAYMENT_UPDATE,
        Permissions.PAYMENT_DELETE,

        // transaction
        Permissions.TRANSACTION_READ,
        Permissions.TRANSACTION_UPDATE,
        Permissions.TRANSACTION_DELETE,

        // queries
        Permissions.QUERIES_READ,
        Permissions.QUERIES_UPDATE,
        Permissions.QUERIES_DELETE,

        // blogs
        Permissions.BLOGS_CREATE,
        Permissions.BLOGS_READ,
        Permissions.BLOGS_UPDATE,
        Permissions.BLOGS_DELETE,

        // tos
        Permissions.TOS_READ,

        // privacy
        Permissions.PRIVACY_READ,

        // faqs
        Permissions.FAQS_CREATE,
        Permissions.FAQS_READ,
        Permissions.FAQS_UPDATE,
        Permissions.FAQS_DELETE,

        // trip
        Permissions.TRIP_CREATE,
        Permissions.TRIP_READ,
        Permissions.TRIP_UPDATE,
        Permissions.TRIP_DELETE,

        // heli
        Permissions.HELI_CREATE,
        Permissions.HELI_READ,
        Permissions.HELI_UPDATE,
        Permissions.HELI_DELETE,

        // permission
        Permissions.PERMISSION_READ,

        // notices
        Permissions.NOTICES_CREATE,
        Permissions.NOTICES_READ,
        Permissions.NOTICES_UPDATE,
        Permissions.NOTICES_DELETE,

        // markup
        Permissions.MARKUP_CREATE,
        Permissions.MARKUP_READ,
        Permissions.MARKUP_UPDATE,
        Permissions.MARKUP_DELETE,

        // ttl
        Permissions.TTL_CREATE,
        Permissions.TTL_READ,
        Permissions.TTL_UPDATE,
        Permissions.TTL_DELETE,

        // support
        Permissions.SUPPORT_READ,
        Permissions.SUPPORT_UPDATE,
        Permissions.SUPPORT_DELETE,

        // wallet
        Permissions.WALLET_MANAGE,
        Permissions.WALLET_READ,
        Permissions.WALLET_DELETE,
    ],

    [UserRole.AGENCY]: [
        // agent
        Permissions.AGENT_CREATE,
        Permissions.AGENT_READ,
        Permissions.AGENT_UPDATE,
        Permissions.AGENT_DELETE,

        // agency
        Permissions.AGENCY_CREATE,
        Permissions.AGENCY_READ,
        Permissions.AGENCY_UPDATE,
        Permissions.AGENCY_DELETE,

        // banner
        Permissions.BANNER_READ,

        // settlement
        Permissions.SETTLEMENT_READ,

        // notification
        Permissions.NOTIFICATION_READ,

        // email
        Permissions.EMAIL_READ,

        // pnr
        Permissions.PNR_READ,
        Permissions.PNR_UPDATE,

        // upload
        Permissions.UPLOAD_CREATE,
        Permissions.UPLOAD_READ,
        Permissions.UPLOAD_UPDATE,
        Permissions.UPLOAD_DELETE,

        // payment
        Permissions.PAYMENT_READ,

        // queries
        Permissions.QUERIES_READ,
        Permissions.QUERIES_UPDATE,
        Permissions.QUERIES_DELETE,

        // blogs
        Permissions.BLOGS_READ,

        // tos
        Permissions.TOS_READ,

        // privacy
        Permissions.PRIVACY_READ,

        // faqs
        Permissions.FAQS_READ,

        // trip
        Permissions.TRIP_READ,

        // heli
        Permissions.HELI_READ,

        // permission
        Permissions.PERMISSION_READ,

        // notices
        Permissions.NOTICES_READ,
        Permissions.NOTICES_UPDATE,

        // markup
        Permissions.MARKUP_READ,

        // ttl
        Permissions.TTL_READ,

        // support
        Permissions.SUPPORT_CREATE,
        Permissions.SUPPORT_READ,
        Permissions.SUPPORT_UPDATE,
        Permissions.SUPPORT_DELETE,

        //     wallet
        Permissions.WALLET_CREATE,
        Permissions.WALLET_READ,
    ],

    [UserRole.AGENT]: [
        // agent
        Permissions.AGENT_CREATE,
        Permissions.AGENT_READ,
        Permissions.AGENT_UPDATE,
        Permissions.AGENT_DELETE,

        // agency
        Permissions.AGENCY_READ,

        // banner
        Permissions.BANNER_READ,

        // settlement
        Permissions.SETTLEMENT_CREATE,
        Permissions.SETTLEMENT_READ,
        Permissions.SETTLEMENT_UPDATE,
        Permissions.SETTLEMENT_DELETE,

        // commission
        Permissions.COMMISSION_READ,

        // discount
        Permissions.DISCOUNT_READ,

        // notification
        Permissions.NOTIFICATION_READ,

        // email
        Permissions.EMAIL_READ,

        // pnr
        Permissions.PNR_CREATE,
        Permissions.PNR_READ,
        Permissions.PNR_UPDATE,
        Permissions.PNR_DELETE,

        // upload
        Permissions.UPLOAD_CREATE,
        Permissions.UPLOAD_READ,
        Permissions.UPLOAD_UPDATE,
        Permissions.UPLOAD_DELETE,

        // payment
        Permissions.PAYMENT_CREATE,
        Permissions.PAYMENT_READ,
        Permissions.PAYMENT_UPDATE,
        Permissions.PAYMENT_DELETE,

        // transaction
        Permissions.TRANSACTION_READ,
        Permissions.TRANSACTION_UPDATE,
        Permissions.TRANSACTION_DELETE,

        // queries
        Permissions.QUERIES_CREATE,
        Permissions.QUERIES_READ,
        Permissions.QUERIES_UPDATE,
        Permissions.QUERIES_DELETE,

        // blogs
        Permissions.BLOGS_READ,

        // tos
        Permissions.TOS_READ,

        // privacy
        Permissions.PRIVACY_READ,

        // faqs
        Permissions.FAQS_READ,

        // trip
        Permissions.TRIP_READ,

        // heli
        Permissions.HELI_READ,

        // permission
        Permissions.PERMISSION_READ,

        // notices
        Permissions.NOTICES_READ,
        Permissions.NOTICES_UPDATE,

        // markup
        Permissions.MARKUP_READ,

        // ttl
        Permissions.TTL_READ,

        // support
        Permissions.SUPPORT_CREATE,
        Permissions.SUPPORT_READ,
        Permissions.SUPPORT_UPDATE,
        Permissions.SUPPORT_DELETE,

        Permissions.WALLET_READ,
    ],

    [UserRole.USER]: [
        // user
        Permissions.USER_CREATE,
        Permissions.USER_READ,
        Permissions.USER_UPDATE,
        Permissions.USER_DELETE,

        // banner
        Permissions.BANNER_READ,

        // bookings
        Permissions.BOOKINGS_CREATE,
        Permissions.BOOKINGS_READ,
        Permissions.BOOKINGS_UPDATE,
        Permissions.BOOKINGS_DELETE,

        // settlement
        Permissions.SETTLEMENT_CREATE,
        Permissions.SETTLEMENT_READ,
        Permissions.SETTLEMENT_UPDATE,
        Permissions.SETTLEMENT_DELETE,

        // notification
        Permissions.NOTIFICATION_READ,

        // email
        Permissions.EMAIL_READ,

        // pnr
        Permissions.PNR_CREATE,
        Permissions.PNR_READ,
        Permissions.PNR_UPDATE,
        Permissions.PNR_DELETE,

        // upload
        Permissions.UPLOAD_CREATE,
        Permissions.UPLOAD_READ,
        Permissions.UPLOAD_UPDATE,
        Permissions.UPLOAD_DELETE,

        // payment
        Permissions.PAYMENT_CREATE,
        Permissions.PAYMENT_READ,
        Permissions.PAYMENT_UPDATE,
        Permissions.PAYMENT_DELETE,

        // transaction
        Permissions.TRANSACTION_READ,

        // blogs
        Permissions.BLOGS_READ,

        // tos
        Permissions.TOS_READ,

        // privacy
        Permissions.PRIVACY_READ,

        // faqs
        Permissions.FAQS_READ,

        // trip
        Permissions.TRIP_READ,

        // heli
        Permissions.HELI_READ,

        // permission
        Permissions.PERMISSION_READ,

        // notices
        Permissions.NOTICES_READ,

        // support
        Permissions.SUPPORT_CREATE,
        Permissions.SUPPORT_READ,
        Permissions.SUPPORT_UPDATE,
        Permissions.SUPPORT_DELETE,
    ],
};
