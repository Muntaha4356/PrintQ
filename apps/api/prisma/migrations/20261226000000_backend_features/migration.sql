ALTER TABLE "User"
ADD COLUMN "avatar" TEXT,
ADD COLUMN "emailUpdates" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "statusAlerts" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "defaultColor" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "defaultSides" TEXT NOT NULL DEFAULT 'single',
ADD COLUMN "defaultCopies" INTEGER NOT NULL DEFAULT 1;

CREATE TABLE "RevokedToken" (
    "jti" TEXT NOT NULL,
    "userId" TEXT NOT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RevokedToken_pkey" PRIMARY KEY ("jti")
);

CREATE INDEX "RevokedToken_expiresAt_idx" ON "RevokedToken"("expiresAt");
ALTER TABLE "RevokedToken"
ADD CONSTRAINT "RevokedToken_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
