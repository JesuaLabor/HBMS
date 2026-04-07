import PDFDocument from 'pdfkit';
import { cloudinary } from '../config/cloudinary';
import { prisma } from '../config/prisma';
import { PassThrough } from 'stream';

export class InvoiceService {
  static async generate(paymentId: string) {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { 
        tenant: { 
          include: { 
            user: { select: { name: true, email: true } },
            room: { select: { roomNumber: true } }
          }
        }
      }
    });

    if (!payment || !payment.tenant) throw new Error('Payment not found');

    const doc = new PDFDocument({ margin: 50 });
    const stream = new PassThrough();

    // ── PDF CONTENT ──────────────────────────────────────────────────────────
    doc.fillColor('#6366f1').fontSize(24).text('HBMS INVOICE', { align: 'right' });
    doc.fillColor('#444444').fontSize(10).text('Rental Payment Request', { align: 'right' });
    doc.moveDown();

    doc.strokeColor('#eeeeee').lineWidth(1).moveTo(50, 100).lineTo(550, 100).stroke();
    doc.moveDown(2);

    doc.fillColor('#000000').fontSize(12).font('Helvetica-Bold').text('Bill To:');
    doc.font('Helvetica').fontSize(10).text(payment.tenant.user.name);
    doc.text(payment.tenant.user.email);
    doc.moveDown();

    doc.font('Helvetica-Bold').text('Property Details:');
    doc.font('Helvetica').text(`Room: ${payment.tenant.room.roomNumber}`);
    doc.moveDown(2);

    // Table Header
    const tableTop = 250;
    doc.font('Helvetica-Bold').fontSize(10);
    doc.text('Description', 50, tableTop);
    doc.text('Due Date', 250, tableTop);
    doc.text('Status', 350, tableTop);
    doc.text('Amount', 450, tableTop, { align: 'right' });

    doc.strokeColor('#eeeeee').lineWidth(1).moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

    // Table Row
    const rowTop = tableTop + 30;
    doc.font('Helvetica').fontSize(10);
    doc.text('Monthly Rent Payment', 50, rowTop);
    doc.text(new Date(payment.dueDate).toLocaleDateString(), 250, rowTop);
    doc.text(payment.status, 350, rowTop);
    doc.text(`PHP ${payment.amount.toLocaleString()}`, 450, rowTop, { align: 'right' });

    doc.moveDown(5);
    doc.fillColor('#6366f1').font('Helvetica-Bold').fontSize(16).text(`TOTAL DUE: PHP ${payment.amount.toLocaleString()}`, { align: 'right' });
    
    doc.moveDown(2);
    doc.fillColor('#999999').fontSize(8).text('Please settle this invoice by the due date to avoid penalties.', { align: 'center' });
    doc.text(`Invoice ID: ${payment.id}`, { align: 'center' });

    doc.end();
    // ─────────────────────────────────────────────────────────────────────────

    // Upload to Cloudinary via Stream
    const uploadPromise = new Promise<{ secure_url: string }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'hbms/invoices', resource_type: 'raw', public_id: `invoice_${paymentId}`, format: 'pdf' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result as any);
        }
      );
      stream.pipe(uploadStream);
    });

    doc.pipe(stream);
    const result = await uploadPromise;

    return result.secure_url;
  }
}
