"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.compareHash = exports.generateHash = void 0;
const config_1 = require("../../../config/config");
const bcrypt_1 = require("bcrypt");
const enums_1 = require("../../enums");
const argon2 = __importStar(require("argon2"));
const generateHash = async ({ plaintext, salt = config_1.SALT_ROUND, algo = enums_1.HashEnum.Bcrypt }) => {
    let hashResult = '';
    switch (algo) {
        case enums_1.HashEnum.Bcrypt:
            hashResult = await (0, bcrypt_1.hash)(plaintext, salt);
            break;
        case enums_1.HashEnum.Argon:
            hashResult = await argon2.hash(plaintext);
            break;
        default:
            hashResult = await (0, bcrypt_1.hash)(plaintext, salt);
            break;
    }
    return hashResult;
};
exports.generateHash = generateHash;
const compareHash = async ({ plaintext, cipherText, algo = enums_1.HashEnum.Bcrypt }) => {
    let match = false;
    switch (algo) {
        case enums_1.HashEnum.Bcrypt:
            match = await (0, bcrypt_1.compare)(plaintext, cipherText);
            break;
        case enums_1.HashEnum.Argon:
            match = await argon2.verify(cipherText, plaintext);
            break;
        default:
            match = await (0, bcrypt_1.compare)(plaintext, cipherText);
            break;
    }
    return match;
};
exports.compareHash = compareHash;
