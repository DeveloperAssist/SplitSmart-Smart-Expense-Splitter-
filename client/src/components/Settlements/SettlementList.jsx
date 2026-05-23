import { HiArrowsRightLeft, HiSparkles } from 'react-icons/hi2';
import SettlementCard from './SettlementCard';

export default function SettlementList({
  settlements = [],
  onSettle,
  savings,
}) {
  const pending = settlements.filter((s) => !s.isSettled);
  const settled = settlements.filter((s) => s.isSettled);

  if (settlements.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
          <HiArrowsRightLeft className="w-6 h-6 text-slate-400" />
        </div>
        <p className="text-sm text-slate-500">No settlements needed</p>
        <p className="text-xs text-slate-400 mt-1">
          Add expenses to see optimized settlements
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Optimization badge */}
      {savings && savings.saved > 0 && (
        <div className="flex items-center gap-2 p-3 bg-primary-50 rounded-xl mb-4">
          <HiSparkles className="w-5 h-5 text-primary-500" />
          <div>
            <p className="text-sm font-medium text-primary-700">
              Optimized! Saved {savings.saved} transaction
              {savings.saved > 1 ? 's' : ''}
            </p>
            <p className="text-xs text-primary-500">
              Reduced from {savings.original} to {savings.optimized} transactions
              using Min Cash Flow algorithm
            </p>
          </div>
        </div>
      )}

      {/* Pending settlements */}
      {pending.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-slate-600 mb-2">
            Pending ({pending.length})
          </h4>
          <div className="space-y-2">
            {pending.map((s, i) => (
              <SettlementCard
                key={s.id || `${s.from}-${s.to}`}
                settlement={s}
                onSettle={onSettle}
                index={i}
              />
            ))}
          </div>
        </div>
      )}

      {/* Settled */}
      {settled.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-slate-600 mb-2">
            Completed ({settled.length})
          </h4>
          <div className="space-y-2">
            {settled.map((s, i) => (
              <SettlementCard
                key={s.id || `${s.from}-${s.to}`}
                settlement={s}
                index={i}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
