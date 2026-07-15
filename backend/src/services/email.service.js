import fs from 'fs/promises';
import path from 'path';
import nodemailer from 'nodemailer';
import config from '../config/index.js';
import logger from '../utils/logger.js';

const templatesDir = path.resolve('src/templates/emails');

const loadTemplate = async (name, variables = {}) => {
  const filePath = path.join(templatesDir, `${name}.html`);
  let html = await fs.readFile(filePath, 'utf-8');

  Object.entries(variables).forEach(([key, value]) => {
    html = html.replaceAll(`{{${key}}}`, String(value ?? ''));
  });

  return html;
};

class EmailService {
  constructor() {
    this.transporter = null;
  }

  getTransporter() {
    if (this.transporter) return this.transporter;

    // MailHog and local SMTP relays often need no auth
    this.transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: config.smtp.username
        ? {
            user: config.smtp.username,
            pass: config.smtp.password,
          }
        : undefined,
      tls: {
        rejectUnauthorized: false,
      },
    });

    return this.transporter;
  }

  async send({ to, subject, html, text }) {
    try {
      // Only require host — username optional (MailHog / local relay)
      if (!config.smtp.host) {
        logger.warn('SMTP_HOST not configured — email skipped', { to, subject });
        return { skipped: true };
      }

      const info = await this.getTransporter().sendMail({
        from: config.smtp.from,
        to,
        subject,
        html,
        text,
      });

      logger.info('Email sent', { to, subject, messageId: info.messageId });
      return info;
    } catch (error) {
      logger.error('Email send failed', { to, subject, error: error.message });
      throw error;
    }
  }

  /** Combined welcome + email verification (single registration email). */
  async sendWelcomeVerification({ to, name, token }) {
    const verifyUrl = `${config.clientUrl}/verify-email?token=${token}`;
    const html = await loadTemplate('welcome', {
      name,
      appName: config.appName,
      clientUrl: config.clientUrl,
      verifyUrl,
    });
    return this.send({
      to,
      subject: `Welcome to ${config.appName} — verify your email`,
      html,
      text: `Welcome ${name}! Verify your email to continue: ${verifyUrl}`,
    });
  }

  async sendVerification({ to, name, token }) {
    return this.sendWelcomeVerification({ to, name, token });
  }

  async sendPasswordReset({ to, name, token }) {
    const resetUrl = `${config.clientUrl}/reset-password?token=${token}`;
    const html = await loadTemplate('reset-password', {
      name,
      appName: config.appName,
      resetUrl,
    });
    return this.send({
      to,
      subject: `Reset your ${config.appName} password`,
      html,
      text: `Reset password: ${resetUrl}`,
    });
  }

  async sendOtp({ to, name, otp }) {
    const html = await loadTemplate('otp', {
      name,
      appName: config.appName,
      otp,
    });
    return this.send({
      to,
      subject: `Your ${config.appName} verification code`,
      html,
      text: `Your OTP is ${otp}`,
    });
  }
}

export default new EmailService();
