import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where
} from 'firebase/firestore';
import { db } from '../firebase';

// Product Types
export interface Product {
  id?: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  category: string;
  sizes: string[];
}

// Cart Item Type
export interface CartItem {
  id?: string;
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  size: string;
  quantity: number;
}

// User Type
export interface User {
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  createdAt: Date | FirestoreTimestamp;
}

// Firestore Timestamp type
export interface FirestoreTimestamp {
  seconds: number;
  nanoseconds: number;
}

// Order Type
export interface Order {
  id?: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  createdAt: Date | FirestoreTimestamp;
  shippingAddress: {
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  trackingNumber?: string;
}

// Payment Type
export interface Payment {
  id?: string;
  orderId: string;
  userId: string;
  amount: number;
  method: 'credit_card' | 'paypal' | 'bank_transfer';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  transactionId: string;
  createdAt: Date | FirestoreTimestamp;
  cardDetails?: {
    last4: string;
    brand: string;
    expiryMonth: number;
    expiryYear: number;
  };
}

// Review Type
export interface Review {
  id?: string;
  userId: string;
  productId: string;
  rating: number; // 1-5
  title: string;
  comment: string;
  createdAt: Date | FirestoreTimestamp;
  isVerifiedPurchase: boolean;
}

// Products Service
export const getProducts = async (): Promise<Product[]> => {
  try {
    console.log('Fetching products from Firestore...');
    const productsRef = collection(db, 'products');
    const snapshot = await getDocs(productsRef);
    
    console.log(`Found ${snapshot.docs.length} products in Firestore`);
    const products = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Product));
    
    console.log('Products data:', products);
    return products;
  } catch (error) {
    console.error('Error getting products:', error);
    return [];
  }
};

export const getProductById = async (id: string): Promise<Product | null> => {
  try {
    const productRef = doc(db, 'products', id);
    const productDoc = await getDoc(productRef);
    
    if (productDoc.exists()) {
      return {
        id: productDoc.id,
        ...productDoc.data()
      } as Product;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting product:', error);
    return null;
  }
};

export const getProductsByCategory = async (category: string): Promise<Product[]> => {
  try {
    const productsRef = collection(db, 'products');
    const q = query(productsRef, where('category', '==', category));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Product));
  } catch (error) {
    console.error('Error getting products by category:', error);
    return [];
  }
};

// Cart Service
export const getCartItems = async (): Promise<CartItem[]> => {
  try {
    const cartRef = collection(db, 'cart');
    const snapshot = await getDocs(cartRef);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as CartItem));
  } catch (error) {
    console.error('Error getting cart items:', error);
    return [];
  }
};

export const addToCart = async (item: CartItem): Promise<string | null> => {
  try {
    const cartRef = collection(db, 'cart');
    const docRef = await addDoc(cartRef, item);
    return docRef.id;
  } catch (error) {
    console.error('Error adding to cart:', error);
    return null;
  }
};

export const updateCartItem = async (id: string, data: Partial<CartItem>): Promise<boolean> => {
  try {
    const itemRef = doc(db, 'cart', id);
    await updateDoc(itemRef, data as DocumentData);
    return true;
  } catch (error) {
    console.error('Error updating cart item:', error);
    return false;
  }
};

export const removeFromCart = async (id: string): Promise<boolean> => {
  try {
    const itemRef = doc(db, 'cart', id);
    await deleteDoc(itemRef);
    return true;
  } catch (error) {
    console.error('Error removing from cart:', error);
    return false;
  }
};

// Users Service
export const createUser = async (user: Omit<User, 'id'>): Promise<string | null> => {
  try {
    const usersRef = collection(db, 'users');
    const docRef = await addDoc(usersRef, user);
    return docRef.id;
  } catch (error) {
    console.error('Error creating user:', error);
    return null;
  }
};

export const getUserById = async (id: string): Promise<User | null> => {
  try {
    const userRef = doc(db, 'users', id);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      return {
        id: userDoc.id,
        ...userDoc.data()
      } as User;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
};

export const updateUser = async (id: string, data: Partial<User>): Promise<boolean> => {
  try {
    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, data as DocumentData);
    return true;
  } catch (error) {
    console.error('Error updating user:', error);
    return false;
  }
};

// Orders Service
export const createOrder = async (order: Omit<Order, 'id'>): Promise<string | null> => {
  try {
    const ordersRef = collection(db, 'orders');
    const docRef = await addDoc(ordersRef, order);
    return docRef.id;
  } catch (error) {
    console.error('Error creating order:', error);
    return null;
  }
};

export const getOrdersByUserId = async (userId: string): Promise<Order[]> => {
  try {
    const ordersRef = collection(db, 'orders');
    const q = query(ordersRef, where('userId', '==', userId));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Order));
  } catch (error) {
    console.error('Error getting orders by user ID:', error);
    return [];
  }
};

