import { string, z } from "zod";
import { baseSchemaType } from "../../constants/schema";

export const signUpSchema = baseSchemaType.extend({
  body: z.object({
    email: z.string().trim().email({ message: "enter a valid email address" }),
    first_name: z.string().trim().min(1, { message: "field is required" }),
    last_name: z.string().trim().min(1, { message: "field is required" }),
    password: z
      .string({ message: "password required" })
      .min(4, { message: "password too short" }),
  }),
});
export const signInSchema = z.object({
  body: z.object({
    email: z.string().trim().email({ message: "enter a valid email address" }),
    password: z.string().min(1, { message: "password is required" }),
  }),
});

export const sendVerificationEmailSchema = z.object({
  body: z.object({
    email: z.string().trim().email({ message: "invalid email" }),
  }),
});

export const verifyEmailSchema = z.object({
  body: z.object({
    email: z.string().trim().email({ message: "invalid email" }),
    token: z.string().trim().min(1, { message: "token not provided" }),
  }),
});
export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email({ message: "invalid email" }),
  }),
});
export const updatePasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email({ message: "invalid email" }),
    token: z.string().trim().min(1, { message: "token is required" }),
    password: z
      .string({ message: "provide new password" })
      .min(5, { message: "password must be more than 5 characters" }),
    id: z.string().optional(),
  }),
});
