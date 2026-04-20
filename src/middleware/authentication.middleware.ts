import { NextFunction, Request, Response } from "express";
import { RoleEnum, TokenTypeEnum } from "../common/enums";
import { TokenService } from "../common/service";
import {BadRequestException,ForbiddenException,UnauthorizedException,} from "../common/exceptions";

export interface IRequest extends Request {
    user: any;
    decoded: any;
}

const tokenService = new TokenService(); 

export const authentication = (
    tokenType = TokenTypeEnum.ACCESS
) => {
    return async (req: IRequest, res: Response, next: NextFunction) => {
        try {
            const authHeader = req.headers.authorization;

            if (!authHeader) {
                throw new UnauthorizedException("Missing authentication Key");
            }
            const parts = authHeader.split(" ");
            const schema = parts[0];
            const credentials = parts[1];

            if (!schema || !credentials) {
                throw new UnauthorizedException("Invalid authentication format");
            }

            if (schema !== "Bearer") {
                throw new BadRequestException("Invalid authentication schema");
            }

            const { user, decoded } = await tokenService.decodeToken({
                token: credentials,
                tokenType,
            });

            req.user = user;
            req.decoded = decoded;

            next();
        } catch (error) {
            next(error);
        }
    };
};

export const authorization = (accessRoles: RoleEnum[]) => {
    return async (
        req: IRequest,
        res: Response,
        next: NextFunction
    ) => {
        try {
            if (!req.user) {
                throw new UnauthorizedException("Unauthorized");
            }

            if (!accessRoles.includes(req.user.role)) {
                throw new ForbiddenException("Not authorized account");
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};