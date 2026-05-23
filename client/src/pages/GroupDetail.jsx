import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiPlus,
  HiArrowLeft,
  HiUserPlus,
  HiTrash,
  HiUserGroup,
  HiCurrencyRupee,
  HiArrowsRightLeft,
} from 'react-icons/hi2';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import ExpenseList from '../components/Expenses/ExpenseList';
import AddExpense from '../components/Expenses/AddExpense';
import SettlementList from '../components/Settlements/SettlementList';
import useGroups from '../hooks/useGroups';
import useStore from '../store/useStore';
import { formatINR } from '../utils/upiLink';
import {
  calculateSettlements,
  transactionSavings,
} from '../utils/minCashFlow';

export default function GroupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    currentGroup,
    fetchGroup,
    expenses,
    fetchExpenses,
    createExpense,
    deleteExpense,
    fetchSettlements,
    settlements,
    settleUp,
    deleteGroup,
    addMember,
    loading,
  } = useGroups();
  const user = useStore((s) => s.user);

  const [activeTab, setActiveTab] = useState('expenses');
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  useEffect(() => {
    fetchGroup(id);
    fetchExpenses(id);
    fetchSettlements(id);
  }, [id, fetchGroup, fetchExpenses, fetchSettlements]);

  const handleDeleteExpense = async (expenseId) => {
    if (window.confirm('Delete this expense?')) {
      await deleteExpense(id, expenseId);
      fetchSettlements(id);
    }
  };

  const handleSettle = async (settlementId) => {
    const result = await settleUp(settlementId);
    if (result) {
      fetchSettlements(id);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberEmail.trim()) return;
    setAddingMember(true);
    const result = await addMember(id, { email: memberEmail.trim() });
    setAddingMember(false);
    if (result) {
      setMemberEmail('');
      setShowAddMember(false);
      fetchGroup(id);
    }
  };

  const handleDeleteGroup = async () => {
    if (window.confirm('Are you sure you want to delete this group?')) {
      const result = await deleteGroup(id);
      if (result) navigate('/');
    }
  };

  // Calculate client-side settlements for display
  const members = currentGroup?.members || [];
  const clientSettlements = calculateSettlements(expenses, members);
  const savings = transactionSavings(expenses, clientSettlements);

  // Use server settlements if available, else client-side
  const displaySettlements =
    settlements.length > 0 ? settlements : clientSettlements;

  const totalExpenses = expenses.reduce((s, e) => s + (e.amount || 0), 0);

  const tabs = [
    { id: 'expenses', label: 'Expenses', icon: HiCurrencyRupee },
    { id: 'settlements', label: 'Settle Up', icon: HiArrowsRightLeft },
    { id: 'members', label: 'Members', icon: HiUserGroup },
  ];

  if (loading && !currentGroup) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <HiArrowLeft className="w-5 h-5 text-slate-500" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              {currentGroup?.name || 'Group'}
            </h1>
            {currentGroup?.description && (
              <p className="text-sm text-slate-500">
                {currentGroup.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={HiTrash}
            onClick={handleDeleteGroup}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card>
          <p className="text-xs text-slate-500 mb-1">Total Expenses</p>
          <p className="text-lg font-bold text-slate-800">
            {formatINR(totalExpenses)}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 mb-1">Members</p>
          <p className="text-lg font-bold text-slate-800">{members.length}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 mb-1">Settlements</p>
          <p className="text-lg font-bold text-slate-800">
            {displaySettlements.filter((s) => !s.isSettled).length} pending
          </p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'expenses' && (
        <div>
          <div className="flex justify-end mb-4">
            <Button icon={HiPlus} onClick={() => setShowAddExpense(true)}>
              Add Expense
            </Button>
          </div>
          <ExpenseList expenses={expenses} onDelete={handleDeleteExpense} />
        </div>
      )}

      {activeTab === 'settlements' && (
        <SettlementList
          settlements={displaySettlements}
          onSettle={handleSettle}
          savings={savings}
        />
      )}

      {activeTab === 'members' && (
        <div>
          <div className="flex justify-end mb-4">
            <Button icon={HiUserPlus} onClick={() => setShowAddMember(true)}>
              Add Member
            </Button>
          </div>
          <div className="space-y-2">
            {members.map((member, index) => (
              <motion.div
                key={member.userId || member.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                  <span className="text-sm font-semibold text-white">
                    {(member.name || member.userName || 'U')[0].toUpperCase()}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">
                    {member.name || member.userName}
                    {(member.userId || member.id) === user?.id && (
                      <span className="ml-2 text-xs text-primary-500">(You)</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400">
                    {member.email || member.upiId || ''}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      <AddExpense
        isOpen={showAddExpense}
        onClose={() => setShowAddExpense(false)}
        groupId={id}
        members={members}
      />

      {/* Add Member Modal */}
      <Modal
        isOpen={showAddMember}
        onClose={() => setShowAddMember(false)}
        title="Add Member"
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <Input
            label="Member's Email"
            type="email"
            placeholder="friend@example.com"
            value={memberEmail}
            onChange={(e) => setMemberEmail(e.target.value)}
            required
          />
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowAddMember(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" loading={addingMember} className="flex-1">
              Add Member
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
