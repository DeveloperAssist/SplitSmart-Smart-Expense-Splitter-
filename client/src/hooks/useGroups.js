import { useState, useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';
import { groupsAPI, expensesAPI, settlementsAPI } from '../utils/api';
import useStore from '../store/useStore';

export function useGroups() {
  const [loading, setLoading] = useState(false);
  const {
    groups,
    setGroups,
    addGroup,
    removeGroup,
    currentGroup,
    setCurrentGroup,
    expenses,
    setExpenses,
    addExpense,
    removeExpense,
    settlements,
    setSettlements,
  } = useStore();

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await groupsAPI.getAll();
      setGroups(data);
    } catch (err) {
      toast.error('Failed to fetch groups');
    } finally {
      setLoading(false);
    }
  }, [setGroups]);

  const fetchGroup = useCallback(
    async (id) => {
      setLoading(true);
      try {
        const { data } = await groupsAPI.getById(id);
        setCurrentGroup(data);
        return data;
      } catch (err) {
        toast.error('Failed to fetch group details');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [setCurrentGroup]
  );

  const createGroup = useCallback(
    async (groupData) => {
      try {
        const { data } = await groupsAPI.create(groupData);
        addGroup(data);
        toast.success('Group created!');
        return data;
      } catch (err) {
        toast.error(err.response?.data?.error || 'Failed to create group');
        return null;
      }
    },
    [addGroup]
  );

  const deleteGroup = useCallback(
    async (id) => {
      try {
        await groupsAPI.delete(id);
        removeGroup(id);
        toast.success('Group deleted');
        return true;
      } catch (err) {
        toast.error('Failed to delete group');
        return false;
      }
    },
    [removeGroup]
  );

  const addMember = useCallback(
    async (groupId, memberData) => {
      try {
        const { data } = await groupsAPI.addMember(groupId, memberData);
        toast.success('Member added!');
        return data;
      } catch (err) {
        toast.error(err.response?.data?.error || 'Failed to add member');
        return null;
      }
    },
    []
  );

  const fetchExpenses = useCallback(
    async (groupId) => {
      try {
        const { data } = await expensesAPI.getByGroup(groupId);
        setExpenses(data);
        return data;
      } catch (err) {
        toast.error('Failed to fetch expenses');
        return [];
      }
    },
    [setExpenses]
  );

  const createExpense = useCallback(
    async (groupId, expenseData) => {
      try {
        const { data } = await expensesAPI.create(groupId, expenseData);
        addExpense(data);
        toast.success('Expense added!');
        return data;
      } catch (err) {
        toast.error(err.response?.data?.error || 'Failed to add expense');
        return null;
      }
    },
    [addExpense]
  );

  const deleteExpense = useCallback(
    async (groupId, expenseId) => {
      try {
        await expensesAPI.delete(groupId, expenseId);
        removeExpense(expenseId);
        toast.success('Expense deleted');
        return true;
      } catch (err) {
        toast.error('Failed to delete expense');
        return false;
      }
    },
    [removeExpense]
  );

  const fetchSettlements = useCallback(
    async (groupId) => {
      try {
        const { data } = await settlementsAPI.getByGroup(groupId);
        setSettlements(data);
        return data;
      } catch (err) {
        toast.error('Failed to calculate settlements');
        return [];
      }
    },
    [setSettlements]
  );

  const settleUp = useCallback(async (settlementId) => {
    try {
      await settlementsAPI.settle(settlementId);
      toast.success('Marked as settled!');
      return true;
    } catch (err) {
      toast.error('Failed to settle');
      return false;
    }
  }, []);

  return {
    groups,
    currentGroup,
    expenses,
    settlements,
    loading,
    fetchGroups,
    fetchGroup,
    createGroup,
    deleteGroup,
    addMember,
    fetchExpenses,
    createExpense,
    deleteExpense,
    fetchSettlements,
    settleUp,
  };
}

export default useGroups;
