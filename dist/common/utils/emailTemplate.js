"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailTemplate = void 0;
const emailTemplate = (otp) => {
    return `
    <h2>Your OTP Code</h2>
    <h1>${otp}</h1>
  `;
};
exports.emailTemplate = emailTemplate;
