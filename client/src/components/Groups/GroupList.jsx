import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { HiPlus, HiUserGroup } from 'react-icons/hi2';
import GroupCard from './GroupCard';
import CreateGroup from './CreateGroup';
import Button from '../ui/Button';
import useGroups from '../../hooks/useGroups';

export default function GroupList() {
  const { groups, fetchGroups, loading } = useGroups();
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Your Groups</h2>
          <p className="text-sm text-slate-500">
            {groups.length} group{groups.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button icon={HiPlus} onClick={() => setShowCreate(true)}>
          New Group
        </Button>
      </div>

      {loading && groups.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse"
            >
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <HiUserGroup className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-base font-medium text-slate-600 mb-1">
            No Groups Yet
          </h3>
          <p className="text-sm text-slate-400 mb-4">
            Create your first group to start splitting expenses
          </p>
          <Button icon={HiPlus} onClick={() => setShowCreate(true)}>
            Create Group
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((group, index) => (
            <GroupCard key={group.id} group={group} index={index} />
          ))}
        </div>
      )}

      <CreateGroup isOpen={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  );
}
