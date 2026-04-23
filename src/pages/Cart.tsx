import { Add as AddIcon, Delete as DeleteIcon, Remove as RemoveIcon } from '@mui/icons-material';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CardMedia,
    Container,
    Divider,
    Grid,
    IconButton,
    Snackbar,
    styled,
    Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { CartItem, Order, Payment } from '../services/firebaseService';
import { createOrder, createPayment, getCartItems, removeFromCart, updateCartItem } from '../services/firebaseService';

const CartItemCard = styled(Card)({
  display: 'flex',
  marginBottom: '1rem',
  boxShadow: 'none',
  border: '1px solid #e0e0e0',
});

const Cart = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();

  useEffect(() => {
    const fetchCartItems = async () => {
      try {
        const items = await getCartItems();
        setCartItems(items);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching cart items:', error);
        setLoading(false);
        showSnackbar('Failed to load cart items', 'error');
      }
    };

    fetchCartItems();
  }, []);

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const handleUpdateQuantity = async (itemId: string, change: number) => {
    try {
      const item = cartItems.find(item => item.id === itemId);
      if (item) {
        const newQuantity = Math.max(1, item.quantity + change);
        
        const success = await updateCartItem(itemId, { quantity: newQuantity });
        
        if (success) {
          // Update the local state
          setCartItems(prevItems =>
            prevItems.map(item =>
              item.id === itemId
                ? { ...item, quantity: newQuantity }
                : item
            )
          );
        } else {
          showSnackbar('Failed to update quantity', 'error');
        }
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      showSnackbar('Failed to update quantity', 'error');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      const success = await removeFromCart(itemId);
      
      if (success) {
        // Update the local state
        setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));
        showSnackbar('Item removed from cart', 'success');
      } else {
        showSnackbar('Failed to remove item', 'error');
      }
    } catch (error) {
      console.error('Error removing item:', error);
      showSnackbar('Failed to remove item', 'error');
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const handleCheckout = async () => {
    try {
      if (!currentUser) {
        // Redirect to login if not authenticated
        showSnackbar('Please log in to complete your purchase', 'error');
        setTimeout(() => {
          navigate('/login');
        }, 1500);
        return;
      }

      // Use real user data if available
      const userId = currentUser.uid;
      
      // Use user's saved address or fallback to mock data
      const shippingAddress = userProfile?.address ? {
        name: `${userProfile.firstName} ${userProfile.lastName}`,
        address: userProfile.address.street,
        city: userProfile.address.city,
        state: userProfile.address.state,
        zipCode: userProfile.address.zipCode,
        country: userProfile.address.country
      } : {
        name: "John Doe",
        address: "123 Main Street",
        city: "New York",
        state: "NY",
        zipCode: "10001",
        country: "USA"
      };

      // Create an order in Firestore
      const order: Omit<Order, 'id'> = {
        userId,
        items: cartItems,
        total: calculateTotal(),
        status: 'pending',
        shippingAddress,
        createdAt: new Date()
      };

      const orderId = await createOrder(order);
      
      if (orderId) {
        // Create payment record for the order
        const paymentData: Omit<Payment, 'id'> = {
          orderId,
          userId,
          amount: calculateTotal(),
          method: 'credit_card', // Default payment method
          status: 'pending',
          transactionId: `tx_${Math.floor(Math.random() * 10000000)}`,
          createdAt: new Date()
        };
        
        // Only add card details for credit card payments
        paymentData.cardDetails = {
          last4: '4242', // Last 4 digits of credit card
          brand: 'Visa',
          expiryMonth: 12,
          expiryYear: 2025
        };
        
        // Create the payment record
        await createPayment(paymentData);
        
        // Clear the cart
        for (const item of cartItems) {
          if (item.id) {
            await removeFromCart(item.id);
          }
        }
        
        showSnackbar('Order placed successfully!', 'success');
        setCartItems([]);
        
        // Navigate to a success page or home
        setTimeout(() => {
          navigate('/orders');
        }, 1500);
      } else {
        showSnackbar('Failed to process order', 'error');
      }
    } catch (error) {
      console.error('Error processing checkout:', error);
      showSnackbar('Failed to process order', 'error');
    }
  };

  if (loading) {
    return (
      <Container>
        <Typography>Loading cart...</Typography>
      </Container>
    );
  }

  if (cartItems.length === 0) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Your cart is empty
        </Typography>
        <Button variant="contained" color="primary" href="/shop">
          Continue Shopping
        </Button>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Shopping Cart
      </Typography>
      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          {cartItems.map((item) => (
            <CartItemCard key={item.id}>
              <CardMedia
                sx={{
                  width: 150,
                  height: 200,
                  objectFit: 'cover'
                }}
                image={item.imageUrl}
                title={item.name}
              />
              <CardContent sx={{ flex: 1 }}>
                <Typography variant="h6" gutterBottom>
                  {item.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Size: {item.size}
                </Typography>
                <Typography variant="h6" color="primary">
                  ${item.price}
                </Typography>
                <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                  <IconButton
                    size="small"
                    onClick={() => handleUpdateQuantity(item.id!, -1)}
                  >
                    <RemoveIcon />
                  </IconButton>
                  <Typography sx={{ mx: 2 }}>{item.quantity}</Typography>
                  <IconButton
                    size="small"
                    onClick={() => handleUpdateQuantity(item.id!, 1)}
                  >
                    <AddIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    sx={{ ml: 2 }}
                    onClick={() => handleRemoveItem(item.id!)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </CartItemCard>
          ))}
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 2, boxShadow: 'none', border: '1px solid #e0e0e0' }}>
            <Typography variant="h6" gutterBottom>
              Order Summary
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography>Subtotal</Typography>
              <Typography>${calculateTotal().toFixed(2)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography>Shipping</Typography>
              <Typography>Free</Typography>
            </Box>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h6">Total</Typography>
              <Typography variant="h6">${calculateTotal().toFixed(2)}</Typography>
            </Box>
            <Button
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </Button>
          </Card>
        </Grid>
      </Grid>
      
      <Snackbar open={snackbarOpen} autoHideDuration={3000} onClose={handleSnackbarClose}>
        <Alert 
          onClose={handleSnackbarClose} 
          severity={snackbarSeverity} 
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Cart; 