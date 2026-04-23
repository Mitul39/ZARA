import {
    CheckCircleOutlined,
    ErrorOutlined,
    PaymentOutlined,
    PendingOutlined,
    RefreshOutlined
} from '@mui/icons-material';
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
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
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    Payment,
    getAllPayments,
    getPaymentsByUserId,
    updatePaymentStatus
} from '../services/firebaseService';

const PaymentStatusChip = ({ status }: { status: Payment['status'] }) => {
  switch (status) {
    case 'completed':
      return <Chip icon={<CheckCircleOutlined />} label="Completed" color="success" size="small" />;
    case 'pending':
      return <Chip icon={<PendingOutlined />} label="Pending" color="warning" size="small" />;
    case 'failed':
      return <Chip icon={<ErrorOutlined />} label="Failed" color="error" size="small" />;
    case 'refunded':
      return <Chip icon={<RefreshOutlined />} label="Refunded" color="info" size="small" />;
    default:
      return <Chip label={status} size="small" />;
  }
};

const PaymentMethodChip = ({ method }: { method: Payment['method'] }) => {
  const getLabel = () => {
    switch (method) {
      case 'credit_card':
        return 'Credit Card';
      case 'paypal':
        return 'PayPal';
      case 'bank_transfer':
        return 'Bank Transfer';
      default:
        return method;
    }
  };
  
  return <Chip label={getLabel()} size="small" variant="outlined" />;
};

const formatDate = (timestamp: any) => {
  if (!timestamp) return 'N/A';
  
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

const Payments = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const loadPayments = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // For simplicity, we're checking if the user's email matches an admin email
        // In a real app, you'd have admin roles stored in the database
        const isUserAdmin = currentUser?.email === 'admin@example.com';
        setIsAdmin(isUserAdmin);
        
        let userPayments: Payment[];
        
        if (isUserAdmin) {
          // Admin can see all payments
          userPayments = await getAllPayments();
        } else if (currentUser?.uid) {
          // Regular users can see only their payments
          userPayments = await getPaymentsByUserId(currentUser.uid);
        } else {
          userPayments = [];
          setError('You need to be logged in to view payments');
          setTimeout(() => navigate('/login'), 2000);
        }
        
        setPayments(userPayments);
      } catch (err) {
        console.error('Error loading payments:', err);
        setError('Failed to load payment data');
      } finally {
        setLoading(false);
      }
    };
    
    loadPayments();
  }, [currentUser, navigate]);

  const handleUpdateStatus = async (paymentId: string, newStatus: Payment['status']) => {
    try {
      const success = await updatePaymentStatus(paymentId, newStatus);
      
      if (success) {
        // Update local state to reflect the change
        setPayments(prevPayments => 
          prevPayments.map(payment => 
            payment.id === paymentId 
              ? { ...payment, status: newStatus } 
              : payment
          )
        );
      }
    } catch (err) {
      console.error('Error updating payment status:', err);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper sx={{ p: 3, mb: 4, bgcolor: 'background.paper' }}>
        <Box display="flex" alignItems="center" mb={2}>
          <PaymentOutlined sx={{ mr: 1 }} fontSize="large" />
          <Typography variant="h4" component="h1">
            {isAdmin ? 'All Payments' : 'My Payments'}
          </Typography>
        </Box>
        
        <Divider sx={{ mb: 3 }} />

        {error && (
          <Box sx={{ mb: 3 }}>
            <Typography color="error">{error}</Typography>
          </Box>
        )}

        {payments.length === 0 ? (
          <Box sx={{ p: 3, bgcolor: 'background.default', borderRadius: 1 }}>
            <Typography align="center">No payment records found.</Typography>
          </Box>
        ) : (
          <>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} md={3}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Total Payments</Typography>
                    <Typography variant="h4">{payments.length}</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={3}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Total Amount</Typography>
                    <Typography variant="h4">
                      ${payments.reduce((sum, payment) => sum + payment.amount, 0).toFixed(2)}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={3}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Completed</Typography>
                    <Typography variant="h4">
                      {payments.filter(p => p.status === 'completed').length}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={3}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Pending</Typography>
                    <Typography variant="h4">
                      {payments.filter(p => p.status === 'pending').length}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <TableContainer component={Paper} sx={{ mb: 4 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Transaction ID</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Status</TableCell>
                    {isAdmin && <TableCell>User</TableCell>}
                    {isAdmin && <TableCell>Actions</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>{payment.transactionId}</TableCell>
                      <TableCell>{formatDate(payment.createdAt)}</TableCell>
                      <TableCell>${payment.amount.toFixed(2)}</TableCell>
                      <TableCell>
                        <PaymentMethodChip method={payment.method} />
                      </TableCell>
                      <TableCell>
                        <PaymentStatusChip status={payment.status} />
                      </TableCell>
                      {isAdmin && (
                        <TableCell>{payment.userId.substring(0, 8)}...</TableCell>
                      )}
                      {isAdmin && (
                        <TableCell>
                          {payment.status !== 'completed' && (
                            <Button 
                              size="small" 
                              variant="outlined" 
                              onClick={() => handleUpdateStatus(payment.id!, 'completed')}
                            >
                              Mark Completed
                            </Button>
                          )}
                          {payment.status !== 'refunded' && payment.status === 'completed' && (
                            <Button 
                              size="small" 
                              variant="outlined" 
                              color="error"
                              onClick={() => handleUpdateStatus(payment.id!, 'refunded')}
                            >
                              Refund
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Paper>
    </Container>
  );
};

export default Payments; 