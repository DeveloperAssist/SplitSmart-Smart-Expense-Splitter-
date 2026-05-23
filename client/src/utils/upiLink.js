/**
 * UPI Deep Link Generator
 *
 * Generates UPI payment links that can open Google Pay, PhonePe, Paytm,
 * and other UPI-enabled apps on mobile devices.
 *
 * UPI URI Specification:
 * upi://pay?pa=<VPA>&pn=<Name>&am=<Amount>&tn=<Note>&cu=INR
 *
 * Parameters:
 * - pa: Payee VPA (Virtual Payment Address) e.g., "user@upi"
 * - pn: Payee Name (URL encoded)
 * - am: Amount in INR (decimal, max 2 places)
 * - tn: Transaction Note (URL encoded)
 * - cu: Currency code (always INR)
 * - mc: Merchant code (optional)
 * - tr: Transaction reference ID (optional)
 */

/**
 * Generate a standard UPI payment link
 * @param {Object} params
 * @param {string} params.payeeVPA - UPI ID of the payee (e.g., "rahul@upi")
 * @param {string} params.payeeName - Display name of the payee
 * @param {number} params.amount - Amount in INR
 * @param {string} params.transactionNote - Note/description for the payment
 * @param {string} [params.transactionRef] - Optional transaction reference
 * @returns {string} UPI deep link URL
 */
export function generateUPILink({
  payeeVPA,
  payeeName,
  amount,
  transactionNote,
  transactionRef,
}) {
  if (!payeeVPA || !amount) {
    throw new Error('Payee VPA and amount are required');
  }

  const params = new URLSearchParams();
  params.set('pa', payeeVPA);
  params.set('pn', payeeName || 'User');
  params.set('am', parseFloat(amount).toFixed(2));
  params.set('tn', transactionNote || 'Expense Settlement');
  params.set('cu', 'INR');

  if (transactionRef) {
    params.set('tr', transactionRef);
  }

  return `upi://pay?${params.toString()}`;
}

/**
 * Generate an intent URL for specific UPI apps
 * @param {string} app - "gpay" | "phonepe" | "paytm"
 * @param {Object} params - Same as generateUPILink params
 * @returns {string} App-specific deep link
 */
export function generateAppLink(app, params) {
  const upiLink = generateUPILink(params);

  const appSchemes = {
    gpay: `tez://upi/${upiLink.replace('upi://', '')}`,
    phonepe: `phonepe://pay?${upiLink.split('?')[1]}`,
    paytm: `paytmmp://pay?${upiLink.split('?')[1]}`,
  };

  return appSchemes[app] || upiLink;
}

/**
 * Generate a web intent URL (works as fallback on desktop)
 * @param {Object} params - Same as generateUPILink params
 * @returns {string} Web intent URL
 */
export function generateWebIntent(params) {
  const upiLink = generateUPILink(params);
  return `intent://${upiLink.replace('upi://', '')}#Intent;scheme=upi;package=com.google.android.apps.nbu.paisa.user;end`;
}

/**
 * Check if the current device likely supports UPI deep links
 * @returns {boolean}
 */
export function isUPISupported() {
  const userAgent = navigator.userAgent.toLowerCase();
  return /android|iphone|ipad|ipod/.test(userAgent);
}

/**
 * Format amount in Indian Rupees
 * @param {number} amount
 * @returns {string} Formatted amount like "1,234.56"
 */
export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Validate a UPI VPA format
 * @param {string} vpa
 * @returns {boolean}
 */
export function isValidUPI(vpa) {
  if (!vpa) return false;
  // UPI VPA format: username@provider
  const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
  return upiRegex.test(vpa);
}