export const updateOrderStatus = async (id: string, status: Order['status']): Promise<boolean> => {
  try {
    const orderRef = doc(db, 'orders', id);
    await updateDoc(orderRef, { status });
    return true;
  } catch (error) {
    console.error('Error updating order status:', error);
    return false;
  }
};

// Payments Service
export const createPayment = async (payment: Omit<Payment, 'id'>): Promise<string | null> => {
  try {
    const paymentsRef = collection(db, 'payments');
    const docRef = await addDoc(paymentsRef, payment);
    return docRef.id;
  } catch (error) {
    console.error('Error creating payment:', error);
    return null;
  }
};

export const getPaymentByOrderId = async (orderId: string): Promise<Payment | null> => {
  try {
    const paymentsRef = collection(db, 'payments');
    const q = query(paymentsRef, where('orderId', '==', orderId));
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      } as Payment;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting payment by order ID:', error);
    return null;
  }
};

export const getAllPayments = async (): Promise<Payment[]> => {
  try {
    const paymentsRef = collection(db, 'payments');
    const snapshot = await getDocs(paymentsRef);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Payment[];
  } catch (error) {
    console.error('Error getting all payments:', error);
    return [];
  }
};

export const getPaymentsByUserId = async (userId: string): Promise<Payment[]> => {
  try {
    const paymentsRef = collection(db, 'payments');
    const q = query(paymentsRef, where('userId', '==', userId));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Payment[];
  } catch (error) {
    console.error('Error getting payments by user ID:', error);
    return [];
  }
};

export const updatePaymentStatus = async (id: string, status: Payment['status']): Promise<boolean> => {
  try {
    const paymentRef = doc(db, 'payments', id);
    await updateDoc(paymentRef, { status });
    return true;
  } catch (error) {
    console.error('Error updating payment status:', error);
    return false;
  }
};

// Reviews Service
export const createReview = async (review: Omit<Review, 'id'>): Promise<string | null> => {
  try {
    const reviewsRef = collection(db, 'reviews');
    const docRef = await addDoc(reviewsRef, review);
    return docRef.id;
  } catch (error) {
    console.error('Error creating review:', error);
    return null;
  }
};

export const getReviewsByProductId = async (productId: string): Promise<Review[]> => {
  try {
    const reviewsRef = collection(db, 'reviews');
    const q = query(reviewsRef, where('productId', '==', productId));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Review));
  } catch (error) {
    console.error('Error getting reviews by product ID:', error);
    return [];
  }
};

export const getReviewsByUserId = async (userId: string): Promise<Review[]> => {
  try {
    const reviewsRef = collection(db, 'reviews');
    const q = query(reviewsRef, where('userId', '==', userId));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Review));
  } catch (error) {
    console.error('Error getting reviews by user ID:', error);
    return [];
  }
};

