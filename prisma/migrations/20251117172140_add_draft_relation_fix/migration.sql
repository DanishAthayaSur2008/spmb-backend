-- CreateTable
CREATE TABLE "DraftPendaftaran" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "biodataJson" JSONB,
    "orangTuaJson" JSONB,
    "alamatJson" JSONB,
    "pendidikanJson" JSONB,
    "jurusanJson" JSONB,
    "dokumenProgressJson" JSONB,
    "pernyataanJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DraftPendaftaran_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DraftPendaftaran_userId_key" ON "DraftPendaftaran"("userId");

-- AddForeignKey
ALTER TABLE "DraftPendaftaran" ADD CONSTRAINT "DraftPendaftaran_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
