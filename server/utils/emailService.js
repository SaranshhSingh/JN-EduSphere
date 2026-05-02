import nodemailer from 'nodemailer';
import Settings from '../models/Settings.js';

let transporter = null;

/**
 * Get or create email transporter
 */
export const getEmailTransporter = async () => {
  try {
    if (transporter) {
      return transporter;
    }

    // Get email config from Settings
    const settings = await Settings.findById('app_settings');
    const emailUser = settings?.emailUser || process.env.Gmail;
    const emailPassword = settings?.emailPassword || process.env.Password;

    if (!emailUser || !emailPassword) {
      throw new Error('Email credentials not configured');
    }

    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: emailUser,
        pass: emailPassword
      }
    });

    // Verify connection
    await transporter.verify();
    console.log('✅ Email service connected');

    return transporter;
  } catch (error) {
    console.error('Email transporter error:', error);
    throw error;
  }
};

/**
 * Reset transporter (useful when credentials change)
 */
export const resetEmailTransporter = () => {
  transporter = null;
};

/**
 * Send OTP email for registration
 */
export const sendOTPEmail = async (email, otp, name = 'User') => {
  try {
    const transporter = await getEmailTransporter();

    const mailOptions = {
      from: {
        name: 'EduSphere',
        address: process.env.Gmail
      },
      to: email,
      subject: 'Email Verification - EduSphere',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              background-color: #f4f4f4;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 50px auto;
              background-color: #ffffff;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              padding: 30px;
              text-align: center;
              color: white;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
            }
            .content {
              padding: 40px 30px;
              text-align: center;
            }
            .otp-box {
              background-color: #f8f9fa;
              border: 2px dashed #667eea;
              border-radius: 8px;
              padding: 20px;
              margin: 30px 0;
              display: inline-block;
            }
            .otp-code {
              font-size: 36px;
              font-weight: bold;
              color: #667eea;
              letter-spacing: 8px;
              margin: 0;
            }
            .info-text {
              color: #666;
              font-size: 14px;
              margin: 20px 0;
              line-height: 1.6;
            }
            .warning {
              background-color: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              text-align: left;
            }
            .footer {
              background-color: #f8f9fa;
              padding: 20px;
              text-align: center;
              color: #666;
              font-size: 12px;
            }
            .button {
              display: inline-block;
              padding: 12px 30px;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              text-decoration: none;
              border-radius: 25px;
              margin: 20px 0;
              font-weight: bold;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎓 EduSphere</h1>
              <p style="margin: 10px 0 0 0; font-size: 16px;">Email Verification</p>
            </div>
            
            <div class="content">
              <h2>Hello ${name}! 👋</h2>
              <p class="info-text">
                Thank you for registering with EduSphere. To complete your registration, 
                please verify your email address using the OTP below.
              </p>
              
              <div class="otp-box">
                <p style="margin: 0; font-size: 14px; color: #666;">Your OTP Code</p>
                <p class="otp-code">${otp}</p>
              </div>
              
              <p class="info-text">
                Enter this code in the verification screen to activate your account.
              </p>
              
              <div class="warning">
                <strong>⏱️ Important:</strong> This OTP is valid for <strong>10 minutes only</strong>. 
                If you didn't request this code, please ignore this email.
              </div>
              
              <p class="info-text" style="margin-top: 30px;">
                Having trouble? Contact our support team at 
                <a href="mailto:support@edusphere.com" style="color: #667eea;">support@edusphere.com</a>
              </p>
            </div>
            
            <div class="footer">
              <p style="margin: 5px 0;">© 2025 EduSphere. All rights reserved.</p>
              <p style="margin: 5px 0;">This is an automated email, please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ OTP email sent to ${email}`);
    return info;
  } catch (error) {
    console.error('Send OTP email error:', error);
    throw error;
  }
};

/**
 * Send welcome email after successful registration
 */
export const sendWelcomeEmail = async (email, name) => {
  try {
    const transporter = await getEmailTransporter();

    const mailOptions = {
      from: {
        name: 'EduSphere',
        address: process.env.Gmail
      },
      to: email,
      subject: 'Welcome to EduSphere! 🎉',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              background-color: #f4f4f4;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 50px auto;
              background-color: #ffffff;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              padding: 40px 30px;
              text-align: center;
              color: white;
            }
            .content {
              padding: 40px 30px;
            }
            .feature-box {
              background-color: #f8f9fa;
              border-left: 4px solid #667eea;
              padding: 15px;
              margin: 15px 0;
            }
            .button {
              display: inline-block;
              padding: 15px 40px;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              text-decoration: none;
              border-radius: 25px;
              margin: 20px 0;
              font-weight: bold;
            }
            .footer {
              background-color: #f8f9fa;
              padding: 20px;
              text-align: center;
              color: #666;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0; font-size: 32px;">🎓 Welcome to EduSphere!</h1>
              <p style="margin: 10px 0 0 0; font-size: 16px;">Your Learning Journey Starts Here</p>
            </div>
            
            <div class="content">
              <h2>Hello ${name}! 👋</h2>
              <p style="color: #666; line-height: 1.8;">
                We're excited to have you join our community of learners! Your account has been 
                successfully verified and you're all set to explore our courses.
              </p>
              
              <h3 style="color: #667eea; margin-top: 30px;">What's Next? 🚀</h3>
              
              <div class="feature-box">
                <strong>📚 Browse Courses</strong>
                <p style="margin: 5px 0 0 0; color: #666;">
                  Explore hundreds of courses across different categories
                </p>
              </div>
              
              <div class="feature-box">
                <strong>🎥 Live Classes</strong>
                <p style="margin: 5px 0 0 0; color: #666;">
                  Join interactive live sessions with expert instructors
                </p>
              </div>
              
              <div class="feature-box">
                <strong>📝 Test Series</strong>
                <p style="margin: 5px 0 0 0; color: #666;">
                  Practice with comprehensive tests and track your progress
                </p>
              </div>
              
              <div class="feature-box">
                <strong>📄 Study Materials</strong>
                <p style="margin: 5px 0 0 0; color: #666;">
                  Access PDFs, notes, and resources anytime, anywhere
                </p>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" class="button">
                  Start Learning Now
                </a>
              </div>
              
              <p style="color: #666; line-height: 1.8; margin-top: 30px;">
                Need help? Our support team is here for you at 
                <a href="mailto:support@edusphere.com" style="color: #667eea;">support@edusphere.com</a>
              </p>
            </div>
            
            <div class="footer">
              <p style="margin: 5px 0;">© 2025 EduSphere. All rights reserved.</p>
              <p style="margin: 5px 0;">
                <a href="#" style="color: #667eea; text-decoration: none;">Unsubscribe</a> | 
                <a href="#" style="color: #667eea; text-decoration: none;">Privacy Policy</a>
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${email}`);
    return info;
  } catch (error) {
    console.error('Send welcome email error:', error);
    throw error;
  }
};

