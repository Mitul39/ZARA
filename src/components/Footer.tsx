import {
    Email,
    Facebook,
    Instagram,
    Twitter,
    YouTube,
} from '@mui/icons-material';
import {
    Box,
    Container,
    Grid,
    IconButton,
    Link as MuiLink,
    styled,
    Typography,
} from '@mui/material';
import { Link } from 'react-router-dom';

const FooterContainer = styled(Box)(({ theme }) => ({
  backgroundColor: '#f5f5f5',
  padding: '3rem 0',
  marginTop: 'auto',
}));

const FooterLink = styled(Link)({
  color: 'inherit',
  textDecoration: 'none',
  '&:hover': {
    textDecoration: 'underline',
  },
});

const SocialIcon = styled(IconButton)({
  color: '#000',
  '&:hover': {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
});

const Footer = () => {
  const footerLinks = {
    'HELP': ['Shop at Zara.com', 'Product', 'Gift Card', 'Payment', 'Shipping'],
    'FOLLOW US': ['Newsletter', 'Instagram', 'Facebook', 'Twitter', 'Pinterest'],
    'COMPANY': ['About Us', 'Offices', 'Stores', 'Work with us'],
    'POLICIES': ['Privacy Policy', 'Terms of Use', 'Cookies Settings'],
  };

  const currentYear = new Date().getFullYear();

  return (
    <FooterContainer>
      <Container>
        <Grid container spacing={4}>
          {Object.entries(footerLinks).map(([category, links]) => (
            <Grid item xs={12} sm={6} md={3} key={category}>
              <Typography variant="h6" gutterBottom>
                {category}
              </Typography>
              {links.map((link) => (
                <Box key={link} sx={{ mb: 1 }}>
                  <FooterLink to={link === 'About Us' ? "/about-us" : "#"}>
                    <Typography variant="body2">{link}</Typography>
                  </FooterLink>
                </Box>
              ))}
            </Grid>
          ))}
        </Grid>

        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <SocialIcon>
            <Facebook />
          </SocialIcon>
          <SocialIcon>
            <Instagram />
          </SocialIcon>
          <SocialIcon>
            <Twitter />
          </SocialIcon>
          <SocialIcon>
            <YouTube />
          </SocialIcon>
        </Box>

        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            © {currentYear} ZARA. All rights reserved.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Created by Mitul Mistry and Tanvi Mehta
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 2 }}>
            <Email sx={{ fontSize: 18, mr: 1 }} />
            <MuiLink href="mailto:mistry.mitul1@gmail.com" color="inherit" underline="hover">
              mistry.mitul1@gmail.com
            </MuiLink>
          </Box>
        </Box>
      </Container>
    </FooterContainer>
  );
};

export default Footer; 