// Initialize Firestore with sample data if needed
export const initializeFirestore = async (): Promise<void> => {
  try {
    // Check if products collection is empty
    const productsRef = collection(db, 'products');
    const productsSnapshot = await getDocs(productsRef);
    
    if (productsSnapshot.empty) {
      console.log('Initializing Firestore with sample data...');
      
      // Sample products
      const sampleProducts: Omit<Product, 'id'>[] = [
        // WOMEN Category - 3 products
        {
          name: 'Oversized Blazer',
          price: 89.90,
          description: 'Blazer with a lapel collar and long sleeves with shoulder pads. Front flap pockets. Double-breasted metal button fastening at the front.',
          imageUrl: 'https://image.hm.com/assets/hm/51/0a/510a14ab1cb37af2976c04df45f3da9a58c7608e.jpg?imwidth=657',
          category: 'WOMEN',
          sizes: ['XS', 'S', 'M', 'L', 'XL']
        },
        {
          name: 'Flowy Midi Dress',
          price: 69.90,
          description: 'Midi dress with V-neckline and long sleeves. Featuring a smocked waist and tiered design with ruffled details.',
          imageUrl: 'https://static.zara.net/photos///2023/I/0/1/p/4437/029/800/2/w/563/4437029800_1_1_1.jpg?ts=1695111387606',
          category: 'WOMEN',
          sizes: ['XS', 'S', 'M', 'L', 'XL']
        },
        {
          name: 'Faux Leather Jacket',
          price: 79.90,
          description: 'Cropped jacket with lapel collar and long sleeves. Featuring front welt pockets and metal zip fastening at the front.',
          imageUrl: 'https://static.zara.net/photos///2023/I/0/1/p/3046/236/800/2/w/563/3046236800_1_1_1.jpg?ts=1695111387606',
          category: 'WOMEN',
          sizes: ['XS', 'S', 'M', 'L', 'XL']
        },
        
        // MEN Category - 3 products
        {
          name: 'Structured Blazer',
          price: 129.90,
          description: 'Tailored blazer with peak lapel collar. Featuring front flap pockets, breast pocket, and interior pocket. Back vents and button fastening at front.',
          imageUrl: 'https://static.zara.net/photos///2023/I/0/2/p/7545/330/401/2/w/563/7545330401_1_1_1.jpg?ts=1689751940243',
          category: 'MEN',
          sizes: ['S', 'M', 'L', 'XL', 'XXL']
        },
        {
          name: 'Premium Cotton Shirt',
          price: 45.90,
          description: 'Relaxed fit shirt with collar and long sleeves with buttoned cuffs. Split hem at sides. Button-up front.',
          imageUrl: 'https://static.zara.net/photos///2023/I/0/2/p/4231/450/800/2/w/563/4231450800_2_1_1.jpg?ts=1689751940243',
          category: 'MEN',
          sizes: ['S', 'M', 'L', 'XL', 'XXL']
        },
        {
          name: 'Slim Fit Jeans',
          price: 49.90,
          description: 'Slim fit jeans with five pockets. Faded effect. Front zip and button closure.',
          imageUrl: 'https://static.zara.net/photos///2023/I/0/2/p/6688/455/406/2/w/563/6688455406_2_1_1.jpg?ts=1690272869195',
          category: 'MEN',
          sizes: ['29', '30', '31', '32', '33', '34', '36', '38']
        },
        
        // KIDS Category - 3 products
        {
          name: 'Kids Hooded Sweatshirt',
          price: 25.90,
          description: 'Hoodie with long sleeves. Front pouch pocket. Ribbed trims.',
          imageUrl: 'https://static.zara.net/photos///2023/I/0/3/p/0962/703/803/2/w/563/0962703803_2_1_1.jpg?ts=1691480416572',
          category: 'KIDS',
          sizes: ['3-4', '5-6', '7-8', '9-10', '11-12', '13-14']
        },
        {
          name: 'Kids Denim Jacket',
          price: 29.90,
          description: 'Collared denim jacket with long sleeves. Front button closure. Front flap pockets.',
          imageUrl: 'https://static.zara.net/photos///2023/I/0/3/p/1538/716/406/2/w/563/1538716406_2_1_1.jpg?ts=1692286354595',
          category: 'KIDS',
          sizes: ['3-4', '5-6', '7-8', '9-10', '11-12', '13-14']
        },
        {
          name: 'Kids Printed T-shirt',
          price: 15.90,
          description: 'Cotton t-shirt with round neck and short sleeves. Fun graphic print on front.',
          imageUrl: 'https://static.zara.net/photos///2023/I/0/3/p/1165/602/250/2/w/563/1165602250_1_1_1.jpg?ts=1691480416572',
          category: 'KIDS',
          sizes: ['3-4', '5-6', '7-8', '9-10', '11-12', '13-14']
        }
      ];
      
      // Add sample products to Firestore
      for (const product of sampleProducts) {
        await addDoc(productsRef, product);
      }
      
      console.log('Sample data initialized successfully.');
    }
  } catch (error) {
    console.error('Error initializing Firestore:', error);
  }
};

