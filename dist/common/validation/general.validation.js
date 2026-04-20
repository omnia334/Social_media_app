"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generalValidationFields = void 0;
const zod_1 = require("zod");
exports.generalValidationFields = {
    email: zod_1.z.email({ error: "Invalid email address" }),
    password: zod_1.z.string({ error: "password is required" })
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\W).{8,16}$/, { message: "Password must be at least 8 characters long and contain at least one letter and one number" }),
    phone: zod_1.z.string({ error: "phone is required" })
        .regex(/^(02|2|\+2)?01[0-25]\d{8}$/),
    username: zod_1.z.string({ error: "Username is  required" }).min(2, { error: "min is 2" }).max(20),
    confirmPassword: zod_1.z.string({ error: "Confirm password is required" }),
    otp: zod_1.z.string({ error: "otp is required" }).regex(/^\d{6}$/),
    gender: zod_1.z.enum(["male", "female"], { error: "Gender must be 'male', 'female'" }),
};
