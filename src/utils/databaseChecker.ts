import { addDoc, collection, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import type { Product } from '../services/firebaseService';

export const checkAndFixDatabase = async (): Promise<string> => {
  try {
    // Check if the products collection exists and has items
    const productsRef = collection(db, 'products');
    const snapshot = await getDocs(productsRef);
    
    if (snapshot.empty) {
      // Add sample products if collection is empty
      return await populateSampleProducts();
    } else {
      // Collection exists and has items
      const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      return `Database check complete. Found ${products.length} products in the database.`;
    }
  } catch (error) {
    console.error('Error checking database:', error);
    return `Error checking database: ${error instanceof Error ? error.message : String(error)}`;
  }
};

// New function to clear all products and repopulate
export const clearAndRepopulateProducts = async (): Promise<string> => {
  try {
    // First get all products
    const productsRef = collection(db, 'products');
    const snapshot = await getDocs(productsRef);
    
    // Delete all existing products
    const deletePromises = snapshot.docs.map(document => 
      deleteDoc(doc(db, 'products', document.id))
    );
    
    await Promise.all(deletePromises);
    
    // Add new sample products
    const result = await populateSampleProducts();
    
    return `Cleared existing products and ${result}`;
  } catch (error) {
    console.error('Error clearing and repopulating products:', error);
    return `Error clearing and repopulating products: ${error instanceof Error ? error.message : String(error)}`;
  }
};

const populateSampleProducts = async (): Promise<string> => {
  try {
    const productsRef = collection(db, 'products');
    const sampleProducts: Omit<Product, 'id'>[] = [
      // WOMEN Category - 3 products
      {
        name: 'Oversized Blazer',
        price: 89.90,
        description: 'Blazer with a lapel collar and long sleeves with shoulder pads. Front flap pockets. Double-breasted metal button fastening at the front.',
        imageUrl: 'https://static.zara.net/photos///2023/I/0/1/p/7720/744/800/2/w/563/7720744800_1_1_1.jpg?ts=1695111387606',
        category: 'WOMEN',
        sizes: ['XS', 'S', 'M', 'L', 'XL']
      },
      {
        name: 'Flowy Midi Dress',
        price: 69.90,
        description: 'Midi dress with V-neckline and long sleeves. Featuring a smocked waist and tiered design with ruffled details.',
        imageUrl: 'https://static.zara.net/photos///2023/I/0/1/p/4437/029/800/2/w/563/4437029800_1_1_1.jpg?ts=1695111387606',
        category: 'WOMEN',
        sizes: ['XS', 'S', 'M', 'L', 'XL']
      },
      {
        name: 'Faux Leather Jacket',
        price: 79.90,
        description: 'Cropped jacket with lapel collar and long sleeves. Featuring front welt pockets and metal zip fastening at the front.',
        imageUrl: 'https://static.zara.net/photos///2023/I/0/1/p/3046/236/800/2/w/563/3046236800_1_1_1.jpg?ts=1695111387606',
        category: 'WOMEN',
        sizes: ['XS', 'S', 'M', 'L', 'XL']
      },
      
      // MEN Category - 3 products
      {
        name: 'Structured Blazer',
        price: 129.90,
        description: 'Tailored blazer with peak lapel collar. Featuring front flap pockets, breast pocket, and interior pocket. Back vents and button fastening at front.',
        imageUrl: 'https://static.zara.net/photos///2023/I/0/2/p/7545/330/401/2/w/563/7545330401_1_1_1.jpg?ts=1689751940243',
        category: 'MEN',
        sizes: ['S', 'M', 'L', 'XL', 'XXL']
      },
      {
        name: 'Premium Cotton Shirt',
        price: 45.90,
        description: 'Relaxed fit shirt with collar and long sleeves with buttoned cuffs. Split hem at sides. Button-up front.',
        imageUrl: 'https://static.zara.net/photos///2023/I/0/2/p/4231/450/800/2/w/563/4231450800_2_1_1.jpg?ts=1689751940243',
        category: 'MEN',
        sizes: ['S', 'M', 'L', 'XL', 'XXL']
      },
      {
        name: 'Slim Fit Jeans',
        price: 49.90,
        description: 'Slim fit jeans with five pockets. Faded effect. Front zip and button closure.',
        imageUrl: 'https://static.zara.net/photos///2023/I/0/2/p/6688/455/406/2/w/563/6688455406_2_1_1.jpg?ts=1690272869195',
        category: 'MEN',
        sizes: ['29', '30', '31', '32', '33', '34', '36', '38']
      },
      
      // KIDS Category - 3 products
      {
        name: 'Kids Hooded Sweatshirt',
        price: 25.90,
        description: 'Hoodie with long sleeves. Front pouch pocket. Ribbed trims.',
        imageUrl: 'https://static.zara.net/photos///2023/I/0/3/p/0962/703/803/2/w/563/0962703803_2_1_1.jpg?ts=1691480416572',
        category: 'KIDS',
        sizes: ['3-4', '5-6', '7-8', '9-10', '11-12', '13-14']
      },
      {
        name: 'Kids Denim Jacket',
        price: 29.90,
        description: 'Collared denim jacket with long sleeves. Front button closure. Front flap pockets.',
        imageUrl: 'https://static.zara.net/photos///2023/I/0/3/p/1538/716/406/2/w/563/1538716406_2_1_1.jpg?ts=1692286354595',
        category: 'KIDS',
        sizes: ['3-4', '5-6', '7-8', '9-10', '11-12', '13-14']
      },
      {
        name: 'Kids Printed T-shirt',
        price: 15.90,
        description: 'Cotton t-shirt with round neck and short sleeves. Fun graphic print on front.',
        imageUrl: 'https://static.zara.net/photos///2023/I/0/3/p/1165/602/250/2/w/563/1165602250_1_1_1.jpg?ts=1691480416572',
        category: 'KIDS',
        sizes: ['3-4', '5-6', '7-8', '9-10', '11-12', '13-14']
      }
    ];
    
    // Add each sample product to the collection
    for (const product of sampleProducts) {
      await addDoc(productsRef, product);
    }
    
    return `Successfully added ${sampleProducts.length} sample products to the database.`;
  } catch (error) {
    console.error('Error populating sample products:', error);
    return `Error populating sample products: ${error instanceof Error ? error.message : String(error)}`;
  }
};

export default checkAndFixDatabase; 