-- Lançamentos existentes são associados à conta de desenvolvimento inicial para preservar seus dados.
ALTER TABLE "transactions" ADD COLUMN "user_id" uuid;
UPDATE "transactions"
SET "user_id" = (SELECT "id" FROM "users" ORDER BY "created_at" LIMIT 1);
ALTER TABLE "transactions" ALTER COLUMN "user_id" SET NOT NULL;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_users_id_fk"
  FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "transactions_user_id_idx" ON "transactions" USING btree ("user_id");

-- Converter por data preserva a data civil previamente gravada, sem impor fuso na leitura futura.
ALTER TABLE "transactions" ALTER COLUMN "occurred_at" TYPE date USING "occurred_at"::date;
