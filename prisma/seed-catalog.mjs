import * as dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

async function main() {
  // Dynamically import prisma AFTER dotenv configures process.env
  const { prisma } = await import('../src/helpers/db.js');
  
  console.log('🌱 Starting catalog seeding...');

  // 1. Get the tenant user (Assuming the main seed was already run)
  const tenantUser = await prisma.user.findUnique({
    where: { email: 'owner@whatssapbot.com' }
  });

  if (!tenantUser) {
    console.error('❌ Tenant user not found. Please run the main seed first to create the default user (node prisma/seed.mjs).');
    process.exit(1);
  }

  // 2. Create Categories
  console.log('🌱 Seeding Categories...');
  const categoryElectronics = await prisma.category.upsert({
    where: { userId_name: { userId: tenantUser.id, name: 'Electronics' } },
    update: {},
    create: {
      userId: tenantUser.id,
      name: 'Electronics',
      description: 'Latest gadgets and electronic devices',
      icon: 'Smartphone'
    }
  });

  const categoryClothing = await prisma.category.upsert({
    where: { userId_name: { userId: tenantUser.id, name: 'Clothing' } },
    update: {},
    create: {
      userId: tenantUser.id,
      name: 'Clothing',
      description: 'Apparel for men and women',
      icon: 'Shirt'
    }
  });

  const categoryHome = await prisma.category.upsert({
    where: { userId_name: { userId: tenantUser.id, name: 'Home & Kitchen' } },
    update: {},
    create: {
      userId: tenantUser.id,
      name: 'Home & Kitchen',
      description: 'Furniture, decor, and kitchen appliances',
      icon: 'Home'
    }
  });
  console.log('✅ Categories seeded');

  // 3. Create Products and Variants
  console.log('🌱 Seeding Products and Variants...');
  
  // Product 1: Smartphone
  const existingProduct1 = await prisma.product.findFirst({
    where: { name: 'Smartphone X', userId: tenantUser.id }
  });

  if (!existingProduct1) {
    const productSmartphone = await prisma.product.create({
      data: {
        userId: tenantUser.id,
        categoryId: categoryElectronics.id,
        name: 'Smartphone X',
        description: 'High-end smartphone with an amazing camera and long-lasting battery.',
        basePrice: 999.99,
        imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80',
        isActive: true,
        variants: {
          create: [
            {
              sku: 'PHONE-X-BLK-128',
              attributes: { color: 'Black', storage: '128GB' },
              stock: 50,
              price: 999.99,
              image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80'
            },
            {
              sku: 'PHONE-X-WHT-256',
              attributes: { color: 'White', storage: '256GB' },
              stock: 30,
              price: 1099.99,
              image: 'https://images.unsplash.com/photo-1598327105666-5b89351cb31b?w=800&q=80'
            }
          ]
        }
      }
    });
    console.log(`✅ Created Product: ${productSmartphone.name} with variants`);
  } else {
    console.log(`✅ Product already exists: Smartphone X`);
  }

  // Product 2: Wireless Earbuds
  const existingProduct2 = await prisma.product.findFirst({
    where: { name: 'Noise-Cancelling Wireless Earbuds', userId: tenantUser.id }
  });

  if (!existingProduct2) {
    const productEarbuds = await prisma.product.create({
      data: {
        userId: tenantUser.id,
        categoryId: categoryElectronics.id,
        name: 'Noise-Cancelling Wireless Earbuds',
        description: 'Immersive sound with active noise cancellation.',
        basePrice: 199.99,
        imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80',
        isActive: true,
        variants: {
          create: [
            {
              sku: 'EARBUDS-WHT',
              attributes: { color: 'White' },
              stock: 120,
              price: 199.99,
              image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80'
            }
          ]
        }
      }
    });
    console.log(`✅ Created Product: ${productEarbuds.name} with variants`);
  } else {
    console.log(`✅ Product already exists: Noise-Cancelling Wireless Earbuds`);
  }

  // Product 3: T-Shirt
  const existingProduct3 = await prisma.product.findFirst({
    where: { name: 'Classic Cotton T-Shirt', userId: tenantUser.id }
  });

  if (!existingProduct3) {
    const productTShirt = await prisma.product.create({
      data: {
        userId: tenantUser.id,
        categoryId: categoryClothing.id,
        name: 'Classic Cotton T-Shirt',
        description: 'Comfortable 100% cotton t-shirt for everyday wear.',
        basePrice: 19.99,
        imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
        isActive: true,
        variants: {
          create: [
            {
              sku: 'TSHIRT-BLK-S',
              attributes: { color: 'Black', size: 'S' },
              stock: 100,
              price: 19.99,
              image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80'
            },
            {
              sku: 'TSHIRT-BLK-M',
              attributes: { color: 'Black', size: 'M' },
              stock: 150,
              price: 19.99,
              image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80'
            },
            {
              sku: 'TSHIRT-WHT-L',
              attributes: { color: 'White', size: 'L' },
              stock: 80,
              price: 19.99,
              image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=800&q=80'
            }
          ]
        }
      }
    });
    console.log(`✅ Created Product: ${productTShirt.name} with variants`);
  } else {
     console.log(`✅ Product already exists: Classic Cotton T-Shirt`);
  }

  // Product 4: Coffee Mug
  const existingProduct4 = await prisma.product.findFirst({
    where: { name: 'Ceramic Coffee Mug', userId: tenantUser.id }
  });

  if (!existingProduct4) {
    const productMug = await prisma.product.create({
      data: {
        userId: tenantUser.id,
        categoryId: categoryHome.id,
        name: 'Ceramic Coffee Mug',
        description: 'Minimalist ceramic mug, perfect for your morning coffee.',
        basePrice: 14.99,
        imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80',
        isActive: true,
        variants: {
          create: [
            {
              sku: 'MUG-CRM',
              attributes: { color: 'Cream' },
              stock: 200,
              price: 14.99,
              image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80'
            }
          ]
        }
      }
    });
    console.log(`✅ Created Product: ${productMug.name} with variants`);
  } else {
    console.log(`✅ Product already exists: Ceramic Coffee Mug`);
  }

  console.log('🌱 Catalog seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(() => {
    // We exit here because prisma might have internal handles keeping the process alive
    process.exit(0);
  });
