ALTER TABLE "users" ADD COLUMN "name" text;
-- Contas existentes recebem o prefixo do e-mail como nome inicial para preservar os registros.
UPDATE "users" SET "name" = split_part("email", '@', 1) WHERE "name" IS NULL;
ALTER TABLE "users" ALTER COLUMN "name" SET NOT NULL;
