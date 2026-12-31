import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1798759484452 implements MigrationInterface {
    name = 'InitialSchema1798759484452'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "services" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "description" character varying, CONSTRAINT "UQ_019d74f7abcdcb5a0113010cb03" UNIQUE ("name"), CONSTRAINT "PK_ba2d347a3168a296416c6c5ccb2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."payments_method_enum" AS ENUM('CASH', 'BANK', 'MOBILE_BANKING')`);
        await queryRunner.query(`CREATE TABLE "payments" ("id" SERIAL NOT NULL, "receipt_no" character varying NOT NULL, "booking_id" integer NOT NULL, "amount" integer NOT NULL, "method" "public"."payments_method_enum" NOT NULL, "reference" character varying, "paid_at" TIMESTAMP NOT NULL DEFAULT now(), "received_by_id" integer, CONSTRAINT "UQ_3b98272cba74c32fe41248e7e3d" UNIQUE ("receipt_no"), CONSTRAINT "PK_197ab7af18c93fbb0c9b28b4a59" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."bookings_visa_status_enum" AS ENUM('NOT_APPLIED', 'APPLIED', 'APPROVED', 'REJECTED')`);
        await queryRunner.query(`CREATE TYPE "public"."bookings_status_enum" AS ENUM('ACTIVE', 'CANCELLED')`);
        await queryRunner.query(`CREATE TABLE "bookings" ("id" SERIAL NOT NULL, "booking_no" character varying NOT NULL, "pilgrim_id" integer NOT NULL, "package_id" integer NOT NULL, "discount" integer NOT NULL DEFAULT '0', "total_amount" integer NOT NULL, "visa_status" "public"."bookings_visa_status_enum" NOT NULL DEFAULT 'NOT_APPLIED', "status" "public"."bookings_status_enum" NOT NULL DEFAULT 'ACTIVE', "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_be9fcfa5e61ae344470d77972fe" UNIQUE ("booking_no"), CONSTRAINT "PK_bee6805982cc1e248e94ce94957" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "itinerary_items" ("id" SERIAL NOT NULL, "package_id" integer NOT NULL, "day_no" integer NOT NULL, "date" date NOT NULL, "time" character varying(5) NOT NULL, "title" character varying NOT NULL, "location" character varying NOT NULL, "notes" text, CONSTRAINT "PK_f37a39ff959ce329ccbb0d98e24" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "announcements" ("id" SERIAL NOT NULL, "package_id" integer NOT NULL, "author_id" integer NOT NULL, "title" character varying NOT NULL, "message" text NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_b3ad760876ff2e19d58e05dc8b0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."packages_type_enum" AS ENUM('HAJJ', 'UMRAH')`);
        await queryRunner.query(`CREATE TABLE "packages" ("id" SERIAL NOT NULL, "code" character varying NOT NULL, "name" character varying NOT NULL, "type" "public"."packages_type_enum" NOT NULL, "price" integer NOT NULL, "departure_date" date NOT NULL, "return_date" date NOT NULL, "total_seats" integer NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "leader_id" integer, CONSTRAINT "UQ_ced38866e7e59963188cd0a76df" UNIQUE ("code"), CONSTRAINT "PK_020801f620e21f943ead9311c98" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('ADMIN', 'LEADER', 'PILGRIM')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "email" character varying NOT NULL, "phone" character varying NOT NULL, "password_hash" character varying NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'PILGRIM', "gender" character varying, "date_of_birth" date, "passport_no" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "package_services" ("packages_id" integer NOT NULL, "services_id" integer NOT NULL, CONSTRAINT "PK_a4572720222b3758b83fdda7086" PRIMARY KEY ("packages_id", "services_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_90c82d9b4cf0e80be1f55ac2c9" ON "package_services" ("packages_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_e3c33477d967421406f7154409" ON "package_services" ("services_id") `);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_e86edf76dc2424f123b9023a2b2" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_fdb95dd85ac02027afaed80f139" FOREIGN KEY ("received_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_8123221ed46533947931ea4c41c" FOREIGN KEY ("pilgrim_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_402873fd6596d556781ac5d8ae4" FOREIGN KEY ("package_id") REFERENCES "packages"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "itinerary_items" ADD CONSTRAINT "FK_b1dd7115239e8a4a00f2d2cc5d5" FOREIGN KEY ("package_id") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "announcements" ADD CONSTRAINT "FK_3192e2bc827b5a29e1a97ed1336" FOREIGN KEY ("package_id") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "announcements" ADD CONSTRAINT "FK_0a13cf0aa1f1a2666699ff473f0" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "packages" ADD CONSTRAINT "FK_654ac0ac7a5c707487549be4b7e" FOREIGN KEY ("leader_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "package_services" ADD CONSTRAINT "FK_90c82d9b4cf0e80be1f55ac2c96" FOREIGN KEY ("packages_id") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "package_services" ADD CONSTRAINT "FK_e3c33477d967421406f7154409b" FOREIGN KEY ("services_id") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "package_services" DROP CONSTRAINT "FK_e3c33477d967421406f7154409b"`);
        await queryRunner.query(`ALTER TABLE "package_services" DROP CONSTRAINT "FK_90c82d9b4cf0e80be1f55ac2c96"`);
        await queryRunner.query(`ALTER TABLE "packages" DROP CONSTRAINT "FK_654ac0ac7a5c707487549be4b7e"`);
        await queryRunner.query(`ALTER TABLE "announcements" DROP CONSTRAINT "FK_0a13cf0aa1f1a2666699ff473f0"`);
        await queryRunner.query(`ALTER TABLE "announcements" DROP CONSTRAINT "FK_3192e2bc827b5a29e1a97ed1336"`);
        await queryRunner.query(`ALTER TABLE "itinerary_items" DROP CONSTRAINT "FK_b1dd7115239e8a4a00f2d2cc5d5"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_402873fd6596d556781ac5d8ae4"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_8123221ed46533947931ea4c41c"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_fdb95dd85ac02027afaed80f139"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_e86edf76dc2424f123b9023a2b2"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e3c33477d967421406f7154409"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_90c82d9b4cf0e80be1f55ac2c9"`);
        await queryRunner.query(`DROP TABLE "package_services"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`DROP TABLE "packages"`);
        await queryRunner.query(`DROP TYPE "public"."packages_type_enum"`);
        await queryRunner.query(`DROP TABLE "announcements"`);
        await queryRunner.query(`DROP TABLE "itinerary_items"`);
        await queryRunner.query(`DROP TABLE "bookings"`);
        await queryRunner.query(`DROP TYPE "public"."bookings_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."bookings_visa_status_enum"`);
        await queryRunner.query(`DROP TABLE "payments"`);
        await queryRunner.query(`DROP TYPE "public"."payments_method_enum"`);
        await queryRunner.query(`DROP TABLE "services"`);
    }

}
