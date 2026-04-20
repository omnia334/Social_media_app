import { EventEmitter } from "node:events"
import { sendEmail } from "./send.email"
import { emailTemplate } from "./template.email"
export const emailEmitter = new EventEmitter()

emailEmitter.on("Confirm_Email",async({to,subject="Verify_Account",code,title="Confirm_Email"}={}) =>{
    try{
        await sendEmail({
            to,
            subject,
            html:emailTemplate({code,title})
        })
    }catch(error){
        console.log(`Fail to send user email ${error}`);
        
    }
})