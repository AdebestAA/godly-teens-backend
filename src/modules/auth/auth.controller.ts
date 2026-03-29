import { Request, Response } from "express";
import { signupService } from "./auth.service";
import { z } from "zod";
import { signUpSchema } from "./auth.validation";
import { signupType } from "./auth.interface";

export const signupController = async (
  req: Request<{}, {}, signupType["body"]>,
  res: Response,
) => {
  if (!req.body) {
    res
      .status(400)
      .json({ status: false, data: { message: "request body is required" } });
  }

  const { status, ...responseData } = await signupService(req.body);

  res.status(status).json({
    ...responseData,
  });
};