/**
 * Send payment confirmation email
 */
export const sendPaymentConfirmationEmail = async (email, name, courseName, amount) => {
  try {
    const transporter = await getEmailTransporter();

    const mailOptions = {
      from: {
        name: 'EduSphere',
        address: process.env.Gmail
      },
      to: email,
      subject: `Payment Confirmation - ${courseName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 50px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center; color: white; }
            .content { padding: 40px 30px; }
            .success-icon { font-size: 64px; text-align: center; margin: 20px 0; }
            .details-box { background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0; }
            .footer { background-color: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">✅ Payment Successful!</h1>
            </div>
            <div class="content">
              <div class="success-icon">🎉</div>
              <h2>Hello ${name}!</h2>
              <p style="color: #666; line-height: 1.8;">
                Your payment has been successfully processed and you are now enrolled in the course.
              </p>
              <div class="details-box">
                <p style="margin: 10px 0;"><strong>Course:</strong> ${courseName}</p>
                <p style="margin: 10px 0;"><strong>Amount Paid:</strong> ₹${amount}</p>
                <p style="margin: 10px 0;"><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
              </div>
              <p style="color: #666; line-height: 1.8;">
                You can now access all course materials, videos, and live classes. Happy learning!
              </p>
            </div>
            <div class="footer">
              <p>© 2025 EduSphere. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Payment confirmation email sent to ${email}`);
    return info;
  } catch (error) {
    console.error('Send payment confirmation email error:', error);
    throw error;
  }
};

export default {
  getEmailTransporter,
  resetEmailTransporter,
  sendOTPEmail,
  sendWelcomeEmail,
  sendPaymentConfirmationEmail
};
