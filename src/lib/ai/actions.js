import { prisma } from '@/helpers/db';

export async function fetchContextForIntent(intent, entities, userId) {
  let contextData = {};

  switch (intent) {
    case 'PRODUCT_SEARCH':
      if (entities.product_name) {
        // Simple search on DB
        const products = await prisma.product.findMany({
          where: {
            userId,
            name: { contains: entities.product_name, mode: 'insensitive' }
          },
          take: 3
        });
        contextData.foundProducts = products.map(p => ({
          name: p.name,
          price: p.price,
          status: p.status
        }));
      }
      break;

    case 'STORE_INFO':
      const store = await prisma.store.findUnique({ where: { userId } });
      if (store) {
        contextData.storeInfo = {
          address: store.address,
          city: store.city,
          phone: store.phoneNumber
        };
      }
      break;

    case 'ORDER_FLOW':
      const tariffs = await prisma.deliveryTariff.findMany({ where: { userId } });
      contextData.deliveryTariffs = tariffs.map(t => ({
        city: t.city,
        price: t.price,
        duration: t.duration
      }));
      break;

    case 'TRACKING':
      if (entities.tracking_number) {
        const order = await prisma.order.findUnique({
          where: { trackingNumber: entities.tracking_number }
        });
        if (order) {
          contextData.orderStatus = {
            trackingNumber: order.trackingNumber,
            status: order.status,
            city: order.shippingCity
          };
        }
      }
      break;
  }

  return contextData;
}
