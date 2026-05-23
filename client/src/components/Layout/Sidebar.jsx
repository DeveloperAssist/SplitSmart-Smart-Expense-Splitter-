import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiHome,
  HiUserGroup,
  HiChartBar,
  HiCog6Tooth,
  HiXMark,
  HiCurrencyRupee,
} from 'react-icons/hi2';
import useStore from '../../store/useStore';

const navItems = [
  { to: '/', icon: HiHome, label: 'Dashboard' },
  { to: '/analytics', icon: HiChartBar, label: 'Analytics' },
  { to: '/settings', icon: HiCog6Tooth, label: 'Settings' },
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useStore();

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-sm shadow-primary-200">
          <HiCurrencyRupee className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800">SplitSmart</h1>
          <p className="text-xs text-slate-400">Expense Splitter</p>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="ml-auto p-1 rounded-lg hover:bg-slate-100 md:hidden"
        >
          <HiXMark className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={() => {
              if (window.innerWidth < 768) setSidebarOpen(false);
            }}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-primary-50 text-primary-700 shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom card */}
      <div className="p-4">
        <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <HiUserGroup className="w-5 h-5" />
            <span className="text-sm font-semibold">Pro Tip</span>
          </div>
          <p className="text-xs text-primary-100 leading-relaxed">
            Add UPI IDs in settings to enable one-tap payments for settlements!
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-100 flex-col shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 z-40 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-64 bg-white z-50 md:hidden shadow-xl"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
