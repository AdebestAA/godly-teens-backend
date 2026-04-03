import express from "express";
import {
  signupController,
  signinController,
  verifyEmailController,
} from "./auth.controller";
import { validate, validateEmail } from "../../middlewares/validate.middleware";
import {
  signUpSchema,
  signInSchema,
  verifyEmailSchema,
} from "./auth.validation";
import { verifyEmailExist } from "../../middlewares/verifyEmail.middleware";
import { emailVerifyMiddleware } from "../../middlewares/email-verify.middleware";

const authRoute = express.Router();

authRoute.post(
  "/auth/signup",
  validate(signUpSchema),
  // verifyEmailExist(false),
  signupController,
);

authRoute.post(
  "/auth/signin",
  validate(signInSchema),
  verifyEmailExist(true),
  signinController,
);
authRoute.post(
  "/auth/verify-email",
  validateEmail(verifyEmailSchema),
  emailVerifyMiddleware,
  verifyEmailController,
);

export default authRoute;
