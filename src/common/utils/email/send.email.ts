import nodemailer from "nodemailer";
import Mail from "nodemailer/lib/mailer/index.js";
import { APPLICATION_NAME, EMAIL_PASS, EMAIL_USER } from "../../../config/config";


export const sendEmail = async ({to,cc,bcc,subject,html,attachments=[]}: Mail.Options) : Promise<void> =>{

const transporter = nodemailer.createTransport({
  service:"gmail",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
  tls:{
    rejectUnauthorized:false
  }
});
  const info = await transporter.sendMail({
    to,
    cc,
    bcc,
    subject,
    attachments,
    html,
    from: `"${APPLICATION_NAME}" <${EMAIL_USER}>`,
  });
  console.log("Message sent:", info.messageId);
}