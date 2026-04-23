import { Alert, Box, Button, Container, Divider, List, ListItem, ListItemText, Paper, Typography } from '@mui/material';
import { collection, getDocs } from 'firebase/firestore';
import React, { useState } from 'react';
import { db } from '../firebase';
import { Payment, Product, getAllPayments, getProducts, initializeFirestore, initializeSampleData } from '../services/firebaseService';
import { clearAndRepopulateProducts } from '../utils/databaseChecker';
import fixMissingPayments from '../utils/paymentFixer';

const DbDiagnostic = () => {
  const [message, setMessage] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [dbStatus, setDbStatus] = useState<'idle' | 'checking' | 'success' | 'error'>('idle');
  const [fetchStatus, setFetchStatus] = useState<'idle' | 'fetching' | 'success' | 'error'>('idle');
  const [sampleDataStatus, setSampleDataStatus] = useState<'idle' | 'initializing' | 'success' | 'error'>('idle');
  const [paymentFixStatus, setPaymentFixStatus] = useState<'idle' | 'fixing' | 'success' | 'error'>('idle');
  const [paymentFetchStatus, setPaymentFetchStatus] = useState<'idle' | 'fetching' | 'success' | 'error'>('idle');
  const [clearProductsStatus, setClearProductsStatus] = useState<'idle' | 'clearing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Check and fix database
  const checkAndFixDatabase = async () => {
    setDbStatus('checking');
    setMessage('Checking database...');
    setErrorMessage('');

    try {
      // Check if the products collection exists and has data
      const productsRef = collection(db, 'products');
      const snapshot = await getDocs(productsRef);
      
      if (snapshot.empty) {
        setMessage('No products found in the database. Initializing with sample data...');
        await initializeFirestore();
        setMessage('Sample products added to database successfully!');
        setDbStatus('success');
      } else {
        setMessage(`Database check successful! Found ${snapshot.docs.length} products.`);
        setDbStatus('success');
      }
    } catch (error) {
      console.error('Error checking database:', error);
      setMessage('Error checking database.');
      setErrorMessage(error instanceof Error ? error.message : String(error));
      setDbStatus('error');
    }
  };

  // Test product fetch
  const testProductFetch = async () => {
    setFetchStatus('fetching');
    setProducts([]);
    setErrorMessage('');

    try {
      const fetchedProducts = await getProducts();
      console.log('Fetched products:', fetchedProducts);
      setProducts(fetchedProducts);
      setFetchStatus('success');
    } catch (error) {
      console.error('Error fetching products:', error);
      setErrorMessage(error instanceof Error ? error.message : String(error));
      setFetchStatus('error');
    }
  };

  // Initialize sample data
  const initializeSample = async () => {
    setSampleDataStatus('initializing');
    setErrorMessage('');

    try {
      const result = await initializeSampleData();
      setMessage(result);
      setSampleDataStatus('success');
    } catch (error) {
      console.error('Error initializing sample data:', error);
      setErrorMessage(error instanceof Error ? error.message : String(error));
      setSampleDataStatus('error');
    }
  };

  // Fix missing payments
  const handleFixPayments = async () => {
    setPaymentFixStatus('fixing');
    setErrorMessage('');

    try {
      const result = await fixMissingPayments();
      setMessage(result);
      setPaymentFixStatus('success');
    } catch (error) {
      console.error('Error fixing payments:', error);
      setErrorMessage(error instanceof Error ? error.message : String(error));
      setPaymentFixStatus('error');
    }
  };

  // Test payment fetch
  const testPaymentFetch = async () => {
    setPaymentFetchStatus('fetching');
    setPayments([]);
    setErrorMessage('');

    try {
      const fetchedPayments = await getAllPayments();
      console.log('Fetched payments:', fetchedPayments);
      setPayments(fetchedPayments);
      setMessage(`Successfully found ${fetchedPayments.length} payments in the database.`);
      setPaymentFetchStatus('success');
    } catch (error) {
      console.error('Error fetching payments:', error);
      setErrorMessage(error instanceof Error ? error.message : String(error));
      setPaymentFetchStatus('error');
    }
  };

  // Clear and repopulate products
  const handleClearAndRepopulate = async () => {
    setClearProductsStatus('clearing');
    setMessage('Clearing products and repopulating...');
    setErrorMessage('');

    try {
      const result = await clearAndRepopulateProducts();
      setMessage(result);
      setClearProductsStatus('success');
      // Refresh the products list
      await testProductFetch();
    } catch (error) {
      console.error('Error clearing and repopulating products:', error);
      setErrorMessage(error instanceof Error ? error.message : String(error));
      setClearProductsStatus('error');
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Firebase Database Diagnostic
        </Typography>
        <Typography variant="body1" paragraph>
          This page helps diagnose issues with the Firebase Firestore database for the ZARA application.
        </Typography>
        <Divider sx={{ my: 2 }} />

        {/* Product Database Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom>
            Product Database
          </Typography>
          <Button 
            variant="contained" 
            color="primary"
            onClick={checkAndFixDatabase}
            disabled={dbStatus === 'checking'}
            sx={{ mr: 2, mb: 2 }}
          >
            {dbStatus === 'checking' ? 'Checking...' : 'Check and Fix Database'}
          </Button>
          
          <Button 
            variant="outlined"
            onClick={testProductFetch}
            disabled={fetchStatus === 'fetching'}
            sx={{ mr: 2, mb: 2 }}
          >
            {fetchStatus === 'fetching' ? 'Fetching...' : 'Test Product Fetch'}
          </Button>

          <Button 
            variant="contained" 
            color="secondary"
            onClick={handleClearAndRepopulate}
            disabled={clearProductsStatus === 'clearing'}
            sx={{ mb: 2 }}
          >
            {clearProductsStatus === 'clearing' ? 'Clearing...' : 'Reset Products (3 per category)'}
          </Button>

          {message && (
            <Alert severity={dbStatus === 'error' ? 'error' : 'info'} sx={{ mb: 2 }}>
              {message}
            </Alert>
          )}

          {errorMessage && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage}
            </Alert>
          )}

          {products.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                Products in Database ({products.length})
              </Typography>
              <List sx={{ bgcolor: 'background.paper', border: '1px solid #e0e0e0', borderRadius: 1 }}>
                {products.map((product) => (
                  <React.Fragment key={product.id}>
                    <ListItem>
                      <ListItemText
                        primary={`${product.name} - $${product.price}`}
                        secondary={`Category: ${product.category} | ID: ${product.id}`}
                      />
                    </ListItem>
                    <Divider component="li" />
                  </React.Fragment>
                ))}
              </List>
            </Box>
          )}
        </Box>

        {/* Sample Data Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom>
            Sample Data (Users, Orders, Payments, Reviews)
          </Typography>
          <Typography variant="body2" paragraph>
            This will create sample users, orders, payments, and reviews in your database to help with testing.
          </Typography>
          <Button 
            variant="contained" 
            color="secondary"
            onClick={initializeSample}
            disabled={sampleDataStatus === 'initializing'}
            sx={{ mb: 2 }}
          >
            {sampleDataStatus === 'initializing' ? 'Adding Sample Data...' : 'Add Sample Data'}
          </Button>

          {sampleDataStatus === 'success' && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {message}
            </Alert>
          )}

          {sampleDataStatus === 'error' && (
            <Alert severity="error" sx={{ mb: 2 }}>
              Error initializing sample data: {errorMessage}
            </Alert>
          )}
        </Box>

        {/* Payment Fix Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom>
            Fix Payment Data
          </Typography>
          <Typography variant="body2" paragraph>
            If you don't see payment data for existing orders, this will create missing payment records.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Button 
              variant="contained" 
              color="warning"
              onClick={handleFixPayments}
              disabled={paymentFixStatus === 'fixing'}
            >
              {paymentFixStatus === 'fixing' ? 'Fixing Payments...' : 'Fix Missing Payments'}
            </Button>
            
            <Button 
              variant="outlined"
              onClick={testPaymentFetch}
              disabled={paymentFetchStatus === 'fetching'}
            >
              {paymentFetchStatus === 'fetching' ? 'Fetching...' : 'Check Payment Records'}
            </Button>
          </Box>

          {(paymentFixStatus === 'success' || paymentFetchStatus === 'success') && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {message}
            </Alert>
          )}

          {(paymentFixStatus === 'error' || paymentFetchStatus === 'error') && (
            <Alert severity="error" sx={{ mb: 2 }}>
              Error: {errorMessage}
            </Alert>
          )}
          
          {payments.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                Payments in Database ({payments.length})
              </Typography>
              <List sx={{ bgcolor: 'background.paper', border: '1px solid #e0e0e0', borderRadius: 1 }}>
                {payments.map((payment) => (
                  <React.Fragment key={payment.id}>
                    <ListItem>
                      <ListItemText
                        primary={`Transaction ID: ${payment.transactionId} - $${payment.amount}`}
                        secondary={`Order ID: ${payment.orderId} | Status: ${payment.status} | Method: ${payment.method}`}
                      />
                    </ListItem>
                    <Divider component="li" />
                  </React.Fragment>
                ))}
              </List>
            </Box>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />
        <Typography variant="body2" color="text.secondary">
          Note: If you're having permission issues, make sure your Firebase security rules allow read and write access.
        </Typography>
      </Paper>
    </Container>
  );
};

export default DbDiagnostic; 