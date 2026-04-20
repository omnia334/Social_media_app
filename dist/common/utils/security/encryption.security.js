"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateDecryption = exports.generateEncryption = void 0;
const crypto_1 = __importDefault(require("crypto"));
const exceptions_1 = require("../../exceptions");
const IV_LENGTH = 16;
const ENCRYPTION_SECRET_KEY = Buffer.from("14852369752164951238462158056963");
const generateEncryption = async (plaintext) => {
    const iv = crypto_1.default.randomBytes(IV_LENGTH);
    const cipherIV = crypto_1.default.createCipheriv('aes-256-cbc', ENCRYPTION_SECRET_KEY, iv);
    let cipherText = cipherIV.update(plaintext, 'utf-8', 'hex');
    cipherText += cipherIV.final('hex');
    return `${iv.toString('hex')}:${cipherText}`;
};
exports.generateEncryption = generateEncryption;
const generateDecryption = async (cipherText) => {
    const [iv, encryptedText] = (cipherText.split(":") || []);
    if (!iv || !encryptedText) {
        throw new exceptions_1.BadRequestException("Fail to encrypt");
    }
    const binaryLikeIv = Buffer.from(iv, "hex");
    const decipherIv = crypto_1.default.createDecipheriv("aes-256-cbc", ENCRYPTION_SECRET_KEY, binaryLikeIv);
    let plaintext = decipherIv.update(encryptedText, "hex", "utf-8");
    plaintext += decipherIv.final("utf-8");
    return plaintext;
};
exports.generateDecryption = generateDecryption;
