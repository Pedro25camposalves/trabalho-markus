import { AlertTriangle, X } from 'lucide-react'
import { useState } from 'react'

interface Props { alertas: string[] }

export default function AlertBanner({ alertas }: Props) {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed || alertas.length === 0) return null

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="text-amber-500 mt-0.5 flex-shrink-0" size={20} />
        <div className="flex-1">
          <p className="font-semibold text-amber-800 text-sm mb-1">Alertas do Sistema</p>
          <ul className="space-y-1">
            {alertas.map((a, i) => (
              <li key={i} className="text-amber-700 text-sm">{a}</li>
            ))}
          </ul>
        </div>
        <button onClick={() => setDismissed(true)} className="text-amber-400 hover:text-amber-600">
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
