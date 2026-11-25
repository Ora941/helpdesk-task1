import { useState } from 'react'

type TicketSnapshot = { id: number; subject: string; createdAt: string }

type DbCheckResult = {
  written: TicketSnapshot
  readBack: TicketSnapshot
  matches: boolean
  totalCheckRecords: number
}

type State =
  | { kind: 'idle' }
  | { kind: 'running' }
  | { kind: 'done'; result: DbCheckResult }
  | { kind: 'failed' }

/** Asks the server to write a synthetic ticket with Prisma and read it back. */
export default function DbCheckPanel() {
  const [state, setState] = useState<State>({ kind: 'idle' })

  async function runCheck() {
    setState({ kind: 'running' })
    try {
      const res = await fetch('/api/db-check', { method: 'POST' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setState({ kind: 'done', result: (await res.json()) as DbCheckResult })
    } catch {
      setState({ kind: 'failed' })
    }
  }

  return (
    <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-medium text-slate-900">Prisma write / read check</h2>
        <button
          type="button"
          onClick={runCheck}
          disabled={state.kind === 'running'}
          className="rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {state.kind === 'running' ? 'Running…' : 'Run check'}
        </button>
      </div>

      {state.kind === 'failed' && (
        <p className="mt-3 text-sm text-red-600">The check failed. See the server log.</p>
      )}

      {state.kind === 'done' && (
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="text-slate-500">Wrote</dt>
          <dd className="text-slate-900">
            #{state.result.written.id} {state.result.written.subject}
          </dd>
          <dt className="text-slate-500">Read back</dt>
          <dd className="text-slate-900">
            #{state.result.readBack.id} {state.result.readBack.subject}
          </dd>
          <dt className="text-slate-500">Match</dt>
          <dd className={state.result.matches ? 'text-green-600' : 'text-red-600'}>
            {state.result.matches ? 'Yes' : 'No'}
          </dd>
          <dt className="text-slate-500">Saved checks</dt>
          <dd className="text-slate-900">{state.result.totalCheckRecords} (all runs)</dd>
        </dl>
      )}
    </section>
  )
}
