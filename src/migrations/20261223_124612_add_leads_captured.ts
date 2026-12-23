import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_leads_captured_source" AS ENUM('trial_popup', 'contact_form');
  CREATE TABLE "leads_captured" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"full_name" varchar NOT NULL,
  	"email" varchar,
  	"phone" varchar,
  	"company" varchar,
  	"industry" varchar,
  	"source" "enum_leads_captured_source" NOT NULL,
  	"status" varchar,
  	"message" varchar,
  	"page_url" varchar,
  	"user_agent" varchar,
  	"ip" varchar,
  	"raw" jsonb,
  	"submitted_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "leads_captured_id" integer;
  CREATE INDEX "leads_captured_updated_at_idx" ON "leads_captured" USING btree ("updated_at");
  CREATE INDEX "leads_captured_created_at_idx" ON "leads_captured" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_leads_captured_fk" FOREIGN KEY ("leads_captured_id") REFERENCES "public"."leads_captured"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_leads_captured_id_idx" ON "payload_locked_documents_rels" USING btree ("leads_captured_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "leads_captured" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "leads_captured" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_leads_captured_fk";
  
  DROP INDEX "payload_locked_documents_rels_leads_captured_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "leads_captured_id";
  DROP TYPE "public"."enum_leads_captured_source";`)
}
