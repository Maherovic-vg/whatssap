import { NextResponse } from 'next/server';
import { prisma } from '@/helpers/db';
import { getUserFromToken } from '@/helpers/auth';
export async function GET(request, { params }) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;

    const category = await prisma.category.findFirst({
      where: { id, userId: user.userId },
      include: {
        products: true
      }
    });

    if (!category) return NextResponse.json({ error: 'Category not found' }, { status: 404 });

    return NextResponse.json(category);
  } catch (error) {
    console.error('GET Category Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const data = await request.json();
    const { name, description, icon } = data;

    // Verify ownership
    const existing = await prisma.category.findFirst({
      where: { id, userId: user.userId }
    });

    if (!existing) return NextResponse.json({ error: 'Category not found' }, { status: 404 });

    // Check name collision
    if (name && name !== existing.name) {
      const nameCollision = await prisma.category.findFirst({
        where: {
          userId: user.userId,
          name: name
        }
      });
      if (nameCollision) {
        return NextResponse.json({ error: 'Category with this name already exists' }, { status: 400 });
      }
    }

    const category = await prisma.category.update({
      where: { id },
      data: { name, description, icon }
    });

    return NextResponse.json(category);
  } catch (error) {
    console.error('PUT Category Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;

    // Verify ownership
    const existing = await prisma.category.findFirst({
      where: { id, userId: user.userId }
    });

    if (!existing) return NextResponse.json({ error: 'Category not found' }, { status: 404 });

    // Cascade delete is handled by Prisma relation (onDelete: Cascade)
    await prisma.category.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE Category Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
