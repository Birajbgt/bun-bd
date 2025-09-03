INSERT INTO admins (id, email, hashed_password, name, role, created_at, updated_at)
VALUES (
           '4f3d2c1b9a8f7e6d5c4b3a2f1e0d9c8b',
           'superadmin@gmail.com',
           '$2b$10$Tcr/hOmfrpfGg3yE5ZqgEuvOdnT1O6nG9eVq3dJcyfNn5g0Q0jK2q', -- bcrypt of "Password@123"
           'Admin',
           'SUPERADMIN',
           (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT,
           (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT
       );
