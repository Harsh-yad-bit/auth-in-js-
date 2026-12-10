import nodemailer from "nodemailer";

// Create a transporter using SMTP
var transporter = nodemailer.createTransport({
  host: "sandbox.smtp.mailtrap.io",
  port: 2525,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});


const htmlOtp = (otp) => {
  return `
    <div style="font-family: Arial; padding: 20px;">
      <h2>Email Verification</h2>
      <p>Your verification OTP is:</p>
      <h1 style="letter-spacing: 5px;">${otp}</h1>
      <p>This OTP expires in 10 minutes.</p>
    </div>
  `;
};

const sendMail = async ({ email, data }) => {
  try {
    const info = await transporter.sendMail({
      from: '"Harsh App" <shyam110306@gmail.com>',
      to: email,
      subject: "Email Verification OTP",
      text: `Your verification OTP is ${data}. It expires in 10 minutes.`,
      html: htmlOtp(data)
    });



    return info;
  } catch (error) {
    console.error("Email sending failed:", error);
    throw error;
  }
};
export default sendMail

 