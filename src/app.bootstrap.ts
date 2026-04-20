import type { Express,Request,Response,NextFunction } from "express";
import express from "express"
import { authRouter } from "./modules";
import cors from "cors"
import { globalErrorHandler } from "./middleware";
import { connectDB } from "./DB/connection.DB";
import { PORT } from "./config/config";
import { redisConnection } from "./DB/redis.connection";
import { userRouter } from "./modules/user";
import { redisService } from "./common/service";
export const bootstrap = async() : Promise<void> =>{
    const app :Express = express();
    app.use(cors(),express.json())
    app.get("/",(req:Request,res:Response , next:NextFunction)=>{
        res.send("Hello World!")
    });

    await connectDB()
    await redisConnection.connect();
    await redisService.connect(); // 🔥 مهم جدًا
    console.log(redisConnection.client.isOpen);
    

    app.use("/auth",authRouter)
    app.use("/user",userRouter)
    app.use('/*dummy',(req:Request , res:Response , next:NextFunction) =>{
        res.status(404).json({message : "Not Found"})
    })

    app.use(globalErrorHandler)

    app.listen(PORT,() =>{
        console.log(`Server is running on port ${PORT}`);
        
    })
    
}