import nodemailer from "nodemailer";

let transporter;

export const initEmailService = () => {
  if (transporter) return;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.ethereal.email",
    port: Number(process.env.SMTP_PORT) || 587,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  console.log("Email service initialized");
};

export const sendNotificationEmail = async ({ to, subject, html }) => {
  if (!transporter) initEmailService();

  const mailOptions = {
    from: process.env.SMTP_FROM || "noreply@foodapp.com",
    to,
    subject,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}. Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    return info;
  } catch (error) {
    console.error("Failed to send email:", error.message);
    throw error;
  }
};

export const sendVerificationEmail = async (to, verificationToken) => {
  const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5174";
  // The user requested NO EMAIL in the verification URL
  const verificationLink = `${FRONTEND_URL}/verify-email?token=${verificationToken}`;
  
  const html = `
    <h2>Welcome to QuickBite!</h2>
    <p>Please verify your email address by clicking the link below:</p>
    <a href="${verificationLink}" style="display:inline-block;padding:10px 20px;background:#E8334A;color:#fff;text-decoration:none;border-radius:5px;">
      Verify Email
    </a>
    <p>This link will expire in 30 minutes.</p>
    <p>If you did not register for an account, please ignore this email.</p>
  `;

  return sendNotificationEmail({
    to,
    subject: "Verify your email address",
    html
  });
};
