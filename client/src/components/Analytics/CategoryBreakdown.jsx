import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import Card from '../ui/Card';
import { formatINR } from '../../utils/upiLink';

const COLORS = [
  '#6366f1', // primary
  '#f59e0b', // amber
  '#22c55e', // green
  '#ef4444', // red
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#64748b', // slate
];

const categoryLabels = {
  food: 'Food',
  travel: 'Travel',
  shopping: 'Shopping',
  entertainment: 'Entertainment',
  rent: 'Rent',
  utilities: 'Utilities',
  medical: 'Medical',
  other: 'Other',
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-3">
        <p className="text-xs font-medium text-slate-500">{data.name}</p>
        <p className="text-sm font-bold text-slate-800">{formatINR(data.value)}</p>
        <p className="text-xs text-slate-400">{data.percentage}%</p>
      </div>
    );
  }
  return null;
};

export default function CategoryBreakdown({ data = [] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const chartData = data.map((d) => ({
    ...d,
    name: categoryLabels[d.category] || d.category,
    percentage: total > 0 ? ((d.value / total) * 100).toFixed(1) : 0,
  }));

  if (data.length === 0) {
    return (
      <Card>
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Category Breakdown
        </h3>
        <div className="h-48 flex items-center justify-center text-sm text-slate-400">
          No data available
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">
        Category Breakdown
      </h3>
      <div className="flex flex-col md:flex-row items-center gap-4">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  strokeWidth={0}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Legend */}
        <div className="space-y-2 w-full md:w-auto">
          {chartData.map((item, index) => (
            <div key={item.name} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <span className="text-xs text-slate-600 flex-1">{item.name}</span>
              <span className="text-xs font-medium text-slate-800">
                {item.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
