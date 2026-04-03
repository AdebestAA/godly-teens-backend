import { z } from "zod";
import {
  signUpSchema,
  signInSchema,
  sendVerificationEmailSchema,
  verifyEmailSchema,
} from "./auth.validation";

export type signupType = z.infer<typeof signUpSchema>;
export type signinType = z.infer<typeof signInSchema>;
export type sendVerificationEmailType = z.infer<typeof sendVerificationEmailSchema>;
export type verifyEmailType = z.infer<typeof verifyEmailSchema>;

export type typeSignUpService = {
  status: number;
  success: boolean;
  message?: string;
  data?: {
    email: string;
    id: string;
  };
};
