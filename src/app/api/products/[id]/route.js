import { NextResponse } from 'next/server';
import { prisma } from '@/helpers/db';
import { getUserFromToken } from '@/helpers/auth';
export async function GET(request, { params }) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;

    const product = await prisma.product.findFirst({
      where: { id, userId: user.userId },
      include: {
        category: true,
        variants: true
      }
    });

    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    return NextResponse.json(product);
  } catch (error) {
    console.error('GET Product Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const data = await request.json();
    const { name, description, basePrice, isActive, categoryId, variants, imageUrl } = data;

    // Verify ownership
    const existing = await prisma.product.findFirst({
      where: { id, userId: user.userId }
    });

    if (!existing) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    if (categoryId && categoryId !== existing.categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: categoryId, userId: user.userId }
      });
      if (!category) return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
    }

    // Process variations: update existing, create new, delete omitted
    // For simplicity, if variants are provided, we delete existing and recreate them
    // Alternatively, perform upsert. We'll do a simple delete-recreate if variants array is provided.
    
    const updateData = {
      name,
      description,
      basePrice: basePrice !== undefined ? parseFloat(basePrice) : undefined,
      imageUrl: imageUrl !== undefined ? imageUrl : undefined,
      isActive,
      categoryId
    };

    if (variants && Array.isArray(variants)) {
      updateData.variants = {
        deleteMany: {}, // Delete all old variants
        create: variants.map(v => ({
          sku: v.sku || `${name?.substring(0,3).toUpperCase()}-${Date.now()}-${Math.floor(Math.random()*1000)}`,
          stock: parseInt(v.stock) || 0,
          price: v.price ? parseFloat(v.price) : null,
          attributes: v.attributes || {},
          image: v.image || null
        }))
      };
    }

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        variants: true,
        category: true
      }
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error('PUT Product Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;

    // Verify ownership
    const existing = await prisma.product.findFirst({
      where: { id, userId: user.userId }
    });

    if (!existing) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    // Cascade delete is handled by Prisma relation (onDelete: Cascade) for variants
    await prisma.product.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE Product Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
