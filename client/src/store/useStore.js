import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set, get) => ({
      // Auth state
      token: null,
      user: null,

      // Groups state
      groups: [],
      currentGroup: null,

      // Expenses state
      expenses: [],

      // Settlements state
      settlements: [],

      // UI state
      sidebarOpen: true,

      // Auth actions
      setAuth: (token, user) => set({ token, user }),
      logout: () =>
        set({
          token: null,
          user: null,
          groups: [],
          currentGroup: null,
          expenses: [],
          settlements: [],
        }),
      updateUser: (user) => set({ user }),

      // Groups actions
      setGroups: (groups) => set({ groups }),
      setCurrentGroup: (group) => set({ currentGroup: group }),
      addGroup: (group) =>
        set((state) => ({ groups: [group, ...state.groups] })),
      removeGroup: (id) =>
        set((state) => ({
          groups: state.groups.filter((g) => g.id !== id),
        })),

      // Expenses actions
      setExpenses: (expenses) => set({ expenses }),
      addExpense: (expense) =>
        set((state) => ({ expenses: [expense, ...state.expenses] })),
      removeExpense: (id) =>
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== id),
        })),

      // Settlements actions
      setSettlements: (settlements) => set({ settlements }),
      updateSettlement: (id, data) =>
        set((state) => ({
          settlements: state.settlements.map((s) =>
            s.id === id ? { ...s, ...data } : s
          ),
        })),

      // UI actions
      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: 'expense-splitter-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    }
  )
);

export default useStore;
