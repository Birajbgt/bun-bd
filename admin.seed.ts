import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

const AppDataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'root',
    database: 'gotravel',
    migrations: ['src/db/migrations/*{.ts,.js}'],
    entities: ['src/**/*.entity{.ts,.js}'],
});

async function seedAdmin() {
    try {
        await AppDataSource.initialize();

        const id = uuidv4().replace(/-/g, '');

        const password = 'Password@123';
        const hashedPassword = await bcrypt.hash(password, 10);

        const now = Date.now();

        const result = await AppDataSource.query(
            `
      INSERT INTO admins (id, email, hashed_password, name, role, created_at, updated_at) 
      VALUES ($1, $2, $3, $4, $5, $6, $7) 
      RETURNING id, email, name, role
    `,
            [id, 'admin@gmail.com', hashedPassword, 'Password@123', 'SUPERADMIN', now, now]
        );

        console.log('Admin seeded successfully:', result[0]);
    } catch (error) {
        console.error('Error seeding admin:', error);
    } finally {
        await AppDataSource.destroy();
    }
}

seedAdmin();