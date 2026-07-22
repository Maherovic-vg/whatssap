import { NextResponse } from 'next/server';
import { getUserFromToken } from '@/helpers/auth';
import { whatsappManager } from '@/lib/whatsapp/manager';

export async function POST(request) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fire and forget connection to let it run in the background
    whatsappManager.connect(user.userId).catch(console.error);

    return NextResponse.json({ success: true, message: 'Connection initiated' });
  } catch (error) {
    console.error('WhatsApp Connect Error:', error);
    return NextResponse.json({ error: 'Failed to initiate connection' }, { status: 500 });
  }
}
