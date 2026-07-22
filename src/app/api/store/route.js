import { NextResponse } from 'next/server';
import { prisma } from '@/helpers/db';
import { getUserFromToken } from '@/helpers/auth';
import { StoreConfigSchema } from '@/lib/validations/store';

// Middleware helper to get user from token
export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const store = await prisma.store.findUnique({
      where: { userId: user.userId },
    });

    return NextResponse.json(store || {});
  } catch (error) {
    console.error('GET Store Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    // Validate using Zod
    const validationResult = StoreConfigSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.format() },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Upsert store for user
    const store = await prisma.store.upsert({
      where: { userId: user.userId },
      update: {
        ...data,
      },
      create: {
        userId: user.userId,
        ...data,
      },
    });

    return NextResponse.json({ message: 'Store saved successfully', store });
  } catch (error) {
    console.error('POST Store Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
