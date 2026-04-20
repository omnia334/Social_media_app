"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.compare = exports.hash = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const hash = ({ plainText }) => {
    return bcrypt_1.default.hashSync(plainText, 10);
};
exports.hash = hash;
const compare = ({ plainText, hashValue }) => {
    return bcrypt_1.default.compareSync(plainText, hashValue);
};
exports.compare = compare;
