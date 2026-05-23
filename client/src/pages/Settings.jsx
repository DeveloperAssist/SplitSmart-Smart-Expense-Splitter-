import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  HiUser,
  HiEnvelope,
  HiDevicePhoneMobile,
  HiShieldCheck,
} from 'react-icons/hi2';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import useStore from '../store/useStore';
import useAuth from '../hooks/useAuth';
import { authAPI } from '../utils/api';
import toast from 'react-hot-toast';
import { isValidUPI } from '../utils/upiLink';

export default function Settings() {
  const { user, updateUser } = useStore();
  const { logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [upiId, setUpiId] = useState(user?.upiId || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (upiId && !isValidUPI(upiId)) {
      toast.error('Invalid UPI ID format. Use format: name@provider');
      return;
    }
    setSaving(true);
    try {
      const { data } = await authAPI.me(); // Use a proper update endpoint
      updateUser({ ...user, name, upiId });
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl"
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
        <p className="text-slate-500 mt-1">Manage your account</p>
      </div>

      {/* Profile Section */}
      <Card className="mb-6">
        <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <HiUser className="w-5 h-5 text-primary-500" />
          Profile Information
        </h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Input
            label="Full Name"
            icon={HiUser}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Email Address"
            icon={HiEnvelope}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled
          />
          <Input
            label="UPI ID"
            icon={HiDevicePhoneMobile}
            placeholder="yourname@upi"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
          />
          <p className="text-xs text-slate-400">
            Your UPI ID is used to receive payments. Format: username@provider
            (e.g., rahul@okicici, priya@ybl)
          </p>
          <Button type="submit" loading={saving}>
            Save Changes
          </Button>
        </form>
      </Card>

      {/* Security Section */}
      <Card className="mb-6">
        <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <HiShieldCheck className="w-5 h-5 text-primary-500" />
          Security
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            toast.success('Password change feature coming soon!');
          }}
          className="space-y-4"
        >
          <Input
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
          />
          <Input
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            minLength={6}
          />
          <Button type="submit" variant="secondary">
            Change Password
          </Button>
        </form>
      </Card>

      {/* Danger Zone */}
      <Card>
        <h2 className="text-base font-semibold text-danger-500 mb-2">
          Danger Zone
        </h2>
        <p className="text-sm text-slate-500 mb-4">
          Logging out will clear your local session data.
        </p>
        <Button variant="danger" onClick={logout}>
          Logout
        </Button>
      </Card>
    </motion.div>
  );
}
