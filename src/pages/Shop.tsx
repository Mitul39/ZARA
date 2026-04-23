import {
    Box,
    Card,
    CardContent,
    CardMedia,
    CircularProgress,
    Container,
    Divider,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    SelectChangeEvent,
    Typography,
    styled,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Product, getProducts, getProductsByCategory } from '../services/firebaseService';

const ProductCard = styled(Card)({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'transform 0.3s ease',
  backgroundColor: '#f8f8f8',
  border: '1px solid #e0e0e0',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 6px 12px rgba(0,0,0,0.1)',
  },
  borderRadius: '4px',
  overflow: 'hidden',
});

const ProductImage = styled(CardMedia)({
  paddingTop: '133.33%', // 4:3 aspect ratio
  position: 'relative',
  backgroundColor: '#e0e0e0', // Placeholder color if image doesn't load
});

const ProductInfo = styled(CardContent)({
  flexGrow: 1,
  padding: '16px',
  backgroundColor: 'white',
  '&:last-child': {
    paddingBottom: '16px',
  },
});

const StyledLink = styled(Link)({
  textDecoration: 'none',
  color: 'inherit',
});

const Shop = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>('');
  const location = useLocation();

  useEffect(() => {
    // Parse the category from URL query parameters
    const queryParams = new URLSearchParams(location.search);
    const categoryParam = queryParams.get('category');
    if (categoryParam) {
      setCategory(categoryParam);
    }
  }, [location.search]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let productsList: Product[];
        
        if (category) {
          productsList = await getProductsByCategory(category);
          console.log(`Fetched ${productsList.length} products for category: ${category}`);
        } else {
          productsList = await getProducts();
          console.log(`Fetched ${productsList.length} total products`);
        }
        
        setProducts(productsList);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

  const handleCategoryChange = (event: SelectChangeEvent) => {
    const newCategory = event.target.value as string;
    setCategory(newCategory);
    
    // Update URL with the selected category
    const searchParams = new URLSearchParams();
    if (newCategory) {
      searchParams.set('category', newCategory);
      window.history.pushState({}, '', `${window.location.pathname}?${searchParams.toString()}`);
    } else {
      window.history.pushState({}, '', window.location.pathname);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      <Paper elevation={0} sx={{ p: 3, mb: 4, backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', color: '#333' }}>
            NEW ARRIVALS
            {category && (
              <Typography 
                variant="subtitle1" 
                component="span" 
                sx={{ 
                  ml: 2, 
                  backgroundColor: '#333', 
                  color: 'white', 
                  padding: '4px 10px',
                  borderRadius: '4px',
                  display: 'inline-block'
                }}
              >
                {category}
              </Typography>
            )}
          </Typography>
          <FormControl sx={{ width: 200 }}>
            <InputLabel id="category-select-label">Category</InputLabel>
            <Select
              labelId="category-select-label"
              value={category}
              label="Category"
              onChange={handleCategoryChange}
            >
              <MenuItem value="">All Categories</MenuItem>
              <MenuItem value="WOMEN">WOMEN</MenuItem>
              <MenuItem value="MEN">MEN</MenuItem>
              <MenuItem value="KIDS">KIDS</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>
      
      {products.length === 0 ? (
        <Paper elevation={2} sx={{ textAlign: 'center', py: 10, backgroundColor: '#fff4e5' }}>
          <Typography variant="h6" color="error">No products found in this category.</Typography>
          <Typography variant="body1" sx={{ mt: 2 }}>
            Please try another category or return to the diagnostic page to add products.
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Link to="/db-diagnostic" style={{ color: '#1976d2', textDecoration: 'underline' }}>
              Go to Database Diagnostic
            </Link>
          </Box>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {products.map((product) => (
            <Grid item xs={12} sm={6} md={4} key={product.id}>
              <StyledLink to={`/product/${product.id}`}>
                <ProductCard>
                  <ProductImage
                    image={product.imageUrl}
                    title={product.name}
                  />
                  <ProductInfo>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {product.category}
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 'bold' }}>
                      {product.name}
                    </Typography>
                    <Typography variant="body1" color="primary" sx={{ mt: 1, fontWeight: 'bold' }}>
                      ${product.price}
                    </Typography>
                  </ProductInfo>
                </ProductCard>
              </StyledLink>
            </Grid>
          ))}
        </Grid>
      )}
      
      {products.length > 0 && (
        <Box sx={{ textAlign: 'center', mt: 4, pt: 2, borderTop: '1px solid #e0e0e0' }}>
          <Typography variant="body2" color="text.secondary">
            Showing {products.length} products
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default Shop; 