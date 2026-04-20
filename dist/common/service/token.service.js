"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../../config/config");
const enums_1 = require("../enums");
const exceptions_1 = require("../exceptions");
const redis_service_1 = require("./redis.service");
const user_repository_1 = require("../../DB/repository/user.repository");
const node_crypto_1 = require("node:crypto");
const model_1 = require("../../DB/model");
class TokenService {
    useRepository;
    redis;
    constructor() {
        this.useRepository = new user_repository_1.UserRepository(model_1.UserModel);
        this.redis = redis_service_1.redisService;
    }
    async sign({ payload, secret = config_1.USER_TOKEN_SECRET_KEY, options, }) {
        return jsonwebtoken_1.default.sign(payload, secret, options);
    }
    async verify({ token, secret = config_1.USER_TOKEN_SECRET_KEY, }) {
        return jsonwebtoken_1.default.verify(token, secret);
    }
    async detectSignaturesLevel(level) {
        if (level === enums_1.RoleEnum.ADMIN) {
            return {
                accessSignature: config_1.SYSTEM_TOKEN_SECRET_KEY,
                refreshSignature: config_1.SYSTEM_TOKEN_SECRET_KEY,
            };
        }
        return {
            accessSignature: config_1.USER_TOKEN_SECRET_KEY,
            refreshSignature: config_1.USER_TOKEN_SECRET_KEY,
        };
    }
    async getTokenSignature({ tokenType, level, }) {
        const { accessSignature, refreshSignature } = await this.detectSignaturesLevel(level);
        return tokenType === enums_1.TokenTypeEnum.REFRESH
            ? refreshSignature
            : accessSignature;
    }
    async decodeToken({ token, tokenType = enums_1.TokenTypeEnum.ACCESS, }) {
        const decoded = jsonwebtoken_1.default.decode(token);
        if (!decoded?.aud || !Array.isArray(decoded.aud)) {
            throw new exceptions_1.BadRequestException("Missing or invalid token audience");
        }
        const [tokenApproach, level] = decoded.aud;
        if (tokenApproach !== tokenType) {
            throw new exceptions_1.ConflictException(`Expected ${tokenType} but got ${tokenApproach}`);
        }
        if (decoded.jti) {
            const isRevoked = await this.redis.get(this.redis.revokeTokenKey({
                userId: decoded.sub,
                jti: decoded.jti,
            }));
            if (isRevoked) {
                throw new exceptions_1.UnauthorizedException("Invalid login session");
            }
        }
        const secret = await this.getTokenSignature({
            tokenType: tokenApproach,
            level: level,
        });
        const verified = jsonwebtoken_1.default.verify(token, secret);
        const user = await this.useRepository.findOne({
            filter: { _id: verified.sub },
        });
        if (!user) {
            throw new exceptions_1.NotFoundException("Account not found");
        }
        if (!decoded.iat) {
            throw new exceptions_1.UnauthorizedException("Invalid token: missing iat");
        }
        if (user.changeCredentialsTime &&
            user.changeCredentialsTime.getTime() >= decoded.iat * 1000) {
            throw new exceptions_1.UnauthorizedException("Session expired");
        }
        return { user, decoded };
    }
    async createLoginCredentials(user, issuer) {
        const { accessSignature, refreshSignature } = await this.detectSignaturesLevel(user.role);
        const jwtId = (0, node_crypto_1.randomUUID)();
        const access_token = await this.sign({
            payload: { sub: user._id.toString() },
            secret: accessSignature,
            options: {
                issuer,
                audience: [enums_1.TokenTypeEnum.ACCESS, user.role],
                expiresIn: config_1.ACCESS_TOKEN_EXPIRE_IN,
                jwtid: jwtId,
            },
        });
        const refresh_token = await this.sign({
            payload: { sub: user._id.toString() },
            secret: refreshSignature,
            options: {
                issuer,
                audience: [enums_1.TokenTypeEnum.REFRESH, user.role],
                expiresIn: config_1.REFRESH_TOKEN_EXPIRE_IN,
                jwtid: jwtId,
            },
        });
        return { access_token, refresh_token };
    }
    async createRevokeToken({ userId, jti, ttl, }) {
        await this.redis.set({
            key: this.redis.revokeTokenKey({
                userId,
                jti,
            }),
            value: jti,
            ttl,
        });
    }
    async createResetToken({ userId, issuer, }) {
        const jwtId = (0, node_crypto_1.randomUUID)();
        return await this.sign({
            payload: {
                sub: userId,
                type: enums_1.TokenTypeEnum.RESET_PASSWORD,
            },
            secret: config_1.USER_TOKEN_SECRET_KEY,
            options: {
                issuer,
                audience: [enums_1.TokenTypeEnum.RESET_PASSWORD, enums_1.RoleEnum.USER],
                expiresIn: "15m",
                jwtid: jwtId,
            },
        });
    }
}
exports.TokenService = TokenService;
exports.default = TokenService;