// Initialize sample users, orders, payments, and reviews
export const initializeSampleData = async (): Promise<string> => {
  try {
    // Check if collections already have data
    const usersSnapshot = await getDocs(collection(db, 'users'));
    const ordersSnapshot = await getDocs(collection(db, 'orders'));
    const paymentsSnapshot = await getDocs(collection(db, 'payments'));
    const reviewsSnapshot = await getDocs(collection(db, 'reviews'));
    
    if (!usersSnapshot.empty && !ordersSnapshot.empty && !paymentsSnapshot.empty && !reviewsSnapshot.empty) {
      return 'Sample data already exists in the database.';
    }

    // Get products to reference in orders and reviews
    const products = await getProducts();
    if (products.length === 0) {
      return 'No products found. Please add products first.';
    }

    // Sample users
    const sampleUsers: Omit<User, 'id' | 'createdAt'>[] = [
      {
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phone: '555-123-4567',
        address: {
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        }
      },
      {
        email: 'jane.smith@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        phone: '555-987-6543',
        address: {
          street: '456 Park Ave',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90001',
          country: 'USA'
        }
      },
      {
        email: 'michael.johnson@example.com',
        firstName: 'Michael',
        lastName: 'Johnson',
        phone: '555-456-7890',
        address: {
          street: '789 Oak St',
          city: 'Chicago',
          state: 'IL',
          zipCode: '60007',
          country: 'USA'
        }
      }
    ];

    // Add users
    const userIds: string[] = [];
    for (const user of sampleUsers) {
      const userData = {
        ...user,
        createdAt: new Date() // Explicitly use Date object
      };
      const userId = await createUser(userData);
      if (userId) userIds.push(userId);
    }

    if (userIds.length === 0) {
      return 'Failed to create sample users.';
    }

    // Sample orders
    for (let i = 0; i < userIds.length; i++) {
      const userId = userIds[i];
      
      // Create 1-2 orders per user
      for (let j = 0; j < Math.floor(Math.random() * 2) + 1; j++) {
        // Select random products for the order
        const orderProducts = [];
        const numProducts = Math.floor(Math.random() * 3) + 1; // 1-3 products per order
        
        for (let k = 0; k < numProducts; k++) {
          const randomProduct = products[Math.floor(Math.random() * products.length)];
          const randomSize = randomProduct.sizes[Math.floor(Math.random() * randomProduct.sizes.length)];
          const quantity = Math.floor(Math.random() * 2) + 1; // 1-2 quantity
          
          orderProducts.push({
            productId: randomProduct.id!,
            name: randomProduct.name,
            price: randomProduct.price,
            imageUrl: randomProduct.imageUrl,
            size: randomSize,
            quantity: quantity
          });
        }
        
        // Calculate total
        const total = orderProducts.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Create order
        const user = sampleUsers[i];
        const orderDate = new Date();
        const orderData: Omit<Order, 'id'> = {
          userId,
          items: orderProducts,
          total,
          status: ['pending', 'processing', 'shipped', 'delivered'][Math.floor(Math.random() * 4)] as Order['status'],
          shippingAddress: {
            name: `${user.firstName} ${user.lastName}`,
            address: user.address!.street,
            city: user.address!.city,
            state: user.address!.state,
            zipCode: user.address!.zipCode,
            country: user.address!.country
          },
          trackingNumber: Math.random().toString(36).substring(2, 10).toUpperCase(),
          createdAt: orderDate
        };
        
        const orderId = await createOrder(orderData);
        
        if (orderId) {
          // Create payment for the order
          const paymentMethods = ['credit_card', 'paypal', 'bank_transfer'];
          const paymentStatuses = ['pending', 'completed', 'failed', 'refunded'];
          const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)] as Payment['method'];
          
          const paymentData: Omit<Payment, 'id'> = {
            orderId,
            userId,
            amount: total,
            method: paymentMethod,
            status: paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)] as Payment['status'],
            transactionId: Math.random().toString(36).substring(2, 15),
            createdAt: new Date(orderDate.getTime() + 1000) // Just after the order
          };
          
          // Only add card details for credit card payments
          if (paymentMethod === 'credit_card') {
            paymentData.cardDetails = {
              last4: Math.floor(1000 + Math.random() * 9000).toString(),
              brand: ['Visa', 'Mastercard', 'Amex'][Math.floor(Math.random() * 3)],
              expiryMonth: Math.floor(Math.random() * 12) + 1,
              expiryYear: 2024 + Math.floor(Math.random() * 5)
            };
          }
          
          await createPayment(paymentData);
          
          // Create reviews for the products in the order
          for (const item of orderProducts) {
            if (Math.random() > 0.3) { // 70% chance to leave a review
              const reviewData: Omit<Review, 'id'> = {
                userId,
                productId: item.productId,
                rating: Math.floor(Math.random() * 5) + 1, // 1-5 stars
                title: ['Great product!', 'Love it!', 'Decent quality', 'Could be better', 'Excellent purchase'][Math.floor(Math.random() * 5)],
                comment: [
                  'This product exceeded my expectations. The quality is excellent and it looks exactly like the pictures.',
                  'I really like this item, the material feels great and the fit is perfect.',
                  'Good product for the price, but I expected a bit more in terms of quality.',
                  'The product is okay, but the sizing runs a bit small.',
                  'Absolutely love this purchase! Will definitely buy more from this brand.'
                ][Math.floor(Math.random() * 5)],
                isVerifiedPurchase: true,
                createdAt: new Date(orderDate.getTime() + 24 * 60 * 60 * 1000) // 1 day after the order
              };
              
              await createReview(reviewData);
            }
          }
        }
      }
    }
    
    return 'Successfully added sample users, orders, payments, and reviews to the database.';
  } catch (error) {
    console.error('Error initializing sample data:', error);
    return `Error initializing sample data: ${error instanceof Error ? error.message : String(error)}`;
  }
};

export default {
  getProducts,
  getProductById,
  getProductsByCategory,
  getCartItems,
  addToCart,
  updateCartItem,
  removeFromCart,
  createOrder,
  getOrdersByUserId,
  updateOrderStatus,
  createUser,
  getUserById,
  updateUser,
  createPayment,
  getPaymentByOrderId,
  getAllPayments,
  getPaymentsByUserId,
  updatePaymentStatus,
  createReview,
  getReviewsByProductId,
  getReviewsByUserId,
  initializeFirestore,
  initializeSampleData
}; 