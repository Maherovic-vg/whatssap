import { NextResponse } from 'next/server';
import { getUserFromToken } from '@/helpers/auth';
import { whatsappManager } from '@/lib/whatsapp/manager';

export async function POST(request) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await whatsappManager.disconnect(user.userId);

    return NextResponse.json({ success: true, message: 'Disconnected' });
  } catch (error) {
    console.error('WhatsApp Disconnect Error:', error);
    return NextResponse.json({ error: 'Failed to disconnect' }, { status: 500 });
  }
}
