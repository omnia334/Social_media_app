"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisClient = exports.redisConnection = void 0;
const redis_1 = require("redis");
const config_1 = require("../config/config");
class RedisConnection {
    static instance;
    client;
    constructor() {
        this.client = (0, redis_1.createClient)({
            url: config_1.REDIS_URI,
        });
        this.client.on("error", (err) => {
            console.error("Redis Error:", err);
        });
    }
    static getInstance() {
        if (!RedisConnection.instance) {
            RedisConnection.instance = new RedisConnection();
        }
        return RedisConnection.instance;
    }
    async connect() {
        if (!this.client.isOpen) {
            await this.client.connect();
            console.log("✅ Redis connected");
        }
    }
    async disconnect() {
        await this.client.disconnect();
    }
}
exports.redisConnection = RedisConnection.getInstance();
exports.redisClient = exports.redisConnection.client;
