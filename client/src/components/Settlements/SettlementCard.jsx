import { motion } from 'framer-motion';
import { HiArrowRight, HiCheck } from 'react-icons/hi2';
import { formatINR } from '../../utils/upiLink';
import UPIPayButton from './UPIPayButton';
import Button from '../ui/Button';

export default function SettlementCard({
  settlement,
  onSettle,
  index = 0,
}) {
  const isSettled = settlement.isSettled;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`p-4 rounded-xl border transition-colors ${
        isSettled
          ? 'bg-success-50 border-success-200'
          : 'bg-white border-slate-100 hover:border-slate-200'
      }`}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {/* Payer */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-full bg-danger-50 flex items-center justify-center">
              <span className="text-xs font-semibold text-danger-600">
                {(settlement.fromName || 'U')[0].toUpperCase()}
              </span>
            </div>
            <span className="text-sm font-medium text-slate-700 truncate max-w-[80px]">
              {settlement.fromName}
            </span>
          </div>

          {/* Arrow */}
          <div className="flex items-center gap-1 shrink-0">
            <div className="w-8 h-px bg-slate-300" />
            <HiArrowRight className="w-4 h-4 text-slate-400" />
            <div className="w-8 h-px bg-slate-300" />
          </div>

          {/* Payee */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-full bg-success-50 flex items-center justify-center">
              <span className="text-xs font-semibold text-success-600">
                {(settlement.toName || 'U')[0].toUpperCase()}
              </span>
            </div>
            <span className="text-sm font-medium text-slate-700 truncate max-w-[80px]">
              {settlement.toName}
            </span>
          </div>
        </div>

        <div className="text-right shrink-0">
          <p className="text-base font-bold text-slate-800">
            {formatINR(settlement.amount)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        {isSettled ? (
          <div className="flex items-center gap-1.5 text-success-600">
            <HiCheck className="w-4 h-4" />
            <span className="text-xs font-medium">Settled</span>
          </div>
        ) : (
          <UPIPayButton
            payeeVPA={settlement.toUpiId}
            payeeName={settlement.toName}
            amount={settlement.amount}
            note={`Settlement from ${settlement.fromName}`}
          />
        )}

        {!isSettled && onSettle && (
          <Button
            variant="success"
            size="sm"
            icon={HiCheck}
            onClick={() => onSettle(settlement.id)}
          >
            Mark Settled
          </Button>
        )}
      </div>
    </motion.div>
  );
}
