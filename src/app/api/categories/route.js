import { NextResponse } from 'next/server';
import { prisma } from '@/helpers/db';
import { getUserFromToken } from '@/helpers/auth';
export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const categories = await prisma.category.findMany({
      where: { userId: user.userId },
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { products: true } }
      }
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error('GET Categories Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await request.json();
    const { name, description, icon } = data;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    // Check if category name already exists for this user
    const existing = await prisma.category.findFirst({
      where: {
        userId: user.userId,
        name: name
      }
    });

    if (existing) {
      return NextResponse.json({ error: 'Category with this name already exists' }, { status: 400 });
    }

    const category = await prisma.category.create({
      data: {
        userId: user.userId,
        name,
        description,
        icon
      }
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('POST Categories Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
