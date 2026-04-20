import { config } from "dotenv"
import { resolve } from "node:path"


config({path:resolve(`./.env.${process.env.NODE_ENV || 'development'}`)})
export const PORT = process.env.PORT
export const DB_URL = process.env.DB_URL as string;
export const JWT_SECRET: string = process.env.JWT_SECRET as string;
export const EMAIL = process.env.EMAIL as string;
export const EMAIL_PASS = process.env.EMAIL_PASS as string;
export const REDIS_URI: string = process.env.REDIS_URI as string;
export const CLIENT_IDS = process.env.CLIENT_IDS?.split(",") || [];
export const EMAIL_USER = process.env.EMAIL_USER;
export const APPLICATION_NAME = process.env.APPLICATION_NAME



export const CRYPTO_SECRET = process.env.CRYPTO_SECRET;
export const SYSTEM_TOKEN_SECRET_KEY = process.env.SYSTEM_TOKEN_SECRET_KEY as string ;
export const USER_TOKEN_SECRET_KEY = process.env.USER_TOKEN_SECRET_KEY as string;
export const SYSTEM_REFRESH_TOKEN_SECRET_KEY =process.env.SYSTEM_REFRESH_TOKEN_SECRET_KEY as string;
export const USER_REFRESH_TOKEN_SECRET_KEY =process.env.USER_REFRESH_TOKEN_SECRET_KEY as string;
export const ACCESS_EXPIRE_IN = parseInt(process.env.ACCESS_EXPIRE_IN as string);
export const REFRESH_EXPIRE_IN = parseInt(process.env.REFRESH_EXPIRE_IN as string);


export const REFRESH_TOKEN_EXPIRE_IN = parseInt(process.env.REFRESH_TOKEN_EXPIRE_IN as string);
export const ACCESS_TOKEN_EXPIRE_IN = parseInt(process.env.ACCESS_TOKEN_EXPIRE_IN as string );


export const TWITTER_LINK = process.env.TWITTER_LINK
export const INSTGRAM_LINK = process.env.INSTGRAM_LINK
export const FACEBOOK_LINK = process.env.FACEBOOK_LINK

export const SALT_ROUND = parseInt(process.env.SALT_ROUND ?? "10");
