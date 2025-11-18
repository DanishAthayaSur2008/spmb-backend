-- CreateEnum
CREATE TYPE "StatusFinal" AS ENUM ('DITUNDA', 'DITERIMA', 'DITOLAK');

-- CreateTable
CREATE TABLE "PendaftaranFinal" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "tahunAjaran" INTEGER NOT NULL,
    "nomorUrut" INTEGER NOT NULL,
    "status" "StatusFinal" NOT NULL DEFAULT 'DITUNDA',
    "catatanAdmin" TEXT,
    "biodataJson" JSONB,
    "orangTuaJson" JSONB,
    "alamatJson" JSONB,
    "pendidikanJson" JSONB,
    "jurusanJson" JSONB,
    "pernyataanJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "submittedAt" TIMESTAMP(3),

    CONSTRAINT "PendaftaranFinal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DokumenDefinisi" (
    "id" SERIAL NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,

    CONSTRAINT "DokumenDefinisi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DokumenUpload" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "dokumenDefinisiId" INTEGER NOT NULL,
    "pendaftaranFinalId" INTEGER,
    "filePath" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DokumenUpload_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PendaftaranFinal_userId_key" ON "PendaftaranFinal"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "DokumenDefinisi_kode_key" ON "DokumenDefinisi"("kode");

-- AddForeignKey
ALTER TABLE "PendaftaranFinal" ADD CONSTRAINT "PendaftaranFinal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DokumenUpload" ADD CONSTRAINT "DokumenUpload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DokumenUpload" ADD CONSTRAINT "DokumenUpload_dokumenDefinisiId_fkey" FOREIGN KEY ("dokumenDefinisiId") REFERENCES "DokumenDefinisi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DokumenUpload" ADD CONSTRAINT "DokumenUpload_pendaftaranFinalId_fkey" FOREIGN KEY ("pendaftaranFinalId") REFERENCES "PendaftaranFinal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
