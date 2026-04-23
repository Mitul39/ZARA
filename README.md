# Zara Clone

A modern e-commerce website built with React, TypeScript, and Firebase, inspired by Zara's design.

## Features

- Responsive design
- Product catalog with categories
- Product details with size selection
- Shopping cart functionality
- Firebase integration for data storage
- Modern UI with Material-UI components

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Firebase account with Firestore database

## Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd zara-clone
```

2. Install dependencies:
```bash
npm install
```

3. Update Firebase configuration:
Update the `src/firebase.ts` file with your Firebase project credentials:
```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  projectId: "your-project-id",
  storageBucket: "your-storage-bucket",
  messagingSenderId: "your-messaging-sender-id",
  appId: "your-app-id"
};
```

4. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:3000`.

## Firebase Data Structure

The application expects the following data structure in Firestore:

### Products Collection
```typescript
interface Product {
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  category: string;
  sizes: string[];
}
```

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request

## License

This project is licensed under the MIT License. 