
'use server';

import { z } from 'zod';
import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import { findUserByEmail } from '@/lib/auth';
import type { User } from '@/lib/types';
import { getSecrets } from '@/lib/secrets';

const FROM_EMAIL = 'Engineering Hub <onboarding@resend.dev>';

// --- Contact Form ---
const contactSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().email('Invalid email address.'),
  subject: z.string().min(1, 'Subject is required.'),
  message: z.string().min(1, 'Message is required.'),
});

export async function submitContactForm(formData: {
    name: string;
    email: string;
    subject:string;
    message: string;
}) {
    const parsed = contactSchema.safeParse(formData);

    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.errors.map(e => e.message).join(' '),
        };
    }

    const { name, email, subject, message } = parsed.data;

    try {
        const secrets = await getSecrets();
        const resendApiKey = secrets.resendApiKey;
        const adminEmail = secrets.nodemailer?.emailUser;

        if (!resendApiKey || resendApiKey === 're_12345678_abcdefghijklmnopqrstuvwxyz') {
            console.error('Resend API key is missing or is a placeholder in secrets.json.');
            return {
                success: false,
                error: 'The mail server is not configured. Please contact the administrator.',
            };
        }

        if (!adminEmail) {
            return {
                success: false,
                error: 'Admin email is not configured in the settings. Cannot send message.',
            };
        }
        
        const resend = new Resend(resendApiKey);

        const { data, error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: [adminEmail],
            subject: `New Contact Form Message: ${subject}`,
            reply_to: email,
            html: `
                <p>You have received a new message from the Engineering Hub contact form.</p>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Subject:</strong> ${subject}</p>
                <p><strong>Message:</strong></p>
                <p>${message}</p>
            `,
        });

        if (error) {
            console.error('Resend Error:', JSON.stringify(error, null, 2));
            return {
                success: false,
                error: 'There was a problem sending your message. Please try again later.',
            };
        }

        return { success: true };

    } catch (e: unknown) {
        console.error('Email sending failed unexpectedly:', JSON.stringify(e, null, 2));
        let errorMessage = 'An unexpected error occurred. Please try again.';
        if (e && typeof e === 'object' && 'message' in e) {
            errorMessage = e.message as string;
        }
        
        return {
            success: false,
            error: errorMessage,
        };
    }
}


// --- Forgot Password & Recover Quiz ID ---
const emailSchema = z.string().email('Invalid email address.');

async function createTransporter() {
    const secrets = await getSecrets();
    const { emailUser, emailPassword } = secrets.nodemailer || {};

    if (!emailUser || !emailPassword) {
        throw new Error('Nodemailer credentials are not configured in the admin panel.');
    }

    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: emailUser,
            pass: emailPassword,
        },
    });
}

export async function sendPasswordResetCode(email: string, allUsers: User[]) {
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) {
        return { success: false, error: 'Invalid email address.' };
    }
    
    const user = findUserByEmail(email, allUsers);

    if (!user) {
        console.log(`Password reset requested for non-existent user: ${email}`);
        return { success: true, code: 'NO_USER' }; 
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    try {
        const transporter = await createTransporter();
        const secrets = await getSecrets();

        const mailOptions = {
            from: secrets.nodemailer?.emailUser,
            to: user.email,
            subject: 'Your Password Reset Code for Engineering Hub',
            html: `
                <p>Hi ${user.fullName},</p>
                <p>You requested to reset your password. Use the verification code below to proceed.</p>
                <h2 style="font-size: 24px; text-align: center; letter-spacing: 4px; margin: 20px 0;">${code}</h2>
                <p>If you did not request this, you can safely ignore this email.</p>
                <p>Thanks,</p>
                <p>The Engineering Hub Team</p>
            `,
        };
        
        await transporter.sendMail(mailOptions);
        return { success: true, code: code }; 
    } catch (error) {
        console.error('Nodemailer error:', error);
        return { success: false, error: 'Failed to send verification email. Please check server configuration.' };
    }
}


export async function sendQuizIdByEmail(email: string, allUsers: User[]) {
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) {
        return { success: false, error: 'Invalid email address.' };
    }

    const user = findUserByEmail(email, allUsers);

    if (!user) {
        console.log(`Quiz ID recovery requested for non-existent user: ${email}`);
        return { success: true };
    }
    
    try {
        const transporter = await createTransporter();
        const secrets = await getSecrets();

        const mailOptions = {
            from: secrets.nodemailer?.emailUser,
            to: user.email,
            subject: 'Your Engineering Hub Quiz ID',
            html: `
                <p>Hi ${user.fullName},</p>
                <p>You requested to recover your Quiz ID for Engineering Hub.</p>
                <p>Your Quiz ID is:</p>
                <h2 style="font-size: 24px; text-align: center; letter-spacing: 4px; margin: 20px 0;">${user.quizId}</h2>
                <p>You can use this ID to log in to the Loksewa section.</p>
                <p>Thanks,</p>
                <p>The Engineering Hub Team</p>
            `,
        };

        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error) {
        console.error('Nodemailer error sending Quiz ID:', error);
        return { success: false, error: 'Failed to send recovery email. Please try again later.' };
    }
}

// --- Newsletter Subscription ---
const newsletterSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
});

export async function subscribeToNewsletter(formData: { email: string; }) {
  const parsed = newsletterSchema.safeParse(formData);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0].message,
    };
  }

  const { email } = parsed.data;

  try {
      const transporter = await createTransporter();
      const secrets = await getSecrets();

      const mailOptions = {
          from: secrets.nodemailer?.emailUser,
          to: email,
          subject: 'Welcome to the Engineering Hub Newsletter!',
          html: `
              <h1>Welcome!</h1>
              <p>Thank you for subscribing to the Engineering Hub newsletter.</p>
              <p>You'll now receive the latest news, resources, and updates directly in your inbox.</p>
              <p>Best,</p>
              <p>The Engineering Hub Team</p>
          `,
      };

      await transporter.sendMail(mailOptions);
      return { success: true };
  } catch (error) {
      console.error('Nodemailer error sending newsletter welcome:', error);
      return { success: false, error: 'There was a problem processing your subscription. Please try again.' };
  }
}
