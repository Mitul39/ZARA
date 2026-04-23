import "@fontsource/cormorant-garamond"; // Import the font
import MenuIcon from "@mui/icons-material/Menu";
import PersonIcon from "@mui/icons-material/Person";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import {
  AppBar,
  Badge,
  Box,
  Button,
  Container,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const pages = [
  { name: "WOMEN", path: "/shop?category=WOMEN" },
  { name: "MEN", path: "/shop?category=MEN" },
  { name: "KIDS", path: "/shop?category=KIDS" },
  { name: "DIAGNOSTIC", path: "/db-diagnostic" },
];

// Account menu items based on authentication status
const getSettings = (isLoggedIn: boolean) => {
  return isLoggedIn
    ? [
        { name: "MY PROFILE", path: "/profile" },
        { name: "MY ORDERS", path: "/orders" },
        { name: "MY PAYMENTS", path: "/payments" },
        { name: "WISHLIST", path: "#" },
      ]
    : [
        { name: "LOGIN", path: "/login" },
        { name: "SIGNUP", path: "/signup" },
      ];
};

const StyledToolbar = styled(Toolbar)(({ theme }) => ({
  padding: theme.spacing(0, 2),
  minHeight: 60,
  [theme.breakpoints.up("sm")]: {
    minHeight: 70,
  },
  borderBottom: "1px solid #e0e0e0",
}));

const StyledLink = styled(Link)({
  textDecoration: "none",
  color: "inherit",
  display: "block",
});

const LogoLink = styled(Link)({
  textDecoration: "none",
  color: "inherit",
  display: "flex",
  fontSize: 40,
  alignItems: "center",
  fontFamily: "'Monomakh', serif", // Apply font to the logo
});

const Header = () => {
  const { currentUser } = useAuth();
  const [anchorElNav, setAnchorElNav] = useState<null | HTMLElement>(null);
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const cartItemCount = 2; // This would be dynamic in a real app

  // Get settings based on authentication status
  const settings = getSettings(!!currentUser);

  const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  return (
    <AppBar position="static" color="default" elevation={0}>
      <Container maxWidth="xl">
        <StyledToolbar disableGutters>
          {/* Logo - always visible */}
          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{
              mr: 2,
              display: { xs: "none", md: "flex" },
              fontWeight: 700,
              letterSpacing: ".3rem",
            }}
          >
            <LogoLink to="/">ZARA</LogoLink>
          </Typography>

          {/* Mobile menu */}
          <Box sx={{ flexGrow: 1, display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              aria-label="menu"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleOpenNavMenu}
              color="inherit"
            >
              <MenuIcon />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "left",
              }}
              keepMounted
              transformOrigin={{
                vertical: "top",
                horizontal: "left",
              }}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              sx={{
                display: { xs: "block", md: "none" },
              }}
            >
              {pages.map((page) => (
                <MenuItem key={page.name} onClick={handleCloseNavMenu} component={Link} to={page.path}>
                  <Typography textAlign="center">{page.name}</Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>

          {/* Logo - mobile only */}
          <Typography
            variant="h5"
            noWrap
            component="div"
            sx={{
              flexGrow: 1,
              display: { xs: "flex", md: "none" },
              fontWeight: 700,
              letterSpacing: ".1rem",
            }}
          >
            <LogoLink to="/">ZARA</LogoLink>
          </Typography>

          {/* Desktop menu */}
          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" }, ml: 4 }}>
            {pages.map((page) => (
              <Button
                key={page.name}
                component={Link}
                to={page.path}
                onClick={handleCloseNavMenu}
                sx={{
                  my: 2,
                  color: "inherit",
                  display: "block",
                  fontWeight: 500,
                  "&:hover": {
                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                  },
                }}
              >
                {page.name}
              </Button>
            ))}
          </Box>

          {/* Icons on the right */}
          <Box sx={{ flexGrow: 0, display: "flex", alignItems: "center" }}>
            <Tooltip title="Account">
              <IconButton onClick={handleOpenUserMenu} sx={{ p: 1, mr: 1 }}>
                <PersonIcon />
              </IconButton>
            </Tooltip>
            <Menu
              sx={{ mt: "45px" }}
              id="menu-appbar"
              anchorEl={anchorElUser}
              anchorOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              keepMounted
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
            >
              {settings.map((setting) => (
                <MenuItem key={setting.name} onClick={handleCloseUserMenu}>
                  <StyledLink to={setting.path}>
                    <Typography textAlign="center">{setting.name}</Typography>
                  </StyledLink>
                </MenuItem>
              ))}
            </Menu>

            <Tooltip title="Shopping Cart">
              <IconButton component={Link} to="/cart" sx={{ p: 1 }}>
                <Badge badgeContent={cartItemCount} color="error">
                  <ShoppingCartIcon />
                </Badge>
              </IconButton>
            </Tooltip>
          </Box>
        </StyledToolbar>
      </Container>
    </AppBar>
  );
};

export default Header;
