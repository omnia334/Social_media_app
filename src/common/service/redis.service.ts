import { createClient, RedisClientType } from "redis";
import { REDIS_URI } from "../../config/config";
import { EmailEnum } from "../enums/email.enum";

type BaseKeyType = { email: string; subject: EmailEnum };

export class RedisService {
    private client: RedisClientType;

    constructor() {
        this.client = createClient({ url: REDIS_URI });
        this.handleEvents();
    }

    private handleEvents() {
        this.client.on("error", (error) =>
            console.log(`Redis error: ${error}`)
        );

        this.client.on("connect", () =>
            console.log("Redis connected")
        );

        this.client.on("ready", () =>
            console.log("Redis ready")
        );
    }

    public async connect() {
        await this.client.connect();
    }

    baseRevokeTokenKey(userId: string): string {
        return `user::RevokeToken::${userId}`;
    }

    revokeTokenKey({
        userId,
        jti,
    }: {
        userId: string;
        jti: string;
    }): string {
        return `${this.baseRevokeTokenKey(userId)}:${jti}`;
    }

    otpKey({
        email,
        subject = EmailEnum.ConfirmEmail,
    }: BaseKeyType): string {
        return `OTP::User::${email}::${subject}`;
    }

    maxTrialOtpKey({
        email,
        subject = EmailEnum.ConfirmEmail,
    }: BaseKeyType): string {
        return `${this.otpKey({ email, subject })}::MaxTrial`;
    }

    blockOtpKey({
        email,
        subject = EmailEnum.ConfirmEmail,
    }: BaseKeyType): string {
        return `${this.otpKey({ email, subject })}::Block`;
    }

    userByIdKey(userId: string): string {
        return `USER::ID::${userId}`;
    }

    userByEmailKey(email: string): string {
        return `USER::EMAIL::${email}`;
    }

    resetPasswordKey(userId: string): string {
        return `RESET_PASSWORD::${userId}`;
    }

    async set<T>({
        key,
        value,
        ttl,
    }: {
        key: string;
        value: T;
        ttl?: number;
    }): Promise<void> {
        const data =
            typeof value === "string" ? value : JSON.stringify(value);

        if (ttl) {
            await this.client.set(key, data, { EX: ttl });
        } else {
            await this.client.set(key, data);
        }
    }

    async get<T = any>(key: string): Promise<T | null> {
        const data = await this.client.get(key);
        if (!data) return null;

        try {
            return JSON.parse(data) as T;
        } catch {
            return data as unknown as T;
        }
    }

    async mGet(keys: string[]) {
        return await this.client.mGet(keys);
    }

    async update({
        key,
        value,
        ttl,
    }: {
        key: string;
        value: any;
        ttl?: number;
    }): Promise<boolean> {
        const exists = await this.client.exists(key);
        if (!exists) return false;

        await this.set({
            key,
            value,
            ...(ttl !== undefined && { ttl }),
        });

        return true;
    }

    async deleteKey(keys: string | string[]): Promise<number> {
        if (!keys) return 0;

        return await this.client.del(keys as any);
    }

    async deleteByPrefix(prefix: string): Promise<void> {
        const keys = await this.client.keys(`${prefix}*`);
        if (keys.length) {
            await this.client.del(keys);
        }
    }

    async exists(key: string): Promise<number> {
        return await this.client.exists(key);
    }

    async keys(prefix: string): Promise<string[]> {
        return await this.client.keys(`${prefix}*`);
    }

    async incr(key: string): Promise<number> {
        return await this.client.incr(key);
    }

    async expire({
        key,
        ttl,
    }: {
        key: string;
        ttl: number;
    }): Promise<boolean> {
        return (await this.client.expire(key, ttl)) === 1;
    }

    async ttl(key: string): Promise<number> {
        return await this.client.ttl(key);
    }

    async cacheUserById<T>(userId: string, user: T, ttl = 3600): Promise<void> {
        await this.set({
            key: this.userByIdKey(userId),
            value: user,
            ttl,
        });
    }

    async cacheUserByEmail<T>(email: string, user: T, ttl = 3600): Promise<void> {
        await this.set({
            key: this.userByEmailKey(email),
            value: user,
            ttl,
        });
    }

    async getUserById<T = any>(userId: string): Promise<T | null> {
        return await this.get<T>(this.userByIdKey(userId));
    }

    async getUserByEmail<T = any>(email: string): Promise<T | null> {
        return await this.get<T>(this.userByEmailKey(email));
    }

    async setResetPasswordToken(
        userId: string,
        token: string,
        ttl = 900
    ) {
        await this.set({
            key: this.resetPasswordKey(userId),
            value: token,
            ttl,
        });
    }

    async getResetPasswordToken(userId: string) {
        return await this.get<string>(this.resetPasswordKey(userId));
    }

    async deleteResetPasswordToken(userId: string) {
        await this.deleteKey(this.resetPasswordKey(userId));
    }

    async allKeysByPrefix(baseKey: string): Promise<string[]> {
        return await this.client.keys(`${baseKey}*`);
    }
}

export const redisService = new RedisService();