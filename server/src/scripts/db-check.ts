// Run with: npm run db:check
import { prisma } from '../db.js'
import { runDbCheck } from '../db-check.js'

try {
  const result = await runDbCheck()
  console.log('Wrote ticket:     ', result.written)
  console.log('Read back ticket: ', result.readBack)
  console.log('Match:            ', result.matches ? 'yes' : 'NO')
  console.log('Check records in database (all runs):', result.totalCheckRecords)
  process.exitCode = result.matches ? 0 : 1
} catch (error) {
  console.error('Database check failed:', error)
  process.exitCode = 1
} finally {
  await prisma.$disconnect()
}
