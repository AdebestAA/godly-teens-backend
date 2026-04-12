import express from "express";
import {
  signupController,
  signinController,
  verifyEmailController,
  sendVerificationController,
} from "./auth.controller";
import { validate } from "../../middlewares/validate.middleware";
import {
  signUpSchema,
  signInSchema,
  sendVerificationEmailSchema,
  verifyEmailSchema,
} from "./auth.validation";

import { emailVerifyMiddleware } from "../../middlewares/email-verify.middleware";
import {
  signUpVerifyEmailExistAndIsVerified,
  verifyEmailExist,
} from "../../middlewares/verify-email.middleware";

const authRoute = express.Router();

// sign up
authRoute.post(
  "/auth/signup",
  validate(signUpSchema),
  signUpVerifyEmailExistAndIsVerified,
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
  validate(sendVerificationEmailSchema),
  verifyEmailExist(true),
  sendVerificationController,
);

// email confirmation
authRoute.post(
  "/auth/verify-email/confirm",
  validate(verifyEmailSchema),
  emailVerifyMiddleware,
  verifyEmailController,
);

export default authRoute;
