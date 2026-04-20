"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNumberOtp = void 0;
const createNumberOtp = () => {
    return String(Math.floor(100000 + Math.random() * 900000));
};
exports.createNumberOtp = createNumberOtp;
