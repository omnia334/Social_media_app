import {model, models, Schema} from "mongoose"
import { IUser } from "../../common/interfaces"
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/enums"



const userSchema = new Schema<IUser>({
    firstName:{type:String,required:true},
    lastName:{type:String, required:true},
    email: {type : String , required:true , unique:true},
    password: {type : String , required:true},
    bio: {type : String , maxlength:200},
    phone: {type : String , required:true},
    profileImage: {type : String , required:false},
    CoverImage: {type : [String] , required:false},
    DOB: {type : Date , required:false},
    confirmedAt: {type : Date , required:false},
    changeCredentialsTime : {type : Date , required:false},
    gender: {type:String ,enum: GenderEnum,default: GenderEnum.FEMALE},
    role: {type :String , enum : RoleEnum , default:RoleEnum.USER},
    provider: {type :String , enum : ProviderEnum , default:ProviderEnum.SYSTEM},
    confirmEmail: { type: Boolean , required:false },
    confirmEmailExpires: { type: Date },
    isVerified: {type: Boolean}
    


},{
    timestamps:true,
    strict:true,
    strictQuery:true,
    collection:'SOCIAL_APP_Users',
    toObject:{virtuals:true},
    toJSON: {virtuals:true}

})

userSchema.virtual("username").get(function (this:IUser){
    return `${this.firstName} ${this.lastName}`
}).set(function (this: IUser,value:string){
    const [firstName,lastName] = value.split(" ")
    this.firstName = firstName as string;
    this.lastName = lastName as string;
})

export const UserModel = models.User || model<IUser>("User",userSchema)