import nodemailer from 'nodemailer';
import { getEmailHtml } from './email-template';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('SMTP credentials not configured. Please add SMTP_USER and SMTP_PASS to your .env file.');
    console.info('Simulated Email to:', to);
    console.info('Subject:', subject);
    console.info('Body:\n', html);
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || '"Celestial Beauty" <noreply@celestialbeauty.com>',
      to,
      subject,
      html,
    });
    console.log('Message sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

export async function sendTemplatedEmail({
  to,
  subject,
  templateOptions,
}: {
  to: string;
  subject: string;
  templateOptions: Parameters<typeof getEmailHtml>[0];
}) {
  const html = getEmailHtml(templateOptions);
  return sendEmail({ to, subject, html });
}
