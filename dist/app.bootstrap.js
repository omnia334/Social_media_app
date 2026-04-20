"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrap = void 0;
const express_1 = __importDefault(require("express"));
const modules_1 = require("./modules");
const cors_1 = __importDefault(require("cors"));
const middleware_1 = require("./middleware");
const connection_DB_1 = require("./DB/connection.DB");
const config_1 = require("./config/config");
const redis_connection_1 = require("./DB/redis.connection");
const user_1 = require("./modules/user");
const service_1 = require("./common/service");
const bootstrap = async () => {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)(), express_1.default.json());
    app.get("/", (req, res, next) => {
        res.send("Hello World!");
    });
    await (0, connection_DB_1.connectDB)();
    await redis_connection_1.redisConnection.connect();
    await service_1.redisService.connect();
    console.log(redis_connection_1.redisConnection.client.isOpen);
    app.use("/auth", modules_1.authRouter);
    app.use("/user", user_1.userRouter);
    app.use('/*dummy', (req, res, next) => {
        res.status(404).json({ message: "Not Found" });
    });
    app.use(middleware_1.globalErrorHandler);
    app.listen(config_1.PORT, () => {
        console.log(`Server is running on port ${config_1.PORT}`);
    });
};
exports.bootstrap = bootstrap;
