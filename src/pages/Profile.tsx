import { LocationOn as LocationIcon, Person as PersonIcon, ShoppingBag as ShoppingBagIcon } from '@mui/icons-material';
import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    Container,
    Divider,
    Grid,
    List,
    ListItem,
    ListItemText,
    Paper,
    Tab,
    Tabs,
    Typography,
} from '@mui/material';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { signOut } from '../services/authService';
import { getOrdersByUserId, Order } from '../services/firebaseService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

const Profile = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    
    // Load orders when switching to the orders tab
    if (newValue === 2 && currentUser && orders.length === 0) {
      loadOrders();
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const loadOrders = async () => {
    if (!currentUser) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const userOrders = await getOrdersByUserId(currentUser.uid);
      setOrders(userOrders);
    } catch (err) {
      console.error('Error loading orders:', err);
      setError('Failed to load your orders. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser || !userProfile) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom>
            Please sign in to view your profile
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={() => navigate('/login')}
            sx={{ mt: 2 }}
          >
            Sign In
          </Button>
        </Paper>
      </Container>
    );
  }

  // Format address as string if it exists
  const formatAddress = () => {
    if (!userProfile.address) return 'No address provided';
    
    const { street, city, state, zipCode, country } = userProfile.address;
    return `${street}, ${city}, ${state} ${zipCode}, ${country}`;
  };

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Paper elevation={3}>
        <Box sx={{ p: 3, display: 'flex', alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}>
          <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', mr: 3 }}>
            {userProfile.firstName?.charAt(0)}{userProfile.lastName?.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="h4">
              {userProfile.firstName} {userProfile.lastName}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {userProfile.email}
            </Typography>
          </Box>
          <Box sx={{ ml: 'auto' }}>
            <Button variant="outlined" color="primary" onClick={handleSignOut}>
              Sign Out
            </Button>
          </Box>
        </Box>

        <Box sx={{ width: '100%' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="profile tabs">
              <Tab icon={<PersonIcon />} label="Personal Info" />
              <Tab icon={<LocationIcon />} label="Addresses" />
              <Tab icon={<ShoppingBagIcon />} label="Orders" />
            </Tabs>
          </Box>

          {/* Personal Info Tab */}
          <TabPanel value={tabValue} index={0}>
            <List>
              <ListItem divider>
                <ListItemText 
                  primary="Email" 
                  secondary={userProfile.email} 
                />
              </ListItem>
              <ListItem divider>
                <ListItemText 
                  primary="Full Name" 
                  secondary={`${userProfile.firstName} ${userProfile.lastName}`} 
                />
              </ListItem>
              <ListItem divider>
                <ListItemText 
                  primary="Phone Number" 
                  secondary={userProfile.phone || 'Not provided'} 
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Member Since" 
                  secondary={new Date(
                    userProfile.createdAt instanceof Date 
                      ? userProfile.createdAt 
                      : userProfile.createdAt.seconds * 1000
                  ).toLocaleDateString()} 
                />
              </ListItem>
            </List>
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Button variant="contained" color="primary">
                Edit Profile
              </Button>
            </Box>
          </TabPanel>

          {/* Addresses Tab */}
          <TabPanel value={tabValue} index={1}>
            {userProfile.address ? (
              <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Default Address
                </Typography>
                <Typography variant="body1" paragraph>
                  {userProfile.firstName} {userProfile.lastName}
                </Typography>
                <Typography variant="body2">
                  {userProfile.address.street}
                </Typography>
                <Typography variant="body2">
                  {userProfile.address.city}, {userProfile.address.state} {userProfile.address.zipCode}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {userProfile.address.country}
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Button variant="outlined" size="small">
                  Edit Address
                </Button>
              </Paper>
            ) : (
              <Typography variant="body1" sx={{ py: 2 }}>
                No addresses saved yet.
              </Typography>
            )}
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Button variant="contained" color="primary">
                Add New Address
              </Button>
            </Box>
          </TabPanel>

          {/* Orders Tab */}
          <TabPanel value={tabValue} index={2}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
              </Box>
            ) : error ? (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            ) : orders.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <Typography variant="h6" gutterBottom>
                  No Orders Yet
                </Typography>
                <Typography variant="body1" sx={{ mb: 3 }}>
                  You haven't placed any orders yet.
                </Typography>
                <Button 
                  variant="contained" 
                  color="primary"
                  onClick={() => navigate('/shop')}
                >
                  Start Shopping
                </Button>
              </Box>
            ) : (
              <>
                <Typography variant="h6" gutterBottom>
                  Your Order History
                </Typography>
                <List>
                  {orders.map((order) => (
                    <Paper 
                      key={order.id} 
                      variant="outlined" 
                      sx={{ mb: 2, p: 2 }}
                    >
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={8}>
                          <Typography variant="subtitle1">
                            Order #{order.id?.substring(0, 8)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Date: {new Date(
                              order.createdAt instanceof Date 
                                ? order.createdAt 
                                : order.createdAt.seconds * 1000
                            ).toLocaleDateString()}
                          </Typography>
                          <Typography variant="body2">
                            Items: {order.items.length}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={4} sx={{ display: 'flex', flexDirection: 'column', alignItems: { xs: 'flex-start', sm: 'flex-end' } }}>
                          <Typography variant="subtitle1" color="primary">
                            ${order.total.toFixed(2)}
                          </Typography>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              textTransform: 'uppercase',
                              color: 
                                order.status === 'delivered' ? 'success.main' :
                                order.status === 'shipped' ? 'info.main' :
                                order.status === 'processing' ? 'warning.main' :
                                'text.secondary'
                            }}
                          >
                            {order.status}
                          </Typography>
                          <Button 
                            size="small" 
                            variant="outlined"
                            onClick={() => navigate(`/orders/${order.id}`)}
                            sx={{ mt: 1 }}
                          >
                            View Details
                          </Button>
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </List>
              </>
            )}
          </TabPanel>
        </Box>
      </Paper>
    </Container>
  );
};

export default Profile; 