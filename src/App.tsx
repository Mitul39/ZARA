import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { useEffect } from 'react';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import DbDiagnostic from './components/DbDiagnostic';
import Footer from './components/Footer';
import Header from './components/Header';
import { AuthProvider } from './contexts/AuthContext';
import AboutUs from './pages/AboutUs';
import Cart from './pages/Cart';
import Home from './pages/Home';
import Login from './pages/Login';
import Orders from './pages/Orders';
import Payments from './pages/Payments';
import ProductDetails from './pages/ProductDetails';
import Profile from './pages/Profile';
import Shop from './pages/Shop';
import Signup from './pages/Signup';
import { initializeFirestore } from './services/firebaseService';
import theme from './theme';

function App() {
  // Initialize Firebase when the app loads
  useEffect(() => {
    const init = async () => {
      try {
        await initializeFirestore();
      } catch (error) {
        console.error('Error initializing Firebase:', error);
      }
    };
    
    init();
    
    // Update document title
    document.title = "ZARA";
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/db-diagnostic" element={<DbDiagnostic />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/about-us" element={<AboutUs />} />
          </Routes>
          <Footer />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App; 