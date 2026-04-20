"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisService = exports.RedisService = void 0;
const redis_1 = require("redis");
const config_1 = require("../../config/config");
const email_enum_1 = require("../enums/email.enum");
class RedisService {
    client;
    constructor() {
        this.client = (0, redis_1.createClient)({ url: config_1.REDIS_URI });
        this.handleEvents();
    }
    handleEvents() {
        this.client.on("error", (error) => console.log(`Redis error: ${error}`));
        this.client.on("connect", () => console.log("Redis connected"));
        this.client.on("ready", () => console.log("Redis ready"));
    }
    async connect() {
        await this.client.connect();
    }
    baseRevokeTokenKey(userId) {
        return `user::RevokeToken::${userId}`;
    }
    revokeTokenKey({ userId, jti, }) {
        return `${this.baseRevokeTokenKey(userId)}:${jti}`;
    }
    otpKey({ email, subject = email_enum_1.EmailEnum.ConfirmEmail, }) {
        return `OTP::User::${email}::${subject}`;
    }
    maxTrialOtpKey({ email, subject = email_enum_1.EmailEnum.ConfirmEmail, }) {
        return `${this.otpKey({ email, subject })}::MaxTrial`;
    }
    blockOtpKey({ email, subject = email_enum_1.EmailEnum.ConfirmEmail, }) {
        return `${this.otpKey({ email, subject })}::Block`;
    }
    userByIdKey(userId) {
        return `USER::ID::${userId}`;
    }
    userByEmailKey(email) {
        return `USER::EMAIL::${email}`;
    }
    resetPasswordKey(userId) {
        return `RESET_PASSWORD::${userId}`;
    }
    async set({ key, value, ttl, }) {
        const data = typeof value === "string" ? value : JSON.stringify(value);
        if (ttl) {
            await this.client.set(key, data, { EX: ttl });
        }
        else {
            await this.client.set(key, data);
        }
    }
    async get(key) {
        const data = await this.client.get(key);
        if (!data)
            return null;
        try {
            return JSON.parse(data);
        }
        catch {
            return data;
        }
    }
    async mGet(keys) {
        return await this.client.mGet(keys);
    }
    async update({ key, value, ttl, }) {
        const exists = await this.client.exists(key);
        if (!exists)
            return false;
        await this.set({
            key,
            value,
            ...(ttl !== undefined && { ttl }),
        });
        return true;
    }
    async deleteKey(keys) {
        if (!keys)
            return 0;
        return await this.client.del(keys);
    }
    async deleteByPrefix(prefix) {
        const keys = await this.client.keys(`${prefix}*`);
        if (keys.length) {
            await this.client.del(keys);
        }
    }
    async exists(key) {
        return await this.client.exists(key);
    }
    async keys(prefix) {
        return await this.client.keys(`${prefix}*`);
    }
    async incr(key) {
        return await this.client.incr(key);
    }
    async expire({ key, ttl, }) {
        return (await this.client.expire(key, ttl)) === 1;
    }
    async ttl(key) {
        return await this.client.ttl(key);
    }
    async cacheUserById(userId, user, ttl = 3600) {
        await this.set({
            key: this.userByIdKey(userId),
            value: user,
            ttl,
        });
    }
    async cacheUserByEmail(email, user, ttl = 3600) {
        await this.set({
            key: this.userByEmailKey(email),
            value: user,
            ttl,
        });
    }
    async getUserById(userId) {
        return await this.get(this.userByIdKey(userId));
    }
    async getUserByEmail(email) {
        return await this.get(this.userByEmailKey(email));
    }
    async setResetPasswordToken(userId, token, ttl = 900) {
        await this.set({
            key: this.resetPasswordKey(userId),
            value: token,
            ttl,
        });
    }
    async getResetPasswordToken(userId) {
        return await this.get(this.resetPasswordKey(userId));
    }
    async deleteResetPasswordToken(userId) {
        await this.deleteKey(this.resetPasswordKey(userId));
    }
    async allKeysByPrefix(baseKey) {
        return await this.client.keys(`${baseKey}*`);
    }
}
exports.RedisService = RedisService;
exports.redisService = new RedisService();
