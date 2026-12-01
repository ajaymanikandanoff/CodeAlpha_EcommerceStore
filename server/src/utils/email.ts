import nodemailer from 'nodemailer';
import { config } from '../config.js';

export const sendOrderConfirmation = async (to: string, orderId: string, total: number) => {
  const { host, port, secure, user, pass, from } = config.smtp;
  if (!host || !user || !pass) return;
  try {
    const transporter = nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
    await transporter.sendMail({
      from,
      to,
      subject: `Order Confirmation ${orderId}`,
      text: `Thank you for your order ${orderId}. Total: $${total.toFixed(2)}.`,
    });
  } catch (err) {
    if (config.nodeEnv !== 'test') console.error('Email send failed:', err);
  }
};
