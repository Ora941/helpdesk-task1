import { app } from './app.js'
import { prisma } from './db.js'
import { env } from './env.js'

const server = app.listen(env.port, (error) => {
  if (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
  console.log(`Server listening on http://localhost:${env.port}`)
})

function shutdown() {
  server.close(async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
