import {
    Box,
    Button,
    Card,
    CardContent,
    CardMedia,
    Chip,
    CircularProgress,
    Collapse,
    Container,
    Divider,
    Grid,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@mui/material';
import { collection, getDocs } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { Order } from '../services/firebaseService';

const OrderStatusChip = ({ status }: { status: Order['status'] }) => {
  // Default color
  let color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' = 'default';
  
  // Ensure status is one of the valid statuses
  const validStatus = 
    status === 'pending' || 
    status === 'processing' || 
    status === 'shipped' || 
    status === 'delivered' 
      ? status 
      : 'pending';
  
  switch (validStatus) {
    case 'pending':
      color = 'warning';
      break;
    case 'processing':
      color = 'info';
      break;
    case 'shipped':
      color = 'primary';
      break;
    case 'delivered':
      color = 'success';
      break;
  }
  
  return <Chip label={validStatus.toUpperCase()} color={color} size="small" />;
};

const OrderItem = ({ item }: { item: any }) => {
  if (!item) {
    return (
      <Grid item xs={12} md={4}>
        <Card sx={{ display: 'flex', height: '100%' }}>
          <CardContent sx={{ flex: '1 0 auto' }}>
            <Typography variant="subtitle1" component="div">
              Item data unavailable
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    );
  }

  return (
    <Grid item xs={12} md={4}>
      <Card sx={{ display: 'flex', height: '100%' }}>
        <CardMedia
          component="img"
          sx={{ width: 100, objectFit: 'cover' }}
          image={item.imageUrl || 'https://via.placeholder.com/100x150?text=No+Image'}
          alt={item.name || 'Product'}
        />
        <CardContent sx={{ flex: '1 0 auto' }}>
          <Typography variant="subtitle1" component="div">
            {item.name || 'Unknown Product'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Size: {item.size || 'N/A'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Qty: {item.quantity || 1}
          </Typography>
          <Typography variant="body1" color="primary" sx={{ fontWeight: 'bold', mt: 1 }}>
            ${item.price ? item.price.toFixed(2) : '0.00'}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );
};

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        
        // Directly query Firestore for all orders
        const ordersRef = collection(db, 'orders');
        const querySnapshot = await getDocs(ordersRef);
        
        if (querySnapshot.empty) {
          setOrders([]);
          setLoading(false);
          return;
        }
        
        // Map the documents to Order objects and filter out malformed orders
        const fetchedOrders = querySnapshot.docs
          .map(doc => ({
            id: doc.id,
            ...doc.data()
          } as Order))
          .filter(order => {
            // Filter out any orders that don't have the minimum required fields
            return (
              order &&
              order.id &&
              order.userId &&
              order.items && 
              Array.isArray(order.items) && 
              typeof order.total === 'number'
            );
          });
        
        // Sort by creation date (newest first)
        const sortedOrders = fetchedOrders.sort((a, b) => {
          // Handle Firestore timestamp objects safely
          let dateATime: number;
          let dateBTime: number;
          
          try {
            dateATime = a.createdAt instanceof Date 
              ? a.createdAt.getTime()
              : a.createdAt && typeof a.createdAt === 'object' && 'seconds' in a.createdAt
                ? new Date(a.createdAt.seconds * 1000).getTime()
                : new Date(a.createdAt).getTime();
                
            dateBTime = b.createdAt instanceof Date 
              ? b.createdAt.getTime()
              : b.createdAt && typeof b.createdAt === 'object' && 'seconds' in b.createdAt
                ? new Date(b.createdAt.seconds * 1000).getTime()
                : new Date(b.createdAt).getTime();
          } catch (error) {
            console.error('Error parsing dates:', error);
            return 0; // Keep original order if dates can't be parsed
          }
          
          return dateBTime - dateATime;
        });
        
        setOrders(sortedOrders);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Failed to load orders. Please try again later.');
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const toggleOrderDetails = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const formatDate = (dateInput: any) => {
    try {
      let date: Date;
      
      if (dateInput instanceof Date) {
        date = dateInput;
      } else if (dateInput && typeof dateInput === 'object' && 'seconds' in dateInput) {
        // Handle Firestore timestamp
        date = new Date(dateInput.seconds * 1000);
      } else if (dateInput) {
        // Try to parse as regular date string
        date = new Date(dateInput);
      } else {
        throw new Error('Invalid date input');
      }
      
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="error">{error}</Typography>
          <Button 
            variant="contained" 
            sx={{ mt: 2 }}
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        My Orders
      </Typography>
      
      {orders.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6">No orders found</Typography>
          <Typography variant="body1" sx={{ mt: 1 }}>
            You haven't placed any orders yet.
          </Typography>
          <Button 
            variant="contained" 
            href="/shop" 
            sx={{ mt: 2 }}
          >
            Shop Now
          </Button>
          <Button 
            variant="outlined" 
            href="/db-diagnostic" 
            sx={{ mt: 2, ml: 2 }}
          >
            Add Sample Data
          </Button>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell><Typography fontWeight="bold">Order ID</Typography></TableCell>
                <TableCell><Typography fontWeight="bold">Date</Typography></TableCell>
                <TableCell><Typography fontWeight="bold">Items</Typography></TableCell>
                <TableCell><Typography fontWeight="bold">Total</Typography></TableCell>
                <TableCell><Typography fontWeight="bold">Status</Typography></TableCell>
                <TableCell><Typography fontWeight="bold">Actions</Typography></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <React.Fragment key={order.id}>
                  <TableRow 
                    hover
                    sx={{ '&:hover': { backgroundColor: '#f9f9f9' } }}
                  >
                    <TableCell component="th" scope="row">
                      {order.id ? `${order.id.substring(0, 8)}...` : 'ID not available'}
                    </TableCell>
                    <TableCell>{formatDate(order.createdAt)}</TableCell>
                    <TableCell>{order.items && order.items.length > 0 ? `${order.items.length} item(s)` : '0 items'}</TableCell>
                    <TableCell>${order.total ? order.total.toFixed(2) : '0.00'}</TableCell>
                    <TableCell>
                      <OrderStatusChip status={order.status || 'pending'} />
                    </TableCell>
                    <TableCell>
                      <Button 
                        size="small" 
                        onClick={() => toggleOrderDetails(order.id!)}
                        variant={expandedOrder === order.id ? "contained" : "outlined"}
                        color="primary"
                        disabled={!order.id}
                      >
                        {expandedOrder === order.id ? "Hide Details" : "View Details"}
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={6} sx={{ py: 0 }}>
                      <Collapse in={expandedOrder === order.id} timeout="auto" unmountOnExit>
                        <Box sx={{ p: 3 }}>
                          <Typography variant="h6" gutterBottom component="div">
                            Order Details
                          </Typography>
                          
                          <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                              <Typography variant="subtitle1" gutterBottom>
                                Shipping Address
                              </Typography>
                              <Paper variant="outlined" sx={{ p: 2, backgroundColor: '#f9f9f9' }}>
                                {order.shippingAddress ? (
                                  <>
                                    <Typography variant="body1">{order.shippingAddress.name}</Typography>
                                    <Typography variant="body2">{order.shippingAddress.address}</Typography>
                                    <Typography variant="body2">
                                      {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                                    </Typography>
                                    <Typography variant="body2">{order.shippingAddress.country}</Typography>
                                  </>
                                ) : (
                                  <Typography variant="body2">No shipping address available</Typography>
                                )}
                              </Paper>
                            </Grid>
                            
                            <Grid item xs={12} md={6}>
                              <Typography variant="subtitle1" gutterBottom>
                                Order Summary
                              </Typography>
                              <Paper variant="outlined" sx={{ p: 2, backgroundColor: '#f9f9f9' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                  <Typography variant="body2">Items ({order.items && order.items.length > 0 ? order.items.reduce((acc, item) => acc + (item?.quantity || 1), 0) : 0}):</Typography>
                                  <Typography variant="body2">
                                    ${order.items && order.items.length > 0 ? order.items.reduce((acc, item) => acc + ((item?.price || 0) * (item?.quantity || 1)), 0).toFixed(2) : '0.00'}
                                  </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                  <Typography variant="body2">Shipping:</Typography>
                                  <Typography variant="body2">$0.00</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                  <Typography variant="body2">Tax:</Typography>
                                  <Typography variant="body2">$0.00</Typography>
                                </Box>
                                <Divider sx={{ my: 1 }} />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <Typography variant="subtitle1">Total:</Typography>
                                  <Typography variant="subtitle1" fontWeight="bold">${order.total ? order.total.toFixed(2) : '0.00'}</Typography>
                                </Box>
                              </Paper>
                              
                              {order.trackingNumber && (
                                <Box sx={{ mt: 2 }}>
                                  <Typography variant="subtitle1" gutterBottom>
                                    Tracking Information
                                  </Typography>
                                  <Paper variant="outlined" sx={{ p: 2, backgroundColor: '#f9f9f9' }}>
                                    <Typography variant="body2">
                                      Tracking Number: <strong>{order.trackingNumber}</strong>
                                    </Typography>
                                  </Paper>
                                </Box>
                              )}
                            </Grid>
                          </Grid>
                          
                          <Typography variant="subtitle1" gutterBottom sx={{ mt: 3 }}>
                            Items in your order
                          </Typography>
                          <Grid container spacing={2}>
                            {order.items && order.items.length > 0 ? order.items.map((item, index) => (
                              <OrderItem key={index} item={item} />
                            )) : (
                              <Grid item xs={12}>
                                <Typography variant="body2">No items in this order</Typography>
                              </Grid>
                            )}
                          </Grid>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  );
};

export default Orders; 