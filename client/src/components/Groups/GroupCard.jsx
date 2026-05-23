import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiUserGroup, HiCurrencyRupee, HiArrowRight } from 'react-icons/hi2';
import Card from '../ui/Card';
import { formatINR } from '../../utils/upiLink';

const groupColors = [
  'from-primary-400 to-primary-600',
  'from-emerald-400 to-emerald-600',
  'from-amber-400 to-amber-600',
  'from-rose-400 to-rose-600',
  'from-violet-400 to-violet-600',
  'from-cyan-400 to-cyan-600',
];

export default function GroupCard({ group, index = 0 }) {
  const navigate = useNavigate();
  const colorClass = groupColors[index % groupColors.length];
  const memberCount = group.memberCount || group.members?.length || 0;
  const totalExpenses = group.totalExpenses || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card
        hover
        onClick={() => navigate(`/groups/${group.id}`)}
        className="group"
      >
        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center shrink-0 shadow-sm`}
          >
            <HiUserGroup className="w-6 h-6 text-white" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-800 truncate">
              {group.name}
            </h3>
            {group.description && (
              <p className="text-sm text-slate-500 mt-0.5 truncate">
                {group.description}
              </p>
            )}

            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <HiUserGroup className="w-3.5 h-3.5" />
                <span>{memberCount} members</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <HiCurrencyRupee className="w-3.5 h-3.5" />
                <span>{formatINR(totalExpenses)}</span>
              </div>
            </div>
          </div>

          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <HiArrowRight className="w-5 h-5 text-slate-400" />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
