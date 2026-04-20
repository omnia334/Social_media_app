import { OAuth2Client, TokenPayload } from "google-auth-library";
import { EmailEnum, HashEnum, ProviderEnum } from "../../common/enums";
import {BadRequestException,ConflictException,NotFoundException,UnauthorizedException,
} from "../../common/exceptions";
import { createNumberOtp } from "../../common/response/otp";
import { TokenService } from "../../common/service";
import { redisService, RedisService } from "../../common/service/redis.service";
import { emailTemplate, sendEmail } from "../../common/utils/email";
import { compareHash, generateHash, generateEncryption } from "../../common/utils/security";
import { UserModel } from "../../DB/model";
import { UserRepository } from "../../DB/repository/user.repository";
import { ConfirmEmailDto, LoginDto, SignupDto } from "./auth.dto";
import { CLIENT_IDS } from "../../config/config";

class AuthService {
    private readonly userRepository: UserRepository;
    private readonly redis: RedisService;
    private readonly tokenService: TokenService;

    constructor() {
        this.userRepository = new UserRepository(UserModel);
        this.redis = redisService;
        this.tokenService = new TokenService();
    }

    public async login(inputs: LoginDto, issuer: string) {
        const { email, password } = inputs;
        const user = await this.userRepository.findOne({
            filter: { email, provider: ProviderEnum.SYSTEM },
            options: { lean: false },
        });
        if (!user) throw new NotFoundException("Invalid Credentials");
        if (!user.confirmEmail)
            throw new UnauthorizedException("Please confirm email first");
        const isMatch = await compareHash({
            plaintext: password,
            cipherText: user.password,
            algo: HashEnum.Bcrypt
        });
        if (!isMatch) throw new NotFoundException("Invalid Credentials");
        return this.tokenService.createLoginCredentials(user, issuer);
    }

    public async signup({ email, password, username, phone }: SignupDto) {
        const exists = await this.userRepository.findOne({
            filter: { email },
        });
        if (exists) throw new ConflictException("Email exists");
        const user = await this.userRepository.createOne({
            data: {
                email,
                username,
                password: await generateHash({ plaintext: password , algo:HashEnum.Bcrypt }),
                phone: await generateEncryption(phone),
                provider: ProviderEnum.SYSTEM,
                confirmEmail: undefined,
            },
        });
        await this.sendEmailOtp({
            email,
            title: "Verify Email",
            subject: EmailEnum.ConfirmEmail,
        });
        return user;
    }

    private async sendEmailOtp({
        email,
        subject,
        title,
    }: {
        email: string;
        subject: EmailEnum;
        title: string;
    }) {
        const otpKey = this.redis.otpKey({ email, subject });
        const blockKey = this.redis.blockOtpKey({ email, subject });
        const maxKey = this.redis.maxTrialOtpKey({ email, subject });

        const blocked = await this.redis.ttl(blockKey);
        if (blocked > 0) throw new BadRequestException("Blocked");

        const active = await this.redis.ttl(otpKey);
        if (active > 0) throw new BadRequestException("OTP already sent");

        const trials = (await this.redis.get(maxKey)) ?? 0;
        if (Number(trials) >= 3) {
            await this.redis.set({ key: blockKey, value: 1, ttl: 7 * 60 });
            throw new BadRequestException("Too many attempts");
        }
        const code = createNumberOtp();
        await this.redis.set({
            key: otpKey,
            value: await generateHash({ plaintext: String(code) , algo:HashEnum.Bcrypt }),
            ttl: 120,
        });

        await sendEmail({
            to: email,
            subject,
            html: emailTemplate({ code, title }),
        });

        await this.redis.incr(maxKey);
    }
    async confirmEmail({ email, otp }: ConfirmEmailDto) {
        const user = await this.userRepository.findOne({
            filter: {
                email,
                provider: ProviderEnum.SYSTEM
        },
        });
        if (!user) throw new NotFoundException("Account not found");

        const hashOtp = await this.redis.get(
            this.redis.otpKey({ email, subject: EmailEnum.ConfirmEmail })
        );
        if (!hashOtp) throw new NotFoundException("OTP expired");

        const valid = await compareHash({
            plaintext: otp,
            cipherText: hashOtp,
            algo: HashEnum.Bcrypt
    
        });
        if (!valid) throw new ConflictException("Invalid OTP");

        user.confirmEmail = true;
        await user.save();
        await this.redis.deleteKey(
            this.redis.otpKey({ email, subject: EmailEnum.ConfirmEmail })
        );
    }

    async resendConfirmEmail({ email }: { email: string }) {
        const user = await this.userRepository.findOne({
            filter: { email, provider: ProviderEnum.SYSTEM },
        });

        if (!user) throw new NotFoundException("Account not found");

        if (user.confirmEmail)
            throw new ConflictException("Already confirmed");

        await this.sendEmailOtp({
            email,
            subject: EmailEnum.ConfirmEmail,
            title: "Verify Email",
        });
    }

    private verifyGoogleAccount = async (idToken: string): Promise<TokenPayload> => {
        const client = new OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken,
            audience: CLIENT_IDS,
        });
        const payload = ticket.getPayload();
        if (!payload?.email_verified)
            throw new BadRequestException("Google error");

        return payload;
    };

    signupWithGmail = async (idToken: string, issuer: string) => {
        const payload = await this.verifyGoogleAccount(idToken);
        const email = payload.email;
        if (!email) throw new BadRequestException("No email");
        const exist = await this.userRepository.findOne({
            filter: { email },
        });

        if (exist && exist.provider === ProviderEnum.SYSTEM) {
            throw new ConflictException("Email used");
        }
        if (exist) {
            return {
                result: await this.loginWithGmail(idToken, issuer),
                status: 200,
            };
        }
        const user = await this.userRepository.createOne({
            data: {
                email,
                username: payload.name,
                profileImage: payload.picture,
                provider: ProviderEnum.GOOGLE,
                confirmEmail: new Date(),
            },
        });
        return {
            result: await this.tokenService.createLoginCredentials(user, issuer),
            status: 201,
        };
    };

    loginWithGmail = async (idToken: string, issuer: string) => {
        const payload = await this.verifyGoogleAccount(idToken);
        const email = payload.email;

        if (!email) throw new BadRequestException("No email");

        const user = await this.userRepository.findOne({
            filter: { email },
        });

        if (!user) throw new NotFoundException("Invalid Credentials");

        return this.tokenService.createLoginCredentials(user, issuer);
    };
}

export default new AuthService();