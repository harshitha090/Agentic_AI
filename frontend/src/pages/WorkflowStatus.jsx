import { useState, useEffect, useCallback } from 'react'
import { getWorkflow } from '../api'
import StatusCard from '../components/StatusCard'
import WorkflowTimeline from '../components/WorkflowTimeline'
import LogsTable from '../components/LogsTable'

export default function WorkflowStatus({ workflowId, onBack }) {
  const [data, setData] = useState(null)
  const [activeTab, setActiveTab] = useState('timeline')
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const res = await getWorkflow(workflowId)
      setData(res.data)
    } catch {
      // silently retry
    } finally {
      setLoading(false)
    }
  }, [workflowId])

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => {
      if (data?.status === 'running' || data?.status === 'pending' || !data) {
        fetchData()
      }
    }, 2000)
    return () => clearInterval(interval)
  }, [fetchData, data?.status])

  const isActive = !data || data.status === 'running' || data.status === 'pending'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Workflow Monitor</h1>
              <p className="text-slate-500 text-xs">Real-time agent execution trace</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isActive && (
              <div className="flex items-center gap-2 text-sky-400 text-sm">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span className="text-xs font-medium">Live</span>
              </div>
            )}
            <button
              onClick={onBack}
              className="flex items-center gap-2 bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 hover:text-white border border-slate-700/50 rounded-xl px-4 py-2 text-sm transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Workflow
            </button>
          </div>
        </div>

        {loading && !data ? (
          <div className="flex items-center justify-center py-32">
            <svg className="animate-spin w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : data ? (
          <div className="space-y-4">
            <StatusCard
              status={data.status}
              item={data.item}
              budget={data.budget}
              workflowId={workflowId}
            />

            {(data.failures?.length > 0 || data.recovery_actions?.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.failures?.length > 0 && (
                  <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-5">
                    <h3 className="text-red-400 font-semibold text-sm mb-3 flex items-center gap-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      Failures Detected
                    </h3>
                    <ul className="space-y-2">
                      {data.failures.map((f, i) => (
                        <li key={i} className="text-red-300/80 text-xs bg-red-500/10 rounded-lg px-3 py-2">
                          <span className="font-medium">{f.step}</span> — Attempt {f.attempt}: {f.error}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {data.recovery_actions?.length > 0 && (
                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-5">
                    <h3 className="text-amber-400 font-semibold text-sm mb-3 flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Recovery Actions
                    </h3>
                    <ul className="space-y-2">
                      {data.recovery_actions.map((r, i) => (
                        <li key={i} className="text-amber-300/80 text-xs bg-amber-500/10 rounded-lg px-3 py-2">{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden">
              <div className="flex border-b border-slate-700/50">
                <button
                  onClick={() => setActiveTab('timeline')}
                  className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === 'timeline' ? 'text-white bg-slate-800/40 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-300'}`}
                >
                  Agent Timeline
                </button>
                <button
                  onClick={() => setActiveTab('logs')}
                  className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === 'logs' ? 'text-white bg-slate-800/40 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-300'}`}
                >
                  Audit Logs {data.logs?.length > 0 && <span className="ml-1 bg-slate-700 text-slate-300 text-xs px-1.5 py-0.5 rounded-full">{data.logs.length}</span>}
                </button>
              </div>
              <div className="p-6">
                {activeTab === 'timeline' ? (
                  <WorkflowTimeline logs={data.logs} />
                ) : (
                  <LogsTable logs={data.logs} />
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
