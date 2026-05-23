import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  HiCurrencyRupee,
  HiUserGroup,
  HiArrowsRightLeft,
  HiArrowTrendingDown,
} from 'react-icons/hi2';
import GroupList from '../components/Groups/GroupList';
import Card from '../components/ui/Card';
import useStore from '../store/useStore';
import useGroups from '../hooks/useGroups';
import { formatINR } from '../utils/upiLink';
import { analyticsAPI } from '../utils/api';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 },
};

export default function Dashboard() {
  const { user } = useStore();
  const { groups } = useGroups();
  const [overview, setOverview] = useState({
    totalExpenses: 0,
    totalGroups: 0,
    totalSettlements: 0,
    savings: 0,
  });

  useEffect(() => {
    analyticsAPI
      .overview()
      .then(({ data }) => setOverview(data))
      .catch(() => {});
  }, []);

  const stats = [
    {
      label: 'Total Expenses',
      value: formatINR(overview.totalExpenses),
      icon: HiCurrencyRupee,
      color: 'from-primary-400 to-primary-600',
      bgColor: 'bg-primary-50',
      textColor: 'text-primary-600',
    },
    {
      label: 'Active Groups',
      value: overview.totalGroups || groups.length,
      icon: HiUserGroup,
      color: 'from-emerald-400 to-emerald-600',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-600',
    },
    {
      label: 'Settlements',
      value: overview.totalSettlements,
      icon: HiArrowsRightLeft,
      color: 'from-amber-400 to-amber-600',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
    {
      label: 'Transactions Saved',
      value: overview.savings,
      icon: HiArrowTrendingDown,
      color: 'from-violet-400 to-violet-600',
      bgColor: 'bg-violet-50',
      textColor: 'text-violet-600',
    },
  ];

  return (
    <motion.div {...fadeIn}>
      {/* Welcome */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          Welcome back, {user?.name?.split(' ')[0]}!
        </h1>
        <p className="text-slate-500 mt-1">
          Here&apos;s your expense overview
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1">
                    {stat.label}
                  </p>
                  <p className="text-xl font-bold text-slate-800">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl ${stat.bgColor} flex items-center justify-center`}
                >
                  <stat.icon className={`w-5 h-5 ${stat.textColor}`} />
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Groups */}
      <GroupList />
    </motion.div>
  );
}
