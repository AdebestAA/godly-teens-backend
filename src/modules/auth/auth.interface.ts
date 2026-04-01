import { z } from "zod";
import { signUpSchema, signInSchema } from "./auth.validation";

export type signupType = z.infer<typeof signUpSchema>;
export type signinType = z.infer<typeof signInSchema>;

export type typeSignUpService = {
  status: number;
  success: boolean;
  message?: string;
  data?: unknown;
};
