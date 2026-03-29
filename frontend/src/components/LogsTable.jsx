export default function LogsTable({ logs }) {
  if (!logs || logs.length === 0) {
    return <p className="text-slate-500 text-sm text-center py-6">No logs yet.</p>
  }

  const isFailureResult = (result) =>
    result === 'payment_failed' || result === 'escalated' || result === 'validation_failed'

  const isSuccessResult = (result) =>
    result && (result.startsWith('payment_success') || result.startsWith('verified') || result === 'completed' || result === 'valid' || result === 'approved')

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-700/50">
            <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider py-3 pr-4">#</th>
            <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider py-3 pr-4">Agent</th>
            <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider py-3 pr-4">Action</th>
            <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider py-3 pr-4">Reasoning</th>
            <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider py-3 pr-4">Result</th>
            <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider py-3">Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700/30">
          {logs.map((log, idx) => {
            const fail = isFailureResult(log.result)
            const succ = isSuccessResult(log.result)
            return (
              <tr key={log.id} className={`${fail ? 'bg-red-500/5' : succ ? 'bg-emerald-500/5' : ''} hover:bg-slate-800/30 transition-colors`}>
                <td className="py-3 pr-4 text-slate-600 font-mono text-xs">{idx + 1}</td>
                <td className="py-3 pr-4">
                  <span className="text-xs text-slate-300 font-medium whitespace-nowrap">{log.agent}</span>
                </td>
                <td className="py-3 pr-4">
                  <span className="text-white text-xs whitespace-nowrap">{log.action}</span>
                </td>
                <td className="py-3 pr-4 max-w-xs">
                  <span className="text-slate-400 text-xs leading-relaxed">{log.reasoning}</span>
                </td>
                <td className="py-3 pr-4">
                  <span className={`text-xs font-mono px-2 py-0.5 rounded whitespace-nowrap ${fail ? 'bg-red-500/20 text-red-400' : succ ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-300'}`}>
                    {log.result}
                  </span>
                </td>
                <td className="py-3 text-slate-500 text-xs whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
