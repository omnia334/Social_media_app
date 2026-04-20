import {z} from 'zod'

export const generalValidationFields = {
    email:z.email({error:"Invalid email address"}),
    password: z.string({error:"password is required"})
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\W).{8,16}$/,{message:"Password must be at least 8 characters long and contain at least one letter and one number"}),
    phone: z.string({error:"phone is required"})
        .regex(/^(02|2|\+2)?01[0-25]\d{8}$/),    
    username:z.string({error:"Username is  required"}).min(2,{error:"min is 2"}).max(20),
    confirmPassword: z.string({error:"Confirm password is required"}),
    otp:z.string({error:"otp is required"}).regex(/^\d{6}$/),
    gender: z.enum(["male", "female"], { error: "Gender must be 'male', 'female'" }),


}