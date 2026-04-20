import { Router } from "express";
import type { NextFunction, Request, Response } from "express";
import { successResponse } from "../../common/response";
import { validation } from "../../middleware";
import * as validators from "./auth.validation";
import authService from "./auth.service";
import { ILoginResponse } from "./auth.interface";

const router = Router();

router.post("/login",validation(validators.login),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await authService.login(
                req.body,
                `${req.protocol}://${req.get("host")}`
            );
            return successResponse<ILoginResponse>({ res, data });
        } catch (error) {
            return next(error);
        }
    }
);

router.post("/signup",validation(validators.signup),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await authService.signup(req.body);
            return successResponse({ res, status: 201, data });
        } catch (error) {
            return next(error);
        }
    }
);


router.patch("/resend-confirm-email",validation(validators.resendConfirmEmail),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            await authService.resendConfirmEmail(req.body);
            return successResponse({ res });
        } catch (error) {
            return next(error);
        }
    }
);


router.patch("/confirm-email",validation(validators.confirmEmail),
    async (req: Request, res: Response, next: NextFunction) => {
        try {            
            await authService.confirmEmail(req.body);
            return successResponse({ res });
        } catch (error) {
            return next(error);
        }
    }
);


router.post("/signup/gmail", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { idToken } = req.body;
        const { result, status = 201 } =
            await authService.signupWithGmail(
                idToken,
                `${req.protocol}://${req.get("host")}`
            );

        return successResponse({
            res,
            status,
            data: result,
        });
    } catch (error) {
        return next(error);
    }
});


router.post("/login/gmail", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { idToken } = req.body;
        const account = await authService.loginWithGmail(
            idToken,
            `${req.protocol}://${req.get("host")}`
        );

        return successResponse({res,data: account,});
    } catch (error) {
        return next(error);
    }
});

export default router;