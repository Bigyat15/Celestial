import nodemailer from "nodemailer";
import { getEmailHtml } from "./email-template";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendPasswordResetEmail = async (email: string, resetUrl: string) => {
  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Reset Your Password - Celestial Beauty",
    html: getEmailHtml({
      title: "Celestial Beauty",
      previewText: "You requested a password reset for your account.",
      content: `You requested a password reset for your account. Please click the button below to set a new password:`,
      button: {
        text: "Reset Password",
        url: resetUrl,
      },
      disclaimer: "Disclaimer: This link will expire in 1 hour. If you did not request this, please ignore this email.",
    }),
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: " + info.response);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};
