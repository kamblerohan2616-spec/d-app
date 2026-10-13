/**
 * Razorpay Standard Checkout Utility
 * Dynamically loads the official Razorpay v1 checkout script and handles the popup lifecycle.
 */

let scriptPromise = null;

export const loadRazorpayScript = () => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is not defined'));
  }

  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(true));
        existingScript.addEventListener('error', () => reject(new Error('Failed to load Razorpay SDK')));
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => reject(new Error('Failed to load Razorpay SDK. Please check your internet connection.'));
      document.body.appendChild(script);
    });
  }

  return scriptPromise;
};

/**
 * Opens Razorpay checkout modal with given options
 * @param {Object} options
 * @param {string} options.key - Razorpay Public Key ID (from backend order response)
 * @param {string} options.orderId - Razorpay Order ID (order_xxx)
 * @param {number} options.amount - Amount in currency subunits (e.g. paise)
 * @param {string} [options.currency='INR'] - 3-letter currency code
 * @param {string} [options.name='Let's Meet'] - Business or application name
 * @param {string} [options.description] - Product or event description
 * @param {string} [options.image] - Brand logo URL
 * @param {Object} [options.prefill] - Customer prefill info: { name, email, contact }
 * @param {Object} [options.notes] - Custom metadata
 * @param {Object} [options.theme] - Theme customization e.g. { color: '#be185d' }
 * @param {Function} options.onSuccess - Callback on payment success: ({ razorpay_order_id, razorpay_payment_id, razorpay_signature })
 * @param {Function} [options.onDismiss] - Callback when user closes checkout without paying
 * @param {Function} [options.onError] - Callback on payment error
 */
export const openRazorpayCheckout = async ({
  key,
  orderId,
  amount,
  currency = 'INR',
  name = 'Let's Meet',
  description = 'Intentional Relationships & Events',
  image = '/logo.png',
  prefill = {},
  notes = {},
  theme = { color: '#be185d' },
  onSuccess,
  onDismiss,
  onError,
}) => {
  if (!key) {
    const errorMsg = 'Razorpay Key ID is missing. Gateway may not be configured.';
    if (onError) onError(new Error(errorMsg));
    throw new Error(errorMsg);
  }

  if (!orderId) {
    const errorMsg = 'Razorpay Order ID is required for secure server-side checkout.';
    if (onError) onError(new Error(errorMsg));
    throw new Error(errorMsg);
  }

  await loadRazorpayScript();

  if (!window.Razorpay) {
    const errorMsg = 'Razorpay SDK is not available.';
    if (onError) onError(new Error(errorMsg));
    throw new Error(errorMsg);
  }

  const rzpOptions = {
    key,
    order_id: orderId,
    amount,
    currency,
    name,
    description,
    image,
    prefill: {
      name: prefill.name || '',
      email: prefill.email || '',
      contact: prefill.contact || '',
    },
    notes: notes || {},
    theme: theme || { color: '#be185d' },
    handler: function (response) {
      if (onSuccess) {
        onSuccess({
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_signature: response.razorpay_signature,
        });
      }
    },
    modal: {
      ondismiss: function () {
        if (onDismiss) {
          onDismiss();
        }
      },
    },
  };

  const razorpayInstance = new window.Razorpay(rzpOptions);

  razorpayInstance.on('payment.failed', function (response) {
    if (onError) {
      onError({
        code: response.error?.code,
        description: response.error?.description,
        source: response.error?.source,
        step: response.error?.step,
        reason: response.error?.reason,
        order_id: response.error?.metadata?.order_id,
        payment_id: response.error?.metadata?.payment_id,
      });
    }
  });

  razorpayInstance.open();
  return razorpayInstance;
};
