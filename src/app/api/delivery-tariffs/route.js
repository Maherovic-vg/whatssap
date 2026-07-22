import { NextResponse } from 'next/server';
import { prisma } from '@/helpers/db';
import { getUserFromToken } from '@/helpers/auth';

export async function GET(request) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const country = searchParams.get('country');

    const where = { userId: user.userId };
    if (country) {
      where.country = country;
    }

    const tariffs = await prisma.deliveryTariff.findMany({
      where,
      orderBy: { city: 'asc' }
    });

    return NextResponse.json(tariffs);
  } catch (error) {
    console.error('GET Delivery Tariffs Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getUserFromToken();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await request.json();
    const { country, tariffs } = data; // tariffs is an array: { city, timing, price, isActive }

    if (!country || !Array.isArray(tariffs)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    // Upsert each tariff
    const upserts = tariffs.map(t => 
      prisma.deliveryTariff.upsert({
        where: {
          userId_country_city: {
            userId: user.userId,
            country: country,
            city: t.city
          }
        },
        update: {
          timing: t.timing || null,
          price: t.price !== '' && t.price !== null && !isNaN(Number(t.price)) ? Number(t.price) : null,
          isActive: t.isActive !== undefined ? t.isActive : true,
        },
        create: {
          userId: user.userId,
          country: country,
          city: t.city,
          timing: t.timing || null,
          price: t.price !== '' && t.price !== null && !isNaN(Number(t.price)) ? Number(t.price) : null,
          isActive: t.isActive !== undefined ? t.isActive : true,
        }
      })
    );

    await prisma.$transaction(upserts);

    return NextResponse.json({ success: true, count: upserts.length });
  } catch (error) {
    console.error('POST Delivery Tariffs Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
