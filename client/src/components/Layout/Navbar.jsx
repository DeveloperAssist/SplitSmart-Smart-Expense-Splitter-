import { HiBars3, HiBell, HiMagnifyingGlass } from 'react-icons/hi2';
import { motion } from 'framer-motion';
import useStore from '../../store/useStore';
import useAuth from '../../hooks/useAuth';

export default function Navbar() {
  const { user } = useStore();
  const { logout } = useAuth();
  const toggleSidebar = useStore((s) => s.toggleSidebar);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  return (
    <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 md:px-6 shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-slate-100 transition-colors md:hidden"
        >
          <HiBars3 className="w-5 h-5 text-slate-600" />
        </button>

        <div className="hidden md:flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 w-64">
          <HiMagnifyingGlass className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search groups, expenses..."
            className="bg-transparent text-sm text-slate-600 placeholder-slate-400 outline-none w-full"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <HiBell className="w-5 h-5 text-slate-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-500 rounded-full" />
        </motion.button>

        <div className="h-8 w-px bg-slate-200" />

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-slate-700">{user?.name}</p>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>

          <div className="relative group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center cursor-pointer"
            >
              <span className="text-sm font-semibold text-white">{initials}</span>
            </motion.div>

            {/* Dropdown */}
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-2">
                <a
                  href="/settings"
                  className="block px-3 py-2 text-sm text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Settings
                </a>
                <button
                  onClick={logout}
                  className="w-full text-left px-3 py-2 text-sm text-danger-500 rounded-lg hover:bg-danger-50 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
