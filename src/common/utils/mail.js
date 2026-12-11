import nodemailer from "nodemailer";

// Create a transporter using SMTP
var transporter = nodemailer.createTransport({
  host: "sandbox.smtp.mailtrap.io",
  port: 2525,
  auth: {
    user: "580b2b8191c320",
    pass:"84bb27977e9b83"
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

const htmlOAuthCredentials = ({ clientId, clientSecret, clientName }) => {
  return `
    <div style="
      font-family: Arial, sans-serif;
      max-width: 600px;
      margin: auto;
      padding: 25px;
      background: #f8fafc;
      border-radius: 10px;
      color: #1e293b;
    ">

      <h2 style="color: #2563eb;">
        OAuth Application Credentials
      </h2>

      <p>Hello ${clientName || "Developer"},</p>

      <p>
        Your OAuth application has been successfully created.
        Below are your application credentials.
      </p>

      <div style="
        background: #ffffff;
        padding: 18px;
        border-radius: 8px;
        margin: 20px 0;
      ">

        <p><strong>Client ID</strong></p>
        <div style="
          background: #f1f5f9;
          padding: 12px;
          word-break: break-all;
        ">
          ${clientId}
        </div>

        <p><strong>Client Secret</strong></p>
        <div style="
          background: #f1f5f9;
          padding: 12px;
          word-break: break-all;
        ">
          ${clientSecret}
        </div>

      </div>

      <p style="color: #dc2626;">
        <strong>Security Warning:</strong>
        Never share your Client Secret or expose it
        in frontend JavaScript or public repositories.
      </p>

      <p>
        Regards,<br/>
        Harsh App Team
      </p>

    </div>
  `;
};

const sendOAuthCredentials = async ({
  email,
  clientId,
  clientSecret,
  clientName
}) => {
  try {
    const info = await transporter.sendMail({
      from: '"Harsh App" <shyam110306@gmail.com>',
      to: email,
      subject: "Your OAuth Application Credentials",

      text: `
        Your OAuth application has been created.

        Client ID: ${clientId}
        Client Secret: ${clientSecret}

        Keep your Client Secret confidential.
      `,

      html: htmlOAuthCredentials({
        clientId,
        clientSecret,
        clientName
      })
    });

    return info;

  } catch (error) {
    console.error("OAuth credentials email failed:", error);
    throw error;
  }
};

export  {sendOAuthCredentials,sendMail}




 