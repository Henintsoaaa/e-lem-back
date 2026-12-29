CREATE TABLE "module_completions" (
    "id" UUID NOT NULL,
    "enrollment_id" UUID NOT NULL,
    "module_id" UUID NOT NULL,
    "completed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "module_completions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "module_completions_enrollment_id_module_id_key"
ON "module_completions"("enrollment_id", "module_id");

CREATE INDEX "module_completions_module_id_idx"
ON "module_completions"("module_id");

ALTER TABLE "module_completions"
ADD CONSTRAINT "module_completions_enrollment_id_fkey"
FOREIGN KEY ("enrollment_id") REFERENCES "enrollments"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "module_completions"
ADD CONSTRAINT "module_completions_module_id_fkey"
FOREIGN KEY ("module_id") REFERENCES "modules"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
