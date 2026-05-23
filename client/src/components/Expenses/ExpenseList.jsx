import { HiCurrencyRupee } from 'react-icons/hi2';
import ExpenseCard from './ExpenseCard';
import { formatINR } from '../../utils/upiLink';

export default function ExpenseList({ expenses = [], onDelete }) {
  const total = expenses.reduce((s, e) => s + (e.amount || 0), 0);

  if (expenses.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
          <HiCurrencyRupee className="w-6 h-6 text-slate-400" />
        </div>
        <p className="text-sm text-slate-500">No expenses yet</p>
        <p className="text-xs text-slate-400 mt-1">
          Add your first expense to get started
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-slate-500">
          {expenses.length} expense{expenses.length !== 1 ? 's' : ''}
        </p>
        <p className="text-sm font-semibold text-slate-700">
          Total: {formatINR(total)}
        </p>
      </div>
      <div className="space-y-2">
        {expenses.map((expense, index) => (
          <ExpenseCard
            key={expense.id}
            expense={expense}
            onDelete={onDelete}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
