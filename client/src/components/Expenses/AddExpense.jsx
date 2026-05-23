import { useState, useMemo } from 'react';
import {
  HiCurrencyRupee,
  HiDocumentText,
  HiTag,
  HiCalendar,
} from 'react-icons/hi2';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import useGroups from '../../hooks/useGroups';
import useStore from '../../store/useStore';

const CATEGORIES = [
  { value: 'food', label: 'Food', emoji: '\uD83C\uDF54' },
  { value: 'travel', label: 'Travel', emoji: '\u2708\uFE0F' },
  { value: 'shopping', label: 'Shopping', emoji: '\uD83D\uDED2' },
  { value: 'entertainment', label: 'Entertainment', emoji: '\uD83C\uDFAC' },
  { value: 'rent', label: 'Rent', emoji: '\uD83C\uDFE0' },
  { value: 'utilities', label: 'Utilities', emoji: '\u26A1' },
  { value: 'medical', label: 'Medical', emoji: '\uD83C\uDFE5' },
  { value: 'other', label: 'Other', emoji: '\uD83D\uDCCB' },
];

const SPLIT_TYPES = [
  { value: 'equal', label: 'Equal Split' },
  { value: 'exact', label: 'Exact Amounts' },
  { value: 'percentage', label: 'Percentage' },
];

export default function AddExpense({ isOpen, onClose, groupId, members = [] }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [splitType, setSplitType] = useState('equal');
  const [paidBy, setPaidBy] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [customSplits, setCustomSplits] = useState({});
  const [loading, setLoading] = useState(false);
  const { createExpense, fetchExpenses, fetchSettlements } = useGroups();
  const user = useStore((s) => s.user);

  // Set default paidBy to current user
  const effectivePaidBy = paidBy || user?.id;

  const splits = useMemo(() => {
    const totalAmount = parseFloat(amount) || 0;
    if (totalAmount <= 0 || members.length === 0) return [];

    if (splitType === 'equal') {
      const perPerson = Math.round((totalAmount / members.length) * 100) / 100;
      return members.map((m) => ({
        userId: m.userId || m.id,
        amount: perPerson,
      }));
    }

    if (splitType === 'exact') {
      return members.map((m) => ({
        userId: m.userId || m.id,
        amount: parseFloat(customSplits[m.userId || m.id]) || 0,
      }));
    }

    if (splitType === 'percentage') {
      return members.map((m) => {
        const pct = parseFloat(customSplits[m.userId || m.id]) || 0;
        return {
          userId: m.userId || m.id,
          amount: Math.round((totalAmount * pct) / 100 * 100) / 100,
        };
      });
    }

    return [];
  }, [amount, members, splitType, customSplits]);

  const splitTotal = splits.reduce((s, x) => s + x.amount, 0);
  const isValid =
    description.trim() &&
    parseFloat(amount) > 0 &&
    effectivePaidBy &&
    Math.abs(splitTotal - parseFloat(amount)) < 1;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    const result = await createExpense(groupId, {
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      splitType,
      paidBy: effectivePaidBy,
      date,
      splits,
    });
    setLoading(false);

    if (result) {
      setDescription('');
      setAmount('');
      setCategory('food');
      setSplitType('equal');
      setCustomSplits({});
      onClose();
      fetchExpenses(groupId);
      fetchSettlements(groupId);
    }
  };

  const updateCustomSplit = (userId, value) => {
    setCustomSplits((prev) => ({ ...prev, [userId]: value }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Expense" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Description"
          icon={HiDocumentText}
          placeholder="e.g., Dinner at restaurant"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Amount (INR)"
            icon={HiCurrencyRupee}
            type="number"
            placeholder="0.00"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <Input
            label="Date"
            icon={HiCalendar}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Category
          </label>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategory(cat.value)}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-xs font-medium transition-all ${
                  category === cat.value
                    ? 'border-primary-400 bg-primary-50 text-primary-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <span className="text-base">{cat.emoji}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Paid By */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Paid By
          </label>
          <select
            value={effectivePaidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 focus:outline-none"
          >
            <option value="">Select who paid</option>
            {members.map((m) => (
              <option key={m.userId || m.id} value={m.userId || m.id}>
                {m.name || m.userName || `User ${m.userId || m.id}`}
              </option>
            ))}
          </select>
        </div>

        {/* Split Type */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Split Type
          </label>
          <div className="flex gap-2">
            {SPLIT_TYPES.map((st) => (
              <button
                key={st.value}
                type="button"
                onClick={() => setSplitType(st.value)}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                  splitType === st.value
                    ? 'border-primary-400 bg-primary-50 text-primary-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom splits for exact/percentage */}
        {splitType !== 'equal' && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              {splitType === 'exact' ? 'Enter exact amounts' : 'Enter percentages'}
            </label>
            {members.map((m) => (
              <div
                key={m.userId || m.id}
                className="flex items-center gap-3"
              >
                <span className="text-sm text-slate-600 w-32 truncate">
                  {m.name || m.userName}
                </span>
                <Input
                  type="number"
                  placeholder={splitType === 'exact' ? '0.00' : '0'}
                  min="0"
                  step={splitType === 'exact' ? '0.01' : '1'}
                  value={customSplits[m.userId || m.id] || ''}
                  onChange={(e) =>
                    updateCustomSplit(m.userId || m.id, e.target.value)
                  }
                />
                <span className="text-xs text-slate-400 w-8">
                  {splitType === 'percentage' ? '%' : 'INR'}
                </span>
              </div>
            ))}
            <div className="flex justify-between text-xs mt-1">
              <span className="text-slate-500">
                Total:{' '}
                {splitType === 'exact'
                  ? `INR ${splitTotal.toFixed(2)}`
                  : `${Object.values(customSplits).reduce(
                      (s, v) => s + (parseFloat(v) || 0),
                      0
                    )}%`}
              </span>
              {splitType === 'exact' &&
                Math.abs(splitTotal - parseFloat(amount || 0)) >= 1 && (
                  <span className="text-danger-500">
                    Must equal INR {parseFloat(amount || 0).toFixed(2)}
                  </span>
                )}
              {splitType === 'percentage' &&
                Object.values(customSplits).reduce(
                  (s, v) => s + (parseFloat(v) || 0),
                  0
                ) !== 100 && (
                  <span className="text-danger-500">Must equal 100%</span>
                )}
            </div>
          </div>
        )}

        {/* Split Preview for equal */}
        {splitType === 'equal' && parseFloat(amount) > 0 && members.length > 0 && (
          <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-xs font-medium text-slate-500 mb-1">
              Split Preview
            </p>
            <p className="text-sm text-slate-700">
              INR {(parseFloat(amount) / members.length).toFixed(2)} per person
              ({members.length} people)
            </p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            disabled={!isValid}
            className="flex-1"
          >
            Add Expense
          </Button>
        </div>
      </form>
    </Modal>
  );
}
