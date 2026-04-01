import { z } from "zod";

export const signUpSchema = z.object({
  body: z.object({
    email: z.string().email({ message: "enter a valid email address" }),
    first_name: z.string().min(1, { message: "field is required" }),
    last_name: z.string().min(1, { message: "field is required" }),
    password: z
      .string({ message: "password required" })
      .min(4, { message: "password too short" }),
  }),
});
export const signInSchema = z.object({
  body: z.object({
    email: z.string().email({ message: "enter a valid email address" }),
    password: z.string().min(1, { message: "password is required" }),
  }),
});
