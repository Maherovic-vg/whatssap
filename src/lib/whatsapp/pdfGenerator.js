import PDFDocument from 'pdfkit';
import { prisma } from '@/helpers/db';

export async function generateCataloguePDF(userId) {
  return new Promise(async (resolve, reject) => {
    try {
      const catalogue = await prisma.catalogue.findFirst({
        where: { userId },
        orderBy: { updatedAt: 'desc' }
      });

      if (!catalogue) {
        return resolve(null);
      }

      // Fetch products
      const productIds = catalogue.productIds || [];
      const products = await prisma.product.findMany({
        where: { id: { in: productIds } }
      });

      // Initialize PDFKit
      const doc = new PDFDocument({ margin: 50 });
      let buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // Draw Background
      doc.rect(0, 0, doc.page.width, doc.page.height)
         .fill(catalogue.bgColor);

      // Title
      doc.fillColor(catalogue.textColor)
         .fontSize(30)
         .font('Helvetica-Bold')
         .text(catalogue.name, { align: 'center' });
      
      doc.moveDown(2);

      // Add Products
      products.forEach((product, idx) => {
        // Draw a neat box for each product
        const y = doc.y;
        
        // Add new page if too low
        if (y > doc.page.height - 150) {
          doc.addPage();
          doc.rect(0, 0, doc.page.width, doc.page.height).fill(catalogue.bgColor);
          doc.moveDown();
        }

        doc.fillColor(catalogue.accentColor)
           .fontSize(18)
           .text(product.name);
        
        doc.fillColor(catalogue.textColor)
           .fontSize(14)
           .text(`Price: $${product.price}`);
        
        if (product.description) {
          doc.fontSize(12).text(product.description);
        }
        
        doc.moveDown();
        
        // Separator line
        doc.moveTo(50, doc.y)
           .lineTo(doc.page.width - 50, doc.y)
           .stroke(catalogue.accentColor);
        
        doc.moveDown();
      });

      doc.end();

    } catch (error) {
      console.error("PDF Generation Error:", error);
      reject(error);
    }
  });
}
