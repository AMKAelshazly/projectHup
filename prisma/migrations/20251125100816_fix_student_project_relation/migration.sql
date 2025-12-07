/*
  Warnings:

  - You are about to drop the `ProjectLike` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `createdAt` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Student` table. All the data in the column will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "ProjectLike";
PRAGMA foreign_keys=on;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Project" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "technologies" TEXT NOT NULL,
    "link" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "studentName" TEXT,
    "studentEmail" TEXT,
    "attachmentUrl" TEXT,
    "attachmentType" TEXT,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "contactLinkedIn" TEXT,
    "rejectionReason" TEXT,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "studentId" INTEGER,
    CONSTRAINT "Project_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Project" ("attachmentType", "attachmentUrl", "contactEmail", "contactLinkedIn", "contactPhone", "department", "description", "id", "link", "rejectionReason", "status", "studentEmail", "studentId", "studentName", "technologies", "title") SELECT "attachmentType", "attachmentUrl", "contactEmail", "contactLinkedIn", "contactPhone", "department", "description", "id", "link", "rejectionReason", "status", "studentEmail", "studentId", "studentName", "technologies", "title" FROM "Project";
DROP TABLE "Project";
ALTER TABLE "new_Project" RENAME TO "Project";
CREATE TABLE "new_Student" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT,
    "passwordHash" TEXT NOT NULL
);
INSERT INTO "new_Student" ("email", "id", "name", "passwordHash", "username") SELECT "email", "id", "name", "passwordHash", "username" FROM "Student";
DROP TABLE "Student";
ALTER TABLE "new_Student" RENAME TO "Student";
CREATE UNIQUE INDEX "Student_username_key" ON "Student"("username");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
