import { NextResponse } from 'next/server';
import { prisma } from '@/helpers/db';
import { getUserFromToken } from '@/helpers/auth';
export async function GET(request) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const products = await prisma.product.findMany({
      where: { userId: user.userId },
      include: {
        category: {
          select: { id: true, name: true }
        },
        variants: true
      },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error('GET Products Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await request.json();
    const { name, description, basePrice, isActive, categoryId, variants, imageUrl } = data;

    if (!name || !categoryId || basePrice === undefined) {
      return NextResponse.json({ error: 'Name, Category, and Base Price are required' }, { status: 400 });
    }

    // Verify category ownership
    const category = await prisma.category.findFirst({
      where: { id: categoryId, userId: user.userId }
    });
    if (!category) return NextResponse.json({ error: 'Invalid category' }, { status: 400 });

    const product = await prisma.product.create({
      data: {
        userId: user.userId,
        name,
        description,
        basePrice: parseFloat(basePrice),
        isActive: isActive !== false,
        imageUrl: imageUrl || null,
        categoryId,
        variants: {
          create: variants?.map(v => ({
            sku: v.sku || `${name.substring(0,3).toUpperCase()}-${Date.now()}-${Math.floor(Math.random()*1000)}`,
            stock: parseInt(v.stock) || 0,
            price: v.price ? parseFloat(v.price) : null,
            attributes: v.attributes || {},
            image: v.image || null
          })) || []
        }
      },
      include: {
        variants: true,
        category: true
      }
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('POST Products Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
