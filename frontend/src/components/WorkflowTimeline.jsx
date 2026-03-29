const AGENT_COLORS = {
  OrchestratorAgent: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
  DataAgent: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
  DecisionAgent: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  ExecutionAgent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  VerificationAgent: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
  MonitoringAgent: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
}

const AGENT_ICONS = {
  OrchestratorAgent: '🎯',
  DataAgent: '📊',
  DecisionAgent: '🧠',
  ExecutionAgent: '⚡',
  VerificationAgent: '✅',
  MonitoringAgent: '📡',
}

export default function WorkflowTimeline({ logs }) {
  if (!logs || logs.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-slate-500">
        <p className="text-sm">No agent activity yet...</p>
      </div>
    )
  }

  return (
    <div className="space-y-0">
      {logs.map((log, idx) => {
        const colorClass = AGENT_COLORS[log.agent] || 'text-slate-400 bg-slate-500/10 border-slate-500/20'
        const icon = AGENT_ICONS[log.agent] || '🤖'
        const isFailure = log.result === 'payment_failed' || log.result === 'escalated' || log.result === 'validation_failed'
        const isSuccess = log.result && (log.result.startsWith('payment_success') || log.result.startsWith('verified') || log.result === 'completed')

        return (
          <div key={log.id} className="flex gap-4 group">
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg flex-shrink-0 ${colorClass}`}>
                {icon}
              </div>
              {idx < logs.length - 1 && (
                <div className="w-px flex-1 bg-slate-700/50 my-1" />
              )}
            </div>
            <div className="pb-6 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${colorClass}`}>
                  {log.agent}
                </span>
                <span className="text-white text-sm font-medium">{log.action}</span>
                {isFailure && (
                  <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full">Failed</span>
                )}
                {isSuccess && (
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">Success</span>
                )}
              </div>
              <p className="text-slate-400 text-xs leading-relaxed mb-1.5">{log.reasoning}</p>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-mono px-2 py-0.5 rounded ${isFailure ? 'bg-red-500/10 text-red-400' : isSuccess ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                  {log.result}
                </span>
                <span className="text-slate-600 text-xs">{new Date(log.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
