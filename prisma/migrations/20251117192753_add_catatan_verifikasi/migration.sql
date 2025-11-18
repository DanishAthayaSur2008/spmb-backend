-- CreateTable
CREATE TABLE "CatatanVerifikasi" (
    "id" SERIAL NOT NULL,
    "adminId" INTEGER NOT NULL,
    "pendaftaranFinalId" INTEGER NOT NULL,
    "tindakan" TEXT NOT NULL,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" INTEGER,

    CONSTRAINT "CatatanVerifikasi_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "CatatanVerifikasi" ADD CONSTRAINT "CatatanVerifikasi_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CatatanVerifikasi" ADD CONSTRAINT "CatatanVerifikasi_pendaftaranFinalId_fkey" FOREIGN KEY ("pendaftaranFinalId") REFERENCES "PendaftaranFinal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CatatanVerifikasi" ADD CONSTRAINT "CatatanVerifikasi_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
