INSERT INTO admins (id, email, hashed_password, name, role, created_at, updated_at)
VALUES (
           '4f3d2c1b9a8f7e6d5c4b3a2f1e0d9c8b',
           'superadmin@gmail.com',
           '$2a$14$JeiWbhIpjE97t0akgbI/GOJ8psQ8ROPzovyQvj5zyiS9YjXTexamC', -- bcrypt of "Password@123"
           'Admin',
           'SUPERADMIN',
           (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT,
           (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT
       );
