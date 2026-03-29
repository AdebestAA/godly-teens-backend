import { z } from "zod";
import { signUpSchema } from "./auth.validation";

export type signupType = z.infer<typeof signUpSchema>;

export type typeSignUpService = {
  status: number;
  success: boolean;
  message?: string;
  data?: unknown;
};
