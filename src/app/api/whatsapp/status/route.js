import { NextResponse } from 'next/server';
import { getUserFromToken } from '@/helpers/auth';
import { whatsappManager } from '@/lib/whatsapp/manager';

export async function GET(request) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const status = await whatsappManager.getSessionStatus(user.userId);
    const qrCode = whatsappManager.getQRCode(user.userId);

    return NextResponse.json({ status, qrCode });
  } catch (error) {
    console.error('WhatsApp Status Error:', error);
    return NextResponse.json({ error: 'Failed to fetch status' }, { status: 500 });
  }
}
