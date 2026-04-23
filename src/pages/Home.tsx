import { Box, Button, Container, Grid, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Link } from 'react-router-dom';

const HeroSection = styled('div')({
  height: '100vh',
  backgroundImage: 'url("https://res.cloudinary.com/duy0juyk5/image/upload/v1742661692/peakpx_ku5m5y.jpg")',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'flex-end',
  paddingBottom: '5rem',
  color: 'white',
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Slightly darker for better contrast
    zIndex: 1,
  },
});

const HeroContent = styled(Box)({
  textAlign: 'center',
  zIndex: 2,
  position: 'relative',
});

const CategorySection = styled(Box)({
  padding: '3rem 0',
});

const CategoryCard = styled(Box)({
  height: '400px',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  position: 'relative',
  cursor: 'pointer',
  borderRadius: '12px', // Slightly rounded for a premium feel
  overflow: 'hidden',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'scale(1.07)', // Slightly stronger hover effect
    boxShadow: '0px 10px 20px rgba(0,0,0,0.4)',
  },
});

const CategoryTitle = styled(Typography)({
  position: 'absolute',
  bottom: '20px',
  left: '20px',
  color: 'white',
  textShadow: '2px 2px 6px rgba(0,0,0,0.7)', // Stronger shadow for better visibility
  fontWeight: 'bold',
  fontSize: '2rem', // Slightly larger for emphasis
});

const CategoryLink = styled(Link)({
  textDecoration: 'none',
  display: 'block',
  height: '100%',
  width: '100%',
});

const Home = () => {
  const categories = [
    {
      title: 'WOMEN',
      image: 'https://www.waldengalleria.com/wp-content/uploads/sites/3/2019/06/Website-1000x667-px-768x512.jpg',
      path: '/shop?category=WOMEN',
    },
    {
      title: 'MEN',
      image: 'https://mediaslide-europe.storage.googleapis.com/brooks/pictures/942/11660/large-1657204937-5f52f84ae256bf5023cf8bc555f0d3a7.jpg?v=1657206802',
      path: '/shop?category=MEN',
    },
    {
      title: 'KIDS',
      image: 'https://i.pinimg.com/736x/6a/d9/de/6ad9de32ca96c26175de86320664c1bd.jpg',
      path: '/shop?category=KIDS',
    },
  ];

  return (
    <div>
      <HeroSection>
        <HeroContent>
          <Typography variant="h2" component="h1" gutterBottom>
            NEW COLLECTION
          </Typography>
          <Button
            component={Link}
            to="/shop"
            variant="contained" // Changed to 'contained' for better visibility
            size="large"
            sx={{
              backgroundColor: 'white',
              color: 'black',
              fontWeight: 'bold',
              padding: '12px 30px',
              borderRadius: '8px',
              '&:hover': {
                backgroundColor: '#f0f0f0',
                color: 'black',
              },
            }}
          >
            SHOP NOW
          </Button>
        </HeroContent>
      </HeroSection>

      <Container>
        <CategorySection>
          <Typography
            variant="h4"
            component="h2"
            gutterBottom
            align="center"
            sx={{ mb: 4, fontWeight: 'bold' }}
          >
            SHOP BY CATEGORY
          </Typography>
          <Grid container spacing={4}>
            {categories.map((category) => (
              <Grid item xs={12} sm={6} md={4} key={category.title}>
                <CategoryLink to={category.path}>
                  <CategoryCard
                    sx={{
                      backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.35)), url(${category.image})`,
                    }}
                  >
                    <CategoryTitle>{category.title}</CategoryTitle>
                  </CategoryCard>
                </CategoryLink>
              </Grid>
            ))}
          </Grid>
        </CategorySection>
      </Container>
    </div>
  );
};

export default Home;
