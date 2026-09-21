import { connectRabbitMQ } from "../config/rabbitmq.js";
import { PrismaClient } from "@prisma/client";
import PDFDocument from "pdfkit";
import { v2 as cloudinary } from "cloudinary";
import stream from "stream";
import fs from "fs";
import os from "os";
import path from "path";

const prisma = new PrismaClient();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

export async function startInvoiceWorker() {
  try {
    const { channel } = await connectRabbitMQ();
    
    // Assumes queue is already asserted and bound 
    const QUEUE_NAME = "invoice.queue";
    console.log(`[*] Invoice Worker waiting for messages in ${QUEUE_NAME}.`);

    channel.consume(QUEUE_NAME, async (msg) => {
      if (!msg) return;

      const event = JSON.parse(msg.content.toString());
      const orderId = event.data?.orderId || event.orderId;
      console.log(`[Invoice Worker] Received event: ${event.eventType || event.type} for orderId: ${orderId}`);

      try {
        if (!orderId) throw new Error("No orderId provided in event.");

        // Check if invoice already exists (Idempotency check )
        const existingInvoice = await prisma.invoice.findUnique({
          where: { orderId }
        });
        
        if (existingInvoice && existingInvoice.status === "GENERATED") {
          console.log(`[Invoice Worker] Invoice already exists for order ${orderId}. Skipping.`);
          return channel.ack(msg);
        }

        const order = await prisma.order.findUnique({
          where: { id: orderId },
          include: {
            user: true,
            restaurant: true,
            orderItems: {
              include: {
                menuItem: true
              }
            }
          }
        });

        if (!order) {
          console.error(`[Invoice Worker] Order ${orderId} not found in DB.`);
          return channel.nack(msg, false, false); // Drop it
        }

        // 3. Generate PDF Invoice to public/invoices
        console.log(`[Invoice Worker] Generating PDF for order ${orderId}...`);
        const doc = new PDFDocument({ margin: 50 });
        
        const fileName = `invoice_${orderId}_${Date.now()}.pdf`;
        // Make sure it saves relative to backend root
        const publicFolderPath = path.join(process.cwd(), "public", "invoices");
        
        // Ensure folder exists
        if (!fs.existsSync(publicFolderPath)) {
          fs.mkdirSync(publicFolderPath, { recursive: true });
        }
        
        const filePath = path.join(publicFolderPath, fileName);
        
        const writeStream = fs.createWriteStream(filePath);
        doc.pipe(writeStream);

        generateHeader(doc, order);
        generateCustomerInformation(doc, order);
        generateInvoiceTable(doc, order);
        generateFooter(doc);
        
        doc.end();
        
        // Wait for the PDF to finish writing to disk
        await new Promise((resolve, reject) => {
          writeStream.on('finish', resolve);
          writeStream.on('error', reject);
        });
        
        const backendUrl = process.env.API_URL 
            ? process.env.API_URL.replace('/api/v1', '') 
            : "http://localhost:5000";

        const localPdfUrl = `${backendUrl}/invoices/${fileName}`;

        try {
          // 4. Save Invoice record to DB
          await prisma.invoice.create({
            data: {
              orderId: orderId,
              pdfUrl: localPdfUrl,
              publicId: fileName,
              status: "GENERATED"
            }
          });
          console.log(`[Invoice Worker] Successfully created invoice for order ${orderId}. URL: ${localPdfUrl}`);
          channel.ack(msg);
        } catch (dbError) {
          if (dbError.code === "P2002") {
            console.log(`[Invoice Worker] Invoice already saved by another concurrent process for order ${orderId}.`);
            channel.ack(msg);
          } else {
            console.error("[Invoice Worker] Database Error:", dbError);
            channel.nack(msg, false, true);
          }
        }
                
      } catch (err) {
        console.error("[Invoice Worker] Processing Error:", err);
        // Do not requeue on generic fatal errors to avoid poison messages
        channel.nack(msg, false, false); 
      }
    });

  } catch (error) {
    console.error("[Invoice Worker] Failed to start:", error);
  }
}

