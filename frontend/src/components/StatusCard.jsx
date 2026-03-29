export default function StatusCard({ status, item, budget, workflowId }) {
  const statusConfig = {
    pending:   { label: 'Pending',   color: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/30',   dot: 'bg-amber-400' },
    running:   { label: 'Running',   color: 'text-sky-400',     bg: 'bg-sky-500/10 border-sky-500/30',       dot: 'bg-sky-400 animate-pulse' },
    completed: { label: 'Completed', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30', dot: 'bg-emerald-400' },
    failed:    { label: 'Failed',    color: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/30',       dot: 'bg-red-400' },
    escalated: { label: 'Escalated', color: 'text-orange-400',  bg: 'bg-orange-500/10 border-orange-500/30', dot: 'bg-orange-400' },
  }

  const cfg = statusConfig[status] || statusConfig.pending

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-1">Procurement Request</p>
          <h2 className="text-2xl font-bold text-white">{item}</h2>
          <p className="text-slate-400 text-sm mt-1">Budget: <span className="text-white font-semibold">₹{Number(budget).toLocaleString()}</span></p>
          <p className="text-slate-600 text-xs mt-1 font-mono">{workflowId}</p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${cfg.bg}`}>
          <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
          <span className={`font-semibold text-sm ${cfg.color}`}>{cfg.label}</span>
        </div>
      </div>
    </div>
  )
}
