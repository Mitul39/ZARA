import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    Snackbar,
    styled,
    Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Product } from '../services/firebaseService';
import { addToCart, getProductById } from '../services/firebaseService';

const ProductImage = styled('img')({
  width: '100%',
  height: 'auto',
  objectFit: 'cover',
});

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [loading, setLoading] = useState(true);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (!id) return;
        const fetchedProduct = await getProductById(id);
        
        if (fetchedProduct) {
          setProduct(fetchedProduct);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching product:', error);
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product || !selectedSize) {
      setErrorMessage('Please select a size');
      setSnackbarOpen(true);
      return;
    }

    try {
      const cartItem = {
        productId: product.id as string,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        size: selectedSize,
        quantity: 1,
      };

      const itemId = await addToCart(cartItem);
      
      if (itemId) {
        setSnackbarOpen(true);
        setErrorMessage('');
        // Navigate to cart after short delay
        setTimeout(() => {
          navigate('/cart');
        }, 1500);
      } else {
        setErrorMessage('Failed to add to cart');
        setSnackbarOpen(true);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      setErrorMessage('Failed to add to cart');
      setSnackbarOpen(true);
    }
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!product) {
    return (
      <Container>
        <Typography variant="h6">Product not found</Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <ProductImage src={product.imageUrl} alt={product.name} />
        </Grid>
        <Grid item xs={12} md={6}>
          <Box sx={{ pl: { md: 4 } }}>
            <Typography variant="h4" component="h1" gutterBottom>
              {product.name}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" gutterBottom>
              {product.category}
            </Typography>
            <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>
              ${product.price}
            </Typography>
            <Typography variant="body1" sx={{ mt: 3, mb: 4 }}>
              {product.description}
            </Typography>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel id="size-select-label">Size</InputLabel>
              <Select
                labelId="size-select-label"
                value={selectedSize}
                label="Size"
                onChange={(e) => setSelectedSize(e.target.value)}
              >
                {product.sizes?.map((size) => (
                  <MenuItem key={size} value={size}>
                    {size}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              onClick={handleAddToCart}
              disabled={!selectedSize}
            >
              Add to Cart
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Snackbar open={snackbarOpen} autoHideDuration={3000} onClose={handleSnackbarClose}>
        <Alert 
          onClose={handleSnackbarClose} 
          severity={errorMessage ? "error" : "success"} 
          sx={{ width: '100%' }}
        >
          {errorMessage || 'Product added to cart!'}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ProductDetails; 