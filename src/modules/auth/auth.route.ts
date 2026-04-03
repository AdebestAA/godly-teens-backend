import express from "express";
import {
  signupController,
  signinController,
  verifyEmailController,
  sendVerificationController,
} from "./auth.controller";
import { validate, validateEmail } from "../../middlewares/validate.middleware";
import {
  signUpSchema,
  signInSchema,
  sendVerificationEmailSchema,
  verifyEmailSchema,
} from "./auth.validation";
import { verifyEmailExist } from "../../middlewares/verifyEmail.middleware";
import { emailVerifyMiddleware } from "../../middlewares/email-verify.middleware";

const authRoute = express.Router();

// sign up 
authRoute.post(
  "/auth/signup",
  validate(signUpSchema),
  verifyEmailExist(false),
  signupController,
);

//  sign in
authRoute.post(
  "/auth/signin",
  validate(signInSchema),
  verifyEmailExist(true),
  signinController,
);

// verify email for resend email verification link
authRoute.post(
  "/auth/verify-email",
  validateEmail(sendVerificationEmailSchema),
  verifyEmailExist(true),
  sendVerificationController,
);

// email confirmation
authRoute.post(
  "/auth/verify-email/confirm",
  validateEmail(verifyEmailSchema),
  emailVerifyMiddleware,
  verifyEmailController,
);

export default authRoute;
