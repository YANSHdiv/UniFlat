import nodemailer from 'nodemailer';

/**
 * Pre-configured Nodemailer transporter (SMTP).
 * Reads SMTP_* env vars.
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Send a verification email to a newly registered user.
 *
 * @param {string} to    - Recipient email address
 * @param {string} token - Unique verification token
 * @returns {Promise<void>}
 */
export const sendVerificationEmail = async (to, token) => {
  const verifyUrl = `${process.env.VERIFY_EMAIL_URL}/${token}`;

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'UniFlat <noreply@uniflat.com>',
    to,
    subject: 'Verify your UniFlat account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4F46E5;">Welcome to UniFlat! 🏠</h2>
        <p>Thanks for signing up. Please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${verifyUrl}"
             style="background-color: #4F46E5; color: white; padding: 14px 28px;
                    text-decoration: none; border-radius: 8px; font-weight: bold;">
            Verify Email
          </a>
        </div>
        <p style="color: #666; font-size: 14px;">
          Or copy and paste this link in your browser:<br/>
          <a href="${verifyUrl}">${verifyUrl}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
        <p style="color: #999; font-size: 12px;">
          If you didn't create a UniFlat account, please ignore this email.
        </p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

export default transporter;
