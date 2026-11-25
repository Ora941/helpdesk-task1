import { useEffect, useState } from 'react'
import DbCheckPanel from '../components/DbCheckPanel.tsx'

type Health = 'checking' | 'connected' | 'unavailable'

const labels: Record<Health, string> = {
  checking: 'Checking server…',
  connected: 'Server and database connected',
  unavailable: 'Server or database unavailable',
}

const colors: Record<Health, string> = {
  checking: 'bg-slate-400',
  connected: 'bg-green-500',
  unavailable: 'bg-red-500',
}

export default function HomePage() {
  const [health, setHealth] = useState<Health>('checking')

  useEffect(() => {
    const controller = new AbortController()

    fetch('/api/health', { signal: controller.signal })
      .then((res) => setHealth(res.ok ? 'connected' : 'unavailable'))
      .catch(() => {
        if (!controller.signal.aborted) setHealth('unavailable')
      })

    return () => controller.abort()
  }, [])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-4">
      <h1 className="text-3xl font-semibold text-slate-900">Ticket Management</h1>
      <p className="flex items-center gap-2 text-slate-600">
        <span className={`size-2.5 rounded-full ${colors[health]}`} />
        {labels[health]}
      </p>
      {health === 'connected' && <DbCheckPanel />}
    </main>
  )
}
