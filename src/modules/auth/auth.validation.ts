import {z} from 'zod'
import { generalValidationFields } from '../../common/validation'


export const login = {
    body:z.strictObject({
        email:generalValidationFields.email,
        password: generalValidationFields.password,
    })   
}
export const signup = {
    body:login.body.safeExtend({
        phone:generalValidationFields.phone,
        username:generalValidationFields.username,
        confirmPassword: generalValidationFields.confirmPassword,
    }).superRefine((data,ctx)=>{
        if(data.password != data.confirmPassword){
            ctx.addIssue({
                code:"custom",
                message:"password mismatch confirm password",
                path:["confirmPassword"]
            })
        }
    })
}



export const resendConfirmEmail ={
    body: z.strictObject({
        email:generalValidationFields.email,
    })
}

export const confirmEmail ={
    body: resendConfirmEmail.body.safeExtend({
        otp:generalValidationFields.otp
    })
}




