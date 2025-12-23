INSERT INTO admins (
    id,
    email,
    hashed_password,
    name,
    role,
    permissions,
    created_at,
    updated_at
)
VALUES (
           '4f3d2c1b9a8f7e6d5c4b3a2f1e0d9c8a',
           'admin@gotravelpartner.com',
           '$2a$14$JeiWbhIpjE97t0akgbI/GOJ8psQ8ROPzovyQvj5zyiS9YjXTexamC', -- bcrypt of "Password@123"
           'Admin',
           'SUPERADMIN',
           ARRAY[
               'user.create','user.read','user.update','user.delete','user.manage',
           'agent.create','agent.read','agent.update','agent.delete','agent.manage',
           'admin.create','admin.read','admin.update','admin.delete','admin.manage',
           'agency.create','agency.read','agency.update','agency.delete','agency.manage',
           'banner.create','banner.read','banner.update','banner.delete','banner.manage',
           'bookings.create','bookings.read','bookings.update','bookings.delete','bookings.manage',
           'settlement.create','settlement.read','settlement.update','settlement.delete','settlement.manage',
           'commission.create','commission.read','commission.update','commission.delete','commission.manage',
           'discount.create','discount.read','discount.update','discount.delete','discount.manage',
           'notification.create','notification.read','notification.update','notification.delete','notification.manage',
           'email.create','email.read','email.update','email.delete','email.manage',
           'payment.create','payment.read','payment.update','payment.delete','payment.manage',
           'pnr.create','pnr.read','pnr.update','pnr.delete','pnr.manage',
           'upload.create','upload.read','upload.update','upload.delete','upload.manage',
           'transaction.create','transaction.read','transaction.update','transaction.delete','transaction.manage',
           'queries.create','queries.read','queries.update','queries.delete','queries.manage',
           'blogs.create','blogs.read','blogs.update','blogs.delete','blogs.manage',
           'tos.create','tos.read','tos.update','tos.delete','tos.manage',
           'privacy.create','privacy.read','privacy.update','privacy.delete','privacy.manage',
           'faqs.create','faqs.read','faqs.update','faqs.delete','faqs.manage',
           'trip.create','trip.read','trip.update','trip.delete','trip.manage',
           'heli.create','heli.read','heli.update','heli.delete','heli.manage',
           'permission.create','permission.read','permission.update','permission.delete','permission.manage',
           'notices.create','notices.read','notices.update','notices.delete','notices.manage',
           'markup.create','markup.read','markup.update','markup.delete','markup.manage',
           'ttl.create','ttl.read','ttl.update','ttl.delete','ttl.manage',
           'support.create','support.read','support.update','support.delete','support.manage'
               ],
           (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT,
           (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT
       );
