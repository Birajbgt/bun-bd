import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1753596816280 implements MigrationInterface {
    name = 'Init1753596816280';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "users"
            (
                "id"                character(32)                     NOT NULL,
                "email"             character varying                 NOT NULL,
                "hashed_password"   character varying                 NOT NULL,
                "phone"             character varying,
                "secondary_email"   character varying,
                "secondary_phone"   character varying,
                "is_email_verified" boolean                           NOT NULL DEFAULT false,
                "is_phone_verified" boolean                           NOT NULL DEFAULT false,
                "gender"            "public"."users_gender_enum",
                "date_of_birth"     bigint,
                "nationality"       character varying,
                "address"           character varying,
                "firstName"         character varying                 NOT NULL,
                "middleName"        character varying,
                "lastName"          character varying                 NOT NULL,
                "accountType"       "public"."users_accounttype_enum" NOT NULL DEFAULT 'WEB',
                "created_at"        bigint                            NOT NULL,
                "updated_at"        bigint                            NOT NULL,
                CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "users"."id" IS 'uuid v4 as 32-character hex string (no dashes)';
            COMMENT ON COLUMN "users"."created_at" IS 'Unix timestamp in milliseconds';
            COMMENT ON COLUMN "users"."updated_at" IS 'Unix timestamp in milliseconds';
        `);
        await queryRunner.query(`CREATE INDEX "IDX_97672ac88f789774dd47f7c8be" ON "users" ("email")`);

        await queryRunner.query(`
            CREATE TABLE "agents"
            (
                "id"                character(32)     NOT NULL,
                "email"             character varying NOT NULL,
                "hashed_password"   character varying NOT NULL,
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
            );
            COMMENT ON COLUMN "agents"."id" IS 'uuid v4 as 32-character hex string (no dashes)';
            COMMENT ON COLUMN "agents"."created_at" IS 'Unix timestamp in milliseconds';
            COMMENT ON COLUMN "agents"."updated_at" IS 'Unix timestamp in milliseconds';
        `);
        await queryRunner.query(`CREATE INDEX "IDX_5fdef501c63984b1b98abb1e68" ON "agents" ("email")`);

        await queryRunner.query(`
            CREATE TABLE "agencies"
            (
                "id"                    character(32)     NOT NULL,
                "email"                 character varying NOT NULL,
                "hashed_password"       character varying NOT NULL,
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
            );
            COMMENT ON COLUMN "agencies"."id" IS 'uuid v4 as 32-character hex string (no dashes)';
            COMMENT ON COLUMN "agencies"."created_at" IS 'Unix timestamp in milliseconds';
            COMMENT ON COLUMN "agencies"."updated_at" IS 'Unix timestamp in milliseconds';
        `);
        await queryRunner.query(`CREATE INDEX "IDX_d25d2a0363d82243de8434a2e7" ON "agencies" ("email")`);

        await queryRunner.query(`
            CREATE TABLE "admins"
            (
                "id"                character(32)               NOT NULL,
                "email"             character varying           NOT NULL,
                "hashed_password"   character varying           NOT NULL,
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
            );
            COMMENT ON COLUMN "admins"."id" IS 'uuid v4 as 32-character hex string (no dashes)';
            COMMENT ON COLUMN "admins"."created_at" IS 'Unix timestamp in milliseconds';
            COMMENT ON COLUMN "admins"."updated_at" IS 'Unix timestamp in milliseconds';
        `);
        await queryRunner.query(`CREATE INDEX "IDX_051db7d37d478a69a7432df147" ON "admins" ("email")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_051db7d37d478a69a7432df147"`);
        await queryRunner.query(`DROP TABLE "admins"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d25d2a0363d82243de8434a2e7"`);
        await queryRunner.query(`DROP TABLE "agencies"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5fdef501c63984b1b98abb1e68"`);
        await queryRunner.query(`DROP TABLE "agents"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_97672ac88f789774dd47f7c8be"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }
}
