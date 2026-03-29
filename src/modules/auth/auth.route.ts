import express from "express";
import { signupController } from "./auth.controller";
import { validate } from "../../middlewares/validate.middleware";
import { signUpSchema } from "./auth.validation";

const authRoute = express.Router();

// signup route

authRoute.post("/auth/signup", validate(signUpSchema), signupController);

export default authRoute;
