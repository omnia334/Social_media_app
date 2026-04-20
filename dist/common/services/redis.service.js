"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteOTP = exports.getOTP = exports.setOTP = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
const redis = new ioredis_1.default();
const setOTP = async (key, value) => {
    await redis.set(key, value, "EX", 300);
};
exports.setOTP = setOTP;
const getOTP = async (key) => {
    return await redis.get(key);
};
exports.getOTP = getOTP;
const deleteOTP = async (key) => {
    await redis.del(key);
};
exports.deleteOTP = deleteOTP;
