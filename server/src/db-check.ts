import { prisma } from './db.js'

/** Marks the synthetic records written by the check, so they are easy to find and remove. */
export const DB_CHECK_EMAIL = 'db-check@example.com'

export type DbCheckResult = {
  written: { id: number; subject: string; createdAt: Date }
  readBack: { id: number; subject: string; createdAt: Date }
  matches: boolean
  /** Synthetic records in the database, including earlier runs. Grows across container restarts. */
  totalCheckRecords: number
}

/**
 * Writes a synthetic ticket with Prisma and reads it back by id.
 * The record is kept on purpose: the count shows that data survives a database restart.
 */
export async function runDbCheck(): Promise<DbCheckResult> {
  const written = await prisma.ticket.create({
    data: {
      subject: `Synthetic DB check ${new Date().toISOString()}`,
      customerEmail: DB_CHECK_EMAIL,
      customerName: 'Synthetic Student',
    },
    select: { id: true, subject: true, createdAt: true },
  })

  const readBack = await prisma.ticket.findUniqueOrThrow({
    where: { id: written.id },
    select: { id: true, subject: true, createdAt: true },
  })

  const totalCheckRecords = await prisma.ticket.count({
    where: { customerEmail: DB_CHECK_EMAIL },
  })

  return {
    written,
    readBack,
    matches: readBack.id === written.id && readBack.subject === written.subject,
    totalCheckRecords,
  }
}
