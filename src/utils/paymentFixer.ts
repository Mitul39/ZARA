import {
    addDoc,
    collection,
    getDocs
} from 'firebase/firestore';
import { db } from '../firebase';
import {
    Order,
    Payment,
    getPaymentByOrderId
} from '../services/firebaseService';

/**
 * Utility to fix missing payments in the database
 * Checks for orders without payments and creates payment records for them
 */
export const fixMissingPayments = async (): Promise<string> => {
  try {
    // Get all orders
    const ordersRef = collection(db, 'orders');
    const ordersSnapshot = await getDocs(ordersRef);
    
    if (ordersSnapshot.empty) {
      return 'No orders found in the database.';
    }

    const orders = ordersSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Order[];
    
    console.log(`Found ${orders.length} orders. Checking for missing payments...`);
    
    let paymentsCreated = 0;
    
    // Check each order for a payment
    for (const order of orders) {
      if (!order.id) continue;
      
      // Check if payment exists for this order
      const payment = await getPaymentByOrderId(order.id);
      
      if (!payment) {
        // Create a payment for this order
        const paymentMethods = ['credit_card', 'paypal', 'bank_transfer'];
        const randomMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)] as Payment['method'];
        
        const paymentData: Omit<Payment, 'id'> = {
          orderId: order.id,
          userId: order.userId,
          amount: order.total,
          method: randomMethod,
          status: 'completed', // Default to completed
          transactionId: `tx_${Math.random().toString(36).substring(2, 15)}`,
          createdAt: order.createdAt,
        };
        
        // Add card details only for credit_card payments
        // Firestore doesn't allow undefined values, so we only add this field when needed
        if (randomMethod === 'credit_card') {
          paymentData.cardDetails = {
            last4: Math.floor(1000 + Math.random() * 9000).toString(),
            brand: ['Visa', 'Mastercard', 'Amex'][Math.floor(Math.random() * 3)],
            expiryMonth: Math.floor(Math.random() * 12) + 1,
            expiryYear: 2024 + Math.floor(Math.random() * 5)
          };
        }
        
        const paymentsRef = collection(db, 'payments');
        await addDoc(paymentsRef, paymentData);
        paymentsCreated++;
      }
    }
    
    if (paymentsCreated === 0) {
      return `All ${orders.length} orders already have associated payments.`;
    }
    
    return `Created ${paymentsCreated} missing payment records for ${orders.length} orders.`;
  } catch (error) {
    console.error('Error fixing payments:', error);
    return `Error fixing payments: ${error instanceof Error ? error.message : String(error)}`;
  }
};

export default fixMissingPayments; 