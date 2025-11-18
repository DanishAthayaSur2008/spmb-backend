-- CreateTable
CREATE TABLE "TahapPendaftaran" (
    "id" SERIAL NOT NULL,
    "pendaftaranFinalId" INTEGER NOT NULL,
    "tahapName" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "catatanAdmin" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TahapPendaftaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TahapLog" (
    "id" SERIAL NOT NULL,
    "tahapPendaftaranId" INTEGER NOT NULL,
    "adminId" INTEGER NOT NULL,
    "statusSebelumnya" TEXT,
    "statusSesudahnya" TEXT NOT NULL,
    "catatanAdmin" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TahapLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "TahapPendaftaran" ADD CONSTRAINT "TahapPendaftaran_pendaftaranFinalId_fkey" FOREIGN KEY ("pendaftaranFinalId") REFERENCES "PendaftaranFinal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TahapLog" ADD CONSTRAINT "TahapLog_tahapPendaftaranId_fkey" FOREIGN KEY ("tahapPendaftaranId") REFERENCES "TahapPendaftaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TahapLog" ADD CONSTRAINT "TahapLog_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
