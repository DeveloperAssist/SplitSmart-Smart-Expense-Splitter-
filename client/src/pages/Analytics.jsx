import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { HiChartBar } from 'react-icons/hi2';
import SpendingChart from '../components/Analytics/SpendingChart';
import CategoryBreakdown from '../components/Analytics/CategoryBreakdown';
import MonthlyTrends from '../components/Analytics/MonthlyTrends';
import Card from '../components/ui/Card';
import { analyticsAPI } from '../utils/api';
import { formatINR } from '../utils/upiLink';

export default function Analytics() {
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [memberData, setMemberData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalSpent: 0,
    avgMonthly: 0,
    topCategory: '',
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const [monthlyRes, categoryRes] = await Promise.all([
          analyticsAPI.monthly(),
          analyticsAPI.category(),
        ]);

        const monthly = monthlyRes.data || [];
        const categories = categoryRes.data || [];

        setMonthlyData(monthly.monthlySpending || []);
        setCategoryData(categories.categoryBreakdown || []);
        setMemberData(monthly.memberSpending || []);

        // Calculate summary
        const totalSpent = (monthly.monthlySpending || []).reduce(
          (s, m) => s + m.amount,
          0
        );
        const avgMonthly =
          monthly.monthlySpending?.length > 0
            ? totalSpent / monthly.monthlySpending.length
            : 0;
        const topCat =
          categories.categoryBreakdown?.length > 0
            ? categories.categoryBreakdown.sort((a, b) => b.value - a.value)[0]
                .category
            : 'N/A';

        setSummary({
          totalSpent,
          avgMonthly,
          topCategory: topCat,
        });
      } catch (err) {
        // Use empty data on error
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Analytics</h1>
        <p className="text-slate-500 mt-1">
          Visualize your spending patterns
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <p className="text-xs text-slate-500 mb-1">Total Spent</p>
          <p className="text-xl font-bold text-slate-800">
            {formatINR(summary.totalSpent)}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 mb-1">Avg. Monthly</p>
          <p className="text-xl font-bold text-slate-800">
            {formatINR(summary.avgMonthly)}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 mb-1">Top Category</p>
          <p className="text-xl font-bold text-slate-800 capitalize">
            {summary.topCategory}
          </p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <SpendingChart data={monthlyData} title="Monthly Spending Trend" />
        <CategoryBreakdown data={categoryData} />
      </div>

      <MonthlyTrends data={memberData} title="Member-wise Spending Comparison" />
    </motion.div>
  );
}
