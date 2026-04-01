import express from "express";
import { signupController, signinController } from "./auth.controller";
import { validate } from "../../middlewares/validate.middleware";
import { signUpSchema, signInSchema } from "./auth.validation";
import { verifyEmailExist } from "../../middlewares/verifyEmail.middleware";

const authRoute = express.Router();

authRoute.post(
  "/auth/signup",
  validate(signUpSchema),
  verifyEmailExist(false),
  signupController,
);

authRoute.post(
  "/auth/signin",
  validate(signInSchema),
  verifyEmailExist(true),
  signinController,
);

export default authRoute;
