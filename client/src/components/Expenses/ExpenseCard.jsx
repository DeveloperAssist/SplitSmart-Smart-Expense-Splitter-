import { motion } from 'framer-motion';
import { HiTrash } from 'react-icons/hi2';
import { formatINR } from '../../utils/upiLink';
import { format } from 'date-fns';

const categoryConfig = {
  food: { emoji: '\uD83C\uDF54', bg: 'bg-orange-50', text: 'text-orange-600' },
  travel: { emoji: '\u2708\uFE0F', bg: 'bg-blue-50', text: 'text-blue-600' },
  shopping: { emoji: '\uD83D\uDED2', bg: 'bg-pink-50', text: 'text-pink-600' },
  entertainment: { emoji: '\uD83C\uDFAC', bg: 'bg-purple-50', text: 'text-purple-600' },
  rent: { emoji: '\uD83C\uDFE0', bg: 'bg-green-50', text: 'text-green-600' },
  utilities: { emoji: '\u26A1', bg: 'bg-yellow-50', text: 'text-yellow-600' },
  medical: { emoji: '\uD83C\uDFE5', bg: 'bg-red-50', text: 'text-red-600' },
  other: { emoji: '\uD83D\uDCCB', bg: 'bg-slate-50', text: 'text-slate-600' },
};

export default function ExpenseCard({ expense, onDelete, index = 0 }) {
  const cat = categoryConfig[expense.category] || categoryConfig.other;
  const dateStr = expense.date
    ? format(new Date(expense.date), 'dd MMM yyyy')
    : '';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
      className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-100 hover:shadow-sm transition-shadow group"
    >
      <div
        className={`w-10 h-10 rounded-xl ${cat.bg} flex items-center justify-center shrink-0`}
      >
        <span className="text-lg">{cat.emoji}</span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate">
          {expense.description}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className={`text-xs font-medium ${cat.text}`}>
            {expense.category}
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-xs text-slate-400">
            Paid by {expense.paidByName || 'Unknown'}
          </span>
          {dateStr && (
            <>
              <span className="text-slate-300">|</span>
              <span className="text-xs text-slate-400">{dateStr}</span>
            </>
          )}
        </div>
      </div>

      <div className="text-right shrink-0">
        <p className="text-sm font-semibold text-slate-800">
          {formatINR(expense.amount)}
        </p>
        <p className="text-xs text-slate-400 capitalize">{expense.splitType} split</p>
      </div>

      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(expense.id);
          }}
          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-danger-50 text-slate-400 hover:text-danger-500 transition-all"
        >
          <HiTrash className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}
