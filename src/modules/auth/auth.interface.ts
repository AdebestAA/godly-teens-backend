import { string, z } from "zod";
import {
  signUpSchema,
  signInSchema,
  sendVerificationEmailSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  updatePasswordSchema,
} from "./auth.validation";

export type signupType = z.infer<typeof signUpSchema>;
export type signinType = z.infer<typeof signInSchema>;
export type sendVerificationEmailType = z.infer<
  typeof sendVerificationEmailSchema
>;

export interface typeUser {
  id: string;
  email: string;
}
export type verifyEmailType = z.infer<typeof verifyEmailSchema>;
export type forgotPasswordType = z.infer<typeof forgotPasswordSchema>;
export type updatePasswordType = z.infer<typeof updatePasswordSchema>;

export type typeSignUpService = {
  status: number;
  success: boolean;
  message?: string;
  data?: {
    email: string;
    id: string;
  };
};
