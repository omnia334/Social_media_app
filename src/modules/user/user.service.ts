import { HydratedDocument } from "mongoose";
import { IUser } from "../../common/interfaces";
import { compareHash, generateDecryption, generateHash } from "../../common/utils";
import { redisService, RedisService, TokenService } from "../../common/service";
import { ACCESS_TOKEN_EXPIRE_IN, REFRESH_TOKEN_EXPIRE_IN } from "../../config/config";
import { BadRequestException, ConflictException } from "../../common/exceptions";
import { HashEnum, LogoutEnum } from "../../common/enums";
import { UserRepository } from "../../DB/repository/user.repository";
import { UserModel } from "../../DB/model";

class UserService {
    private readonly userRepository: UserRepository;
    private readonly tokenService: TokenService
    private readonly redis : RedisService
    constructor() { 
        this.userRepository = new UserRepository(UserModel);
        this.tokenService = new TokenService()
        this.redis = redisService
    }

async profile(user: HydratedDocument<IUser>){
        user.phone = await generateDecryption(user.phone)
        return user;
}
async rotateToken(user: HydratedDocument<IUser>,{sub,iat,expiresIn,jti}:{sub:string,iat:number,expiresIn:number,jti:string},issuer:string){
        const accessExpireTime = (iat + ACCESS_TOKEN_EXPIRE_IN) * 1000;

        if (Date.now() + 300000 < accessExpireTime) {
                throw new ConflictException("Current access session still valid");
        }
        await this.tokenService.createRevokeToken({userId:sub,jti,ttl:iat+ REFRESH_TOKEN_EXPIRE_IN})
        return this.tokenService.createLoginCredentials(user,issuer)
}

async logout(flag: LogoutEnum,user:HydratedDocument<IUser>,{jti,iat,sub}:{sub:string,iat:number,jti:string}){
    let status = 200
    switch(flag){
        case LogoutEnum.ALL:
            user.changeCredentialsTime = new Date(Date.now())
            await user.save()
            await this.redis.deleteKey(await this.redis.keys(this.redis.baseRevokeTokenKey(sub)))
            break;
        default:
        await this.tokenService.createRevokeToken({userId:sub, jti, ttl:iat+REFRESH_TOKEN_EXPIRE_IN})
        status = 201
        break;
    }
    return status
} 

async updatePassword(user: HydratedDocument<IUser>,body: { oldPassword: string; newPassword: string }) {
    const { oldPassword, newPassword } = body;
    const isMatch = await compareHash({
        plaintext: oldPassword,
        cipherText: user.password,
        algo: HashEnum.Bcrypt
    });

    if (!isMatch) {
        throw new BadRequestException("Old password is incorrect");
    }

    const isSame = await compareHash({
        plaintext: newPassword,
        cipherText: user.password,
        algo: HashEnum.Bcrypt
    });

    if (isSame) {
        throw new BadRequestException("New password must be different from old password");
    }
    user.password = await generateHash({
        plaintext: newPassword,
        algo: HashEnum.Bcrypt
    });

    user.changeCredentialsTime = new Date();
    await user.save();
    await this.redis.deleteByPrefix(
        this.redis.baseRevokeTokenKey(user._id.toString())
    );

    return { message: "Password updated successfully" };
}

async forgetPassword(email: string) {
    const user = await this.userRepository.findOne({
        filter: { email }
    });

    if (!user) {
        throw new BadRequestException("User not found");
    }

    const token = await this.tokenService.createResetToken({
        userId: user._id.toString(),
        issuer: "auth-service",
    });

    await this.redis.set({
        key: this.redis.resetPasswordKey(user._id.toString()),
        value: token,
        ttl: 15 * 60
    });

    return {message: "Reset password token generated",token };
}

async resetPassword(body: {
    userId: string;
    token: string;
    newPassword: string;
}) {
    const { userId, token, newPassword } = body;
    const decoded = await this.tokenService.verify({ token });

    if (decoded.sub !== userId) {
        throw new ConflictException("Invalid token");
    }
    const storedToken = await this.redis.get(
        this.redis.resetPasswordKey(userId)
    );
    if (!storedToken || storedToken !== token) {
        throw new ConflictException("Token expired or used");
    }

    const user = await this.userRepository.findOne({
        filter: { _id: userId }
    });

    if (!user) {
        throw new BadRequestException("User not found");
    }

    user.password = await generateHash({
        plaintext: newPassword,
        algo: HashEnum.Bcrypt
    });

    user.changeCredentialsTime = new Date();
    await user.save();

    await this.redis.deleteKey(
        this.redis.resetPasswordKey(userId)
    );

    await this.redis.deleteByPrefix(
        this.redis.baseRevokeTokenKey(userId)
    );

    return {message: "Password reset successfully",};
}




}

export default new UserService