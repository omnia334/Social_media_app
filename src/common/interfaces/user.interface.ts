import { GenderEnum, ProviderEnum, RoleEnum } from "../enums";

export interface IUser{
    firstName:string;
    lastName:string;
    username?:string;
    email:string;
    password:string;
    bio?:string;
    phone: string;
    profileImage? : string;
    CoverImage?: string[];
    DOB?:Date;
    confirmedAt?: Date;
    gender:GenderEnum;
    role: RoleEnum;
    createdAt: Date;
    updatedAt?:Date;
    confirmEmail?: Boolean,
    changeCredentialsTime?: Date,
    provider?: ProviderEnum,
    confirmEmailExpires: Date,
    isVerified : Boolean
}