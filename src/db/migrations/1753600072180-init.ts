import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1753600072180 implements MigrationInterface {
    name = 'Init1753600072180';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."users_gender_enum" AS ENUM('MALE', 'FEMALE', 'OTHER')`);
        await queryRunner.query(`CREATE TYPE "public"."users_account_type_enum" AS ENUM('GOOGLE', 'WEB')`);
        await queryRunner.query(`CREATE TABLE "users"
                                 (
                                     "id"                character(32)                      NOT NULL,
                                     "email"             character varying                  NOT NULL,
                                     "hashed_password"   character(60)                      NOT NULL,
                                     "phone"             character varying,
                                     "secondary_email"   character varying,
                                     "secondary_phone"   character varying,
                                     "is_email_verified" boolean                            NOT NULL DEFAULT false,
                                     "is_phone_verified" boolean                            NOT NULL DEFAULT false,
                                     "gender"            "public"."users_gender_enum",
                                     "date_of_birth"     bigint,
                                     "nationality"       character varying,
                                     "address"           character varying,
                                     "first_name"        character varying                  NOT NULL,
                                     "middle_name"       character varying,
                                     "last_name"         character varying                  NOT NULL,
                                     "account_type"      "public"."users_account_type_enum" NOT NULL DEFAULT 'WEB',
                                     "created_at"        bigint                             NOT NULL,
                                     "updated_at"        bigint                             NOT NULL,
                                     CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
                                     CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
                                 )`);

        await queryRunner.query(`CREATE TABLE "pnr_passengers"
                                 (
                                     "id"              character(32)         NOT NULL,
                                     "pnr_id"          character(32)         NOT NULL,
                                     "first_name"      character varying(50) NOT NULL,
                                     "middle_name"     character varying(50),
                                     "last_name"       character varying(50) NOT NULL,
                                     "passenger_type"  character varying(3)  NOT NULL,
                                     "gender"          character varying(1)  NOT NULL,
                                     "date_of_birth"   bigint                NOT NULL,
                                     "nationality"     character varying(3)  NOT NULL,
                                     "passport_number" character varying(20) NOT NULL,
                                     "passport_expire" bigint                NOT NULL,
                                     "created_at"      bigint                NOT NULL,
                                     "updated_at"      bigint                NOT NULL,
                                     CONSTRAINT "PK_56ba74c71ac99882750db682671" PRIMARY KEY ("id")
                                 )`);

        await queryRunner.query(`CREATE TABLE "pnr_taxes"
                                 (
                                     "id"                 character(32) NOT NULL,
                                     "pnr_id"             character(32) NOT NULL,
                                     "amount"             numeric(10, 2),
                                     "tax_code"           character varying(10),
                                     "tax_name"           character varying(100),
                                     "ticketing_tax_code" character varying(10),
                                     "created_at"         bigint        NOT NULL,
                                     "updated_at"         bigint        NOT NULL,
                                     CONSTRAINT "PK_c39781465e59f17bf6f005f041d" PRIMARY KEY ("id")
                                 )`);

        await queryRunner.query(`CREATE TABLE "pnr_flight_details"
                                 (
                                     "id"                character(32)         NOT NULL,
                                     "pnr_id"            character(32)         NOT NULL,
                                     "airline"           character varying(10) NOT NULL,
                                     "flight_number"     character varying(10) NOT NULL,
                                     "departure_airport" character varying(3)  NOT NULL,
                                     "arrival_airport"   character varying(3)  NOT NULL,
                                     "departure_time"    bigint                NOT NULL,
                                     "arrival_time"      bigint                NOT NULL,
                                     "aircraft_type"     character varying(20),
                                     "booking_class"     character varying(5),
                                     "created_at"        bigint                NOT NULL,
                                     "updated_at"        bigint                NOT NULL,
                                     CONSTRAINT "PK_517c9266f723e5c9b4777d7ebee" PRIMARY KEY ("id")
                                 )`);

        await queryRunner.query(
            `CREATE TYPE "public"."pnrs_booked_by_type_enum" AS ENUM('ADMIN', 'AGENT', 'AGENCY', 'USER', 'GUEST')`
        );
        await queryRunner.query(
            `CREATE TYPE "public"."pnrs_status_enum" AS ENUM('active', 'cancelled', 'completed', 'pending')`
        );
        await queryRunner.query(`CREATE TABLE "pnrs"
                                 (
                                     "id"             character(32)                       NOT NULL,
                                     "booked_by_type" "public"."pnrs_booked_by_type_enum" NOT NULL,
                                     "booked_by_id"   character(32),
                                     "is_paid"        boolean                             NOT NULL DEFAULT false,
                                     "status"         "public"."pnrs_status_enum"         NOT NULL DEFAULT 'active',
                                     "created_at"     bigint                              NOT NULL,
                                     "updated_at"     bigint                              NOT NULL,
                                     CONSTRAINT "PK_151c060a8fa8bd72d365a79f9d3" PRIMARY KEY ("id")
                                 )`);

        await queryRunner.query(`CREATE TYPE "public"."agents_gender_enum" AS ENUM('MALE', 'FEMALE', 'OTHER')`);
        await queryRunner.query(`CREATE TABLE "agents"
                                 (
                                     "id"                character(32)     NOT NULL,
                                     "email"             character varying NOT NULL,
                                     "hashed_password"   character(60)     NOT NULL,
                                     "phone"             character varying,
                                     "secondary_email"   character varying,
                                     "secondary_phone"   character varying,
                                     "is_email_verified" boolean           NOT NULL DEFAULT false,
                                     "is_phone_verified" boolean           NOT NULL DEFAULT false,
                                     "gender"            "public"."agents_gender_enum",
                                     "date_of_birth"     bigint,
                                     "nationality"       character varying,
                                     "address"           character varying,
                                     "name"              character varying NOT NULL,
                                     "created_at"        bigint            NOT NULL,
                                     "updated_at"        bigint            NOT NULL,
                                     CONSTRAINT "UQ_5fdef501c63984b1b98abb1e68c" UNIQUE ("email"),
                                     CONSTRAINT "PK_9c653f28ae19c5884d5baf6a1d9" PRIMARY KEY ("id")
                                 )`);

        await queryRunner.query(`CREATE TYPE "public"."agencies_gender_enum" AS ENUM('MALE', 'FEMALE', 'OTHER')`);
        await queryRunner.query(`CREATE TABLE "agencies"
                                 (
                                     "id"                    character(32)     NOT NULL,
                                     "email"                 character varying NOT NULL,
                                     "hashed_password"       character(60)     NOT NULL,
                                     "phone"                 character varying,
                                     "secondary_email"       character varying,
                                     "secondary_phone"       character varying,
                                     "is_email_verified"     boolean           NOT NULL DEFAULT false,
                                     "is_phone_verified"     boolean           NOT NULL DEFAULT false,
                                     "gender"                "public"."agencies_gender_enum",
                                     "date_of_birth"         bigint,
                                     "nationality"           character varying,
                                     "address"               character varying,
                                     "name"                  character varying NOT NULL,
                                     "license_number"        character varying NOT NULL,
                                     "contact_person_name"   character varying NOT NULL,
                                     "contact_person_number" character varying NOT NULL,
                                     "created_at"            bigint            NOT NULL,
                                     "updated_at"            bigint            NOT NULL,
                                     CONSTRAINT "UQ_d25d2a0363d82243de8434a2e72" UNIQUE ("email"),
                                     CONSTRAINT "PK_8ab1f1f53f56c8255b0d7e68b28" PRIMARY KEY ("id")
                                 )`);

        await queryRunner.query(`CREATE TYPE "public"."admins_gender_enum" AS ENUM('MALE', 'FEMALE', 'OTHER')`);
        await queryRunner.query(`CREATE TYPE "public"."admins_role_enum" AS ENUM('SUPERADMIN', 'SUBADMIN')`);
        await queryRunner.query(`CREATE TABLE "admins"
                                 (
                                     "id"                character(32)               NOT NULL,
                                     "email"             character varying           NOT NULL,
                                     "hashed_password"   character(60)               NOT NULL,
                                     "phone"             character varying,
                                     "secondary_email"   character varying,
                                     "secondary_phone"   character varying,
                                     "is_email_verified" boolean                     NOT NULL DEFAULT false,
                                     "is_phone_verified" boolean                     NOT NULL DEFAULT false,
                                     "gender"            "public"."admins_gender_enum",
                                     "date_of_birth"     bigint,
                                     "nationality"       character varying,
                                     "address"           character varying,
                                     "name"              character varying           NOT NULL,
                                     "role"              "public"."admins_role_enum" NOT NULL DEFAULT 'SUBADMIN',
                                     "created_at"        bigint                      NOT NULL,
                                     "updated_at"        bigint                      NOT NULL,
                                     CONSTRAINT "UQ_051db7d37d478a69a7432df1479" UNIQUE ("email"),
                                     CONSTRAINT "PK_e3b38270c97a854c48d2e80874e" PRIMARY KEY ("id")
                                 )`);

        await queryRunner.query(`CREATE INDEX "IDX_97672ac88f789774dd47f7c8be" ON "users" ("email")`);
        await queryRunner.query(`CREATE INDEX "IDX_5fdef501c63984b1b98abb1e68" ON "agents" ("email")`);
        await queryRunner.query(`CREATE INDEX "IDX_d25d2a0363d82243de8434a2e7" ON "agencies" ("email")`);
        await queryRunner.query(`CREATE INDEX "IDX_051db7d37d478a69a7432df147" ON "admins" ("email")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_051db7d37d478a69a7432df147"`);
        await queryRunner.query(`DROP TABLE "admins"`);
        await queryRunner.query(`DROP TYPE "public"."admins_role_enum"`);
        await queryRunner.query(`DROP TYPE "public"."admins_gender_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d25d2a0363d82243de8434a2e7"`);
        await queryRunner.query(`DROP TABLE "agencies"`);
        await queryRunner.query(`DROP TYPE "public"."agencies_gender_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5fdef501c63984b1b98abb1e68"`);
        await queryRunner.query(`DROP TABLE "agents"`);
        await queryRunner.query(`DROP TYPE "public"."agents_gender_enum"`);
        await queryRunner.query(`DROP TABLE "pnrs"`);
        await queryRunner.query(`DROP TYPE "public"."pnrs_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."pnrs_booked_by_type_enum"`);
        await queryRunner.query(`DROP TABLE "pnr_flight_details"`);
        await queryRunner.query(`DROP TABLE "pnr_taxes"`);
        await queryRunner.query(`DROP TABLE "pnr_passengers"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_97672ac88f789774dd47f7c8be"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_account_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_gender_enum"`);
    }
}
