"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailService = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
class EmailService {
    transporter = nodemailer_1.default.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        tls: {
            rejectUnauthorized: false,
        },
    });
    async sendOTP(email, otp) {
        await this.transporter.sendMail({
            from: `"Auth System" <${process.env.EMAIL_USER}>`,
            to: "email",
            subject: "Your OTP Code",
        });
    }
}
exports.emailService = new EmailService();
