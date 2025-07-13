import { DataSource } from 'typeorm';

export default new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'root',
    database: 'gotravel',
    migrations: ['src/db/migrations/*{.ts,.js}'],
    entities: ['src/**/*.entity{.ts,.js}'],
});
