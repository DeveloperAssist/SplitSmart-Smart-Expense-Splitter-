import { useState } from 'react';
import { motion } from 'framer-motion';
import { HiDevicePhoneMobile, HiClipboard, HiCheck } from 'react-icons/hi2';
import { generateUPILink, isUPISupported, formatINR } from '../../utils/upiLink';
import Button from '../ui/Button';

export default function UPIPayButton({ payeeVPA, payeeName, amount, note }) {
  const [copied, setCopied] = useState(false);

  if (!payeeVPA) {
    return (
      <div className="text-xs text-slate-400 italic">
        No UPI ID available
      </div>
    );
  }

  const upiLink = generateUPILink({
    payeeVPA,
    payeeName,
    amount,
    transactionNote: note || `Expense settlement - ${payeeName}`,
  });

  const handlePay = () => {
    if (isUPISupported()) {
      window.location.href = upiLink;
    } else {
      // On desktop, copy the UPI link
      handleCopy();
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(upiLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = upiLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handlePay}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white text-xs font-medium rounded-lg shadow-sm hover:shadow-md transition-shadow"
      >
        <HiDevicePhoneMobile className="w-3.5 h-3.5" />
        Pay {formatINR(amount)}
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleCopy}
        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
        title="Copy UPI link"
      >
        {copied ? (
          <HiCheck className="w-3.5 h-3.5 text-success-500" />
        ) : (
          <HiClipboard className="w-3.5 h-3.5 text-slate-400" />
        )}
      </motion.button>
    </div>
  );
}