// PDF Generation helpers
function generateHeader(doc, order) {
  doc
    .fillColor("#444444")
    .fontSize(20)
    .text("QuickBite Food Delivery", 50, 57)
    .fontSize(10)
    .text("123 Delivery HQ, Food City, IN 400001", 200, 65, { align: "right" })
    .text("support@QuickBite.com", 200, 80, { align: "right" })
    .moveDown();
}

function generateCustomerInformation(doc, order) {
  doc
    .fillColor("#444444")
    .fontSize(20)
    .text("Invoice", 50, 160);

  generateHr(doc, 185);

  const customerInformationTop = 200;

  doc
    .fontSize(10)
    .text("Invoice Number:", 50, customerInformationTop)
    .font("Helvetica-Bold")
    .text(`INV-${order.id.slice(0, 8).toUpperCase()}`, 150, customerInformationTop)
    .font("Helvetica")
    .text("Invoice Date:", 50, customerInformationTop + 15)
    .text(new Date().toLocaleDateString(), 150, customerInformationTop + 15)
    .text("Total Amount:", 50, customerInformationTop + 30)
    .text(
      `Rs. ${order.totalAmount.toFixed(2)}`,
      150,
      customerInformationTop + 30
    )
    .font("Helvetica-Bold")
    .text("Billed To:", 300, customerInformationTop)
    .font("Helvetica")
    .text(order.user.name, 300, customerInformationTop + 15)
    .text(order.user.email, 300, customerInformationTop + 30)
    .text(`Restaurant: ${order.restaurant.name}`, 300, customerInformationTop + 45)
    .moveDown();

  generateHr(doc, 267);
}

function generateInvoiceTable(doc, order) {
  let i;
  const invoiceTableTop = 330;

  doc.font("Helvetica-Bold");
  generateTableRow(
    doc,
    invoiceTableTop,
    "Item",
    "Unit Cost",
    "Quantity",
    "Line Total"
  );
  generateHr(doc, invoiceTableTop + 20);
  doc.font("Helvetica");

  let position = invoiceTableTop + 30;

  order.orderItems.forEach((item, index) => {
    position = invoiceTableTop + 30 + (index * 30);
    const itemName = item.itemName || item.menuItem?.name || "Unknown Item";
    generateTableRow(
      doc,
      position,
      itemName,
      `Rs. ${item.itemPrice.toFixed(2)}`,
      item.quantity,
      `Rs. ${(item.itemPrice * item.quantity).toFixed(2)}`
    );
    generateHr(doc, position + 20);
  });

  const subtotalPosition = position + 40;
  generateTableRow(doc, subtotalPosition, "", "", "Subtotal", `Rs. ${order.subtotal.toFixed(2)}`);

  const deliveryFeePosition = subtotalPosition + 20;
  generateTableRow(doc, deliveryFeePosition, "", "", "Delivery Fee", `Rs. ${order.deliveryFee.toFixed(2)}`);

  const taxPosition = deliveryFeePosition + 20;
  generateTableRow(doc, taxPosition, "", "", "Tax", `Rs. ${order.taxAmount.toFixed(2)}`);

  const duePosition = taxPosition + 25;
  doc.font("Helvetica-Bold");
  generateTableRow(doc, duePosition, "", "", "Total Due", `Rs. ${order.totalAmount.toFixed(2)}`);
  doc.font("Helvetica");
}

function generateFooter(doc) {
  doc
    .fontSize(10)
    .text(
      "Payment is due within 15 days. Thank you for your business.",
      50,
      700,
      { align: "center", width: 500 }
    );
}

function generateTableRow(doc, y, item, unitCost, quantity, lineTotal) {
  doc
    .fontSize(10)
    .text(item, 50, y)
    .text(unitCost, 280, y, { width: 90, align: "right" })
    .text(quantity, 370, y, { width: 90, align: "right" })
    .text(lineTotal, 0, y, { align: "right" });
}

function generateHr(doc, y) {
  doc
    .strokeColor("#aaaaaa")
    .lineWidth(1)
    .moveTo(50, y)
    .lineTo(550, y)
    .stroke();
}
