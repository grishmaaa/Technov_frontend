import { api } from './api';

declare global {
    interface Window {
        Razorpay: any;
    }
}

interface PaymentOptions {
    amount: number;
    currency: string;
    orderId: string;
    keyId: string;
    name?: string;
    description?: string;
    onSuccess: (response: any) => void;
    onFailure: (error: any) => void;
}

export const initiatePayment = async (plan: string) => {
    try {
        // Create order from backend
        const response = await api.post('/api/payments/create-order', { plan });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to create payment order');
    }
};

export const openRazorpayCheckout = (options: PaymentOptions) => {
    const {
        amount,
        currency,
        orderId,
        keyId,
        name = 'TechNovAI',
        description = 'Upgrade to Elite Plan',
        onSuccess,
        onFailure,
    } = options;

    // Get user data from localStorage
    const userData = JSON.parse(localStorage.getItem('user') || '{}');

    const razorpayOptions = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: name,
        description: description,
        order_id: orderId,
        prefill: {
            email: userData.email || '',
        },
        theme: {
            color: '#9b87f5', // Primary color from your theme
        },
        handler: async function (response: any) {
            try {
                // Verify payment on backend
                const verifyResponse = await api.post('/api/payments/verify', {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                });

                // Update user data in localStorage
                if (verifyResponse.data.user) {
                    localStorage.setItem('user', JSON.stringify(verifyResponse.data.user));
                }

                onSuccess(verifyResponse.data);
            } catch (error) {
                onFailure(error);
            }
        },
        modal: {
            ondismiss: function () {
                onFailure(new Error('Payment cancelled by user'));
            },
        },
    };

    const rzp = new window.Razorpay(razorpayOptions);
    rzp.open();
};
