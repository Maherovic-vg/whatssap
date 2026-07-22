import { NextResponse } from 'next/server';
import { prisma } from '@/helpers/db';
import { getUserFromToken } from '@/helpers/auth';

export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let config = await prisma.botConfig.findUnique({
      where: { userId: user.userId }
    });
    
    const exists = !!config;

    // If no config exists yet, return default structure so UI can render it.
    if (!config) {
      config = {
        botName: 'My WhatsApp Bot',
        botLanguage: 'en',
        welcomeMessage: 'Hello! I am the virtual assistant for this store. How can I help you today?',
        canSearchProducts: true,
        canTakeOrders: false,
        canSendCatalogue: true,
        canSendStoreInfo: true,
        canGetDeliveryTariffs: true,
        canTrackOrder: false
      };
    }

    return NextResponse.json({ config, exists });
  } catch (error) {
    console.error('Fetch Bot Config Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bot config' },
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
    
    // Use upsert to cleanly create or update based on userId uniqueness
    const config = await prisma.botConfig.upsert({
      where: { userId: user.userId },
      update: {
        botName: data.botName,
        botLanguage: data.botLanguage,
        welcomeMessage: data.welcomeMessage,
        canSearchProducts: data.canSearchProducts,
        canTakeOrders: data.canTakeOrders,
        canSendCatalogue: data.canSendCatalogue,
        canSendStoreInfo: data.canSendStoreInfo,
        canGetDeliveryTariffs: data.canGetDeliveryTariffs,
        canTrackOrder: data.canTrackOrder
      },
      create: {
        userId: user.userId,
        botName: data.botName,
        botLanguage: data.botLanguage ?? 'en',
        welcomeMessage: data.welcomeMessage,
        canSearchProducts: data.canSearchProducts ?? true,
        canTakeOrders: data.canTakeOrders ?? false,
        canSendCatalogue: data.canSendCatalogue ?? true,
        canSendStoreInfo: data.canSendStoreInfo ?? true,
        canGetDeliveryTariffs: data.canGetDeliveryTariffs ?? true,
        canTrackOrder: data.canTrackOrder ?? false
      }
    });

    return NextResponse.json({ success: true, config });
  } catch (error) {
    console.error('Save Bot Config Error:', error);
    return NextResponse.json(
      { error: 'Failed to save bot config' },
      { status: 500 }
    );
  }
}
