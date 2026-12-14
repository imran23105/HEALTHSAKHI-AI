import nodemailer from "nodemailer";
import logger from "../utils/logger.js";

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/**
 * Sends a transactional email when SMTP credentials are configured.
 * Returns { sent: false, configured: false } when SMTP is unconfigured.
 */
export const sendTransactionalEmail = async ({ to, subject, text, html }) => {
  if (!isSmtpConfigured()) {
    logger.info("SMTP is not configured; email delivery skipped", { to, subject });
    return { sent: false, configured: false };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });

  return { sent: true, configured: true, messageId: info.messageId };
};
