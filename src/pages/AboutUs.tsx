import { Email } from '@mui/icons-material';
import {
    Avatar,
    Box,
    Container,
    Divider,
    Grid,
    Link,
    Paper,
    Typography
} from '@mui/material';
import { styled } from '@mui/material/styles';

const PageTitle = styled(Typography)(({ theme }) => ({
  position: 'relative',
  marginBottom: theme.spacing(6),
  textAlign: 'center',
  fontWeight: 700,
  '&:after': {
    content: '""',
    position: 'absolute',
    bottom: -16,
    left: '50%',
    width: 80,
    height: 3,
    backgroundColor: theme.palette.primary.main,
    transform: 'translateX(-50%)'
  }
}));

const ProfileAvatar = styled(Avatar)(({ theme }) => ({
  width: 150,
  height: 150,
  margin: '0 auto',
  border: `3px solid ${theme.palette.primary.main}`,
  boxShadow: theme.shadows[3]
}));

const TeamMemberPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  height: '100%',
  textAlign: 'center',
  transition: 'transform 0.3s ease',
  '&:hover': {
    transform: 'translateY(-10px)',
    boxShadow: theme.shadows[10]
  },
  backgroundColor: theme.palette.background.paper
}));

const ContactLink = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '16px auto',
  color: theme.palette.text.secondary
}));

const AboutUs = () => {
  const teamMembers = [
    {
      name: 'Mitul Mistry',
      role: 'Co-Founder & CEO',
      description: 'Passionate about combining technology and fashion to create memorable shopping experiences. With extensive expertise in e-commerce and retail operations, Mitul leads our company vision and strategy.',
      avatar: 'M',
      email: 'mistry.mitul1@gmail.com'
    },
    {
      name: 'Tanvi Mehta',
      role: 'Co-Founder & Creative Director',
      description: 'With a background in fashion design and digital marketing, Tanvi brings creative excellence to our brand. She oversees product curation, UI/UX design, and ensures an exceptional customer experience.',
      avatar: 'T'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <PageTitle variant="h3">
        About Us
      </PageTitle>

      <Paper sx={{ p: 4, mb: 6 }}>
        <Typography variant="h5" gutterBottom>
          Our Story
        </Typography>
        <Typography variant="body1" paragraph>
          Founded in 2025, our ZARA platform represents a passion project created by Mitul Mistry and Tanvi Mehta. 
          We set out to demonstrate how modern e-commerce platforms can deliver exceptional shopping experiences 
          through thoughtful design and seamless functionality.
        </Typography>
        <Typography variant="body1" paragraph>
          This project showcases our technical expertise in React, TypeScript, and Firebase, 
          while paying homage to the elegant design principles that have made ZARA a global fashion leader.
        </Typography>
        <Typography variant="body1">
          Our mission is to create digital experiences that are not only functional but also beautiful, 
          intuitive, and enjoyable to use.
        </Typography>
      </Paper>

      <Typography variant="h4" sx={{ mb: 4, textAlign: 'center' }}>
        Meet Our Team
      </Typography>

      <Grid container spacing={4}>
        {teamMembers.map((member) => (
          <Grid item xs={12} md={6} key={member.name}>
            <TeamMemberPaper elevation={2}>
              <ProfileAvatar>{member.avatar}</ProfileAvatar>

              <Typography variant="h5" sx={{ mt: 3, mb: 1 }}>
                {member.name}
              </Typography>
              <Typography variant="subtitle1" color="primary" sx={{ mb: 2 }}>
                {member.role}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary">
                {member.description}
              </Typography>
              {member.email && (
                <ContactLink>
                  <Email sx={{ fontSize: 18, mr: 1 }} />
                  <Link href={`mailto:${member.email}`} color="inherit" underline="hover">
                    {member.email}
                  </Link>
                </ContactLink>
              )}
            </TeamMemberPaper>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Our Vision
        </Typography>
        <Typography variant="body1" sx={{ maxWidth: 800, mx: 'auto' }}>
          We believe in creating digital experiences that blend aesthetics with functionality.
          Through this project, we demonstrate our commitment to quality, attention to detail,
          and our passion for building modern web applications that delight users.
        </Typography>
      </Box>
    </Container>
  );
};

export default AboutUs; 