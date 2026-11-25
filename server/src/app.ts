import express from 'express'
import { runDbCheck } from './db-check.js'
import { prisma } from './db.js'

export const app = express()

app.use(express.json())

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    console.error('Database health check failed:', error)
    res.status(503).json({ status: 'error', database: 'unavailable' })
  }
})

// Writes a synthetic ticket with Prisma and reads it back. Development check only.
app.post('/api/db-check', async (_req, res) => {
  try {
    res.json(await runDbCheck())
  } catch (error) {
    console.error('Database write/read check failed:', error)
    res.status(503).json({ error: 'Database write/read check failed' })
  }
})
