import { NextResponse } from 'next/server';
import { prisma } from '@/helpers/db';
import { getUserFromToken } from '@/helpers/auth';

export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const catalogue = await prisma.catalogue.findFirst({
      where: { userId: user.userId },
      orderBy: { updatedAt: 'desc' }
    });

    return NextResponse.json({ catalogue });
  } catch (error) {
    console.error('Fetch Catalogue Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch catalogue' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { name, layoutType, bgColor, accentColor, textColor, productIds } = data;

    // Check if user already has a catalogue
    const existingCatalogue = await prisma.catalogue.findFirst({
      where: { userId: user.userId }
    });

    let catalogue;
    
    if (existingCatalogue) {
      // Update existing
      catalogue = await prisma.catalogue.update({
        where: { id: existingCatalogue.id },
        data: {
          name: name || existingCatalogue.name,
          layoutType: layoutType || existingCatalogue.layoutType,
          bgColor: bgColor || existingCatalogue.bgColor,
          accentColor: accentColor || existingCatalogue.accentColor,
          textColor: textColor || existingCatalogue.textColor,
          productIds: productIds || []
        }
      });
    } else {
      // Create new
      catalogue = await prisma.catalogue.create({
        data: {
          userId: user.userId,
          name: name || 'My Catalogue',
          layoutType: layoutType || 'grid',
          bgColor: bgColor || '#ffffff',
          accentColor: accentColor || '#2B5748',
          textColor: textColor || '#111827',
          productIds: productIds || []
        }
      });
    }

    return NextResponse.json({ success: true, catalogue });
  } catch (error) {
    console.error('Save Catalogue Error:', error);
    return NextResponse.json(
      { error: 'Failed to save catalogue' },
      { status: 500 }
    );
  }
}
