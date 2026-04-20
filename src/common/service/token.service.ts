import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import {ACCESS_TOKEN_EXPIRE_IN,REFRESH_TOKEN_EXPIRE_IN,SYSTEM_TOKEN_SECRET_KEY,USER_TOKEN_SECRET_KEY,} from "../../config/config";
import { RoleEnum, TokenTypeEnum } from "../enums";
import {BadRequestException,ConflictException,NotFoundException,UnauthorizedException,
} from "../exceptions";
import { redisService, RedisService } from "./redis.service";
import { UserRepository } from "../../DB/repository/user.repository";
import { HydratedDocument } from "mongoose";
import { IUser } from "../interfaces";
import { randomUUID } from "node:crypto";
import { UserModel } from "../../DB/model";

export class TokenService {
    private useRepository: UserRepository;
    private readonly redis: RedisService;

    constructor() {
        this.useRepository = new UserRepository(UserModel);
        this.redis = redisService;
    }

    async sign({
        payload,
        secret = USER_TOKEN_SECRET_KEY,
        options,
    }: {
        payload: object;
        secret?: string;
        options?: SignOptions;
    }): Promise<string> {
        return jwt.sign(payload, secret, options);
    }

    async verify({
        token,
        secret = USER_TOKEN_SECRET_KEY,
    }: {
        token: string;
        secret?: string;
    }): Promise<JwtPayload> {
        return jwt.verify(token, secret) as JwtPayload;
    }

    async detectSignaturesLevel(level: RoleEnum) {
        if (level === RoleEnum.ADMIN) {
            return {
                accessSignature: SYSTEM_TOKEN_SECRET_KEY,
                refreshSignature: SYSTEM_TOKEN_SECRET_KEY,
            };
        }

        return {
            accessSignature: USER_TOKEN_SECRET_KEY,
            refreshSignature: USER_TOKEN_SECRET_KEY,
        };
    }

    async getTokenSignature({
        tokenType,
        level,
    }: {
        tokenType: TokenTypeEnum;
        level: RoleEnum;
    }): Promise<string> {
        const { accessSignature, refreshSignature } =
            await this.detectSignaturesLevel(level);

        return tokenType === TokenTypeEnum.REFRESH
            ? refreshSignature
            : accessSignature;
    }

    async decodeToken({
        token,
        tokenType = TokenTypeEnum.ACCESS,
    }: {
        token: string;
        tokenType: TokenTypeEnum;
    }): Promise<{
        user: HydratedDocument<IUser>;
        decoded: JwtPayload;
    }> {
        const decoded = jwt.decode(token) as JwtPayload;

        if (!decoded?.aud || !Array.isArray(decoded.aud)) {
            throw new BadRequestException("Missing or invalid token audience");
        }

        const [tokenApproach, level] = decoded.aud;

        if (tokenApproach !== tokenType) {
            throw new ConflictException(
                `Expected ${tokenType} but got ${tokenApproach}`
            );
        }

        // ================= REVOKE CHECK =================
        if (decoded.jti) {
            const isRevoked = await this.redis.get(
                this.redis.revokeTokenKey({
                    userId: decoded.sub as string,
                    jti: decoded.jti,
                })
            );

            if (isRevoked) {
                throw new UnauthorizedException("Invalid login session");
            }
        }

        const secret = await this.getTokenSignature({
            tokenType: tokenApproach as TokenTypeEnum,
            level: level as RoleEnum,
        });

        const verified = jwt.verify(token, secret) as JwtPayload;

        const user = await this.useRepository.findOne({
            filter: { _id: verified.sub },
        });

        if (!user) {
            throw new NotFoundException("Account not found");
        }

        // ================= IAT SAFE =================
        if (!decoded.iat) {
            throw new UnauthorizedException("Invalid token: missing iat");
        }

        if (
            user.changeCredentialsTime &&
            user.changeCredentialsTime.getTime() >= decoded.iat * 1000
        ) {
            throw new UnauthorizedException("Session expired");
        }

        return { user, decoded };
    }

    async createLoginCredentials(
        user: HydratedDocument<IUser>,
        issuer: string
    ): Promise<{ access_token: string; refresh_token: string }> {
        const { accessSignature, refreshSignature } =
            await this.detectSignaturesLevel(user.role);

        const jwtId = randomUUID();        
        const access_token = await this.sign({
            payload: { sub: user._id.toString() },
            secret: accessSignature,
            options: {
                issuer,
                audience: [TokenTypeEnum.ACCESS, user.role],
                expiresIn: ACCESS_TOKEN_EXPIRE_IN,
                jwtid: jwtId,
            },
        });

        const refresh_token = await this.sign({
            payload: { sub: user._id.toString() },
            secret: refreshSignature,
            options: {
                issuer,
                audience: [TokenTypeEnum.REFRESH, user.role],
                expiresIn: REFRESH_TOKEN_EXPIRE_IN,
                jwtid: jwtId,
            },
        });

        return { access_token, refresh_token };
    }

    async createRevokeToken({
        userId,
        jti,
        ttl,
    }: {
        userId: string;
        jti: string;
        ttl: number;
    }) {
        await this.redis.set({
            key: this.redis.revokeTokenKey({
                userId, 
                jti,
            }),
            value: jti,
            ttl,
        });
    }

    async createResetToken({
    userId,
    issuer,
}: {
    userId: string;
    issuer: string;
}): Promise<string> {
    const jwtId = randomUUID();

    return await this.sign({
        payload: {
            sub: userId,
            type: TokenTypeEnum.RESET_PASSWORD,
        },
        secret: USER_TOKEN_SECRET_KEY,
        options: {
            issuer,
            audience: [TokenTypeEnum.RESET_PASSWORD, RoleEnum.USER],
            expiresIn: "15m",
            jwtid: jwtId,
        },
    });
}
}

export default TokenService;