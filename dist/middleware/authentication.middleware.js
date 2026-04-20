"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorization = exports.authentication = void 0;
const enums_1 = require("../common/enums");
const service_1 = require("../common/service");
const exceptions_1 = require("../common/exceptions");
const tokenService = new service_1.TokenService();
const authentication = (tokenType = enums_1.TokenTypeEnum.ACCESS) => {
    return async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                throw new exceptions_1.UnauthorizedException("Missing authentication Key");
            }
            const parts = authHeader.split(" ");
            const schema = parts[0];
            const credentials = parts[1];
            if (!schema || !credentials) {
                throw new exceptions_1.UnauthorizedException("Invalid authentication format");
            }
            if (schema !== "Bearer") {
                throw new exceptions_1.BadRequestException("Invalid authentication schema");
            }
            const { user, decoded } = await tokenService.decodeToken({
                token: credentials,
                tokenType,
            });
            req.user = user;
            req.decoded = decoded;
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.authentication = authentication;
const authorization = (accessRoles) => {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                throw new exceptions_1.UnauthorizedException("Unauthorized");
            }
            if (!accessRoles.includes(req.user.role)) {
                throw new exceptions_1.ForbiddenException("Not authorized account");
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.authorization = authorization;
