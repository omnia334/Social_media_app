import { NextFunction, Response, Router } from "express";
import { successResponse } from "../../common/response";
import userService from "./user.service";
import { authentication, authorization } from "../../middleware";
import { endpoint } from "./user.authorization";
import { TokenTypeEnum } from "../../common/enums";
import { IRequest } from "../../middleware/authentication.middleware";

const router = Router();


router.get("/",authentication(),
    authorization(endpoint.profile),
    async (req: IRequest, res: Response, next: NextFunction) => {
        try {
            const data = await userService.profile(req.user);
            return successResponse({ res, data });
        } catch (error) {
            return next(error);
        }
    }
);


router.get("/rotate",authentication(TokenTypeEnum.REFRESH),
    async (req: IRequest, res: Response, next: NextFunction) => {
        try {
            const credentials = await userService.rotateToken(
                req.user,
                req.decoded,
                `${req.protocol}://${req.get("host")}`
            );

            return successResponse({res,status: 201,data: credentials,});
        } catch (error) {
            return next(error);
        }
    }
);


router.post("/logout",authentication(),
    async (req: IRequest, res: Response, next: NextFunction) => {
        try {
            const status = await userService.logout(
                req.body,
                req.user,
                req.decoded
            );

            return successResponse({res,status,});
        } catch (error) {
            return next(error);
        }
    }
);

router.patch("/update-password",authentication(),
    async (req: IRequest, res: Response, next: NextFunction) => {
        try {
            const result = await userService.updatePassword(
                req.user,
                req.body
            );
            return successResponse({
                res,
                data: result,
                message: "Password updated successfully",
            });
        } catch (error) {
            return next(error);
        }
    }
);


router.post("/forget-password",
    async (req: IRequest, res: Response, next: NextFunction) => {
        try {
            const result = await userService.forgetPassword(
                req.body.email
            );

            return successResponse({res,data: result,message: "Reset token generated",});
        } catch (error) {
            return next(error);
        }
    }
);

router.post("/reset-password",
    async (req: IRequest, res: Response, next: NextFunction) => {
        try {
            const result = await userService.resetPassword(
                req.body
            );
            return successResponse({res,data: result,message: "Password reset successfully",});
        } catch (error) {
            return next(error);
        }
    }
);


export default router;