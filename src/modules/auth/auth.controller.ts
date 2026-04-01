import { Request, Response } from "express";
import { signupService, signinService } from "./auth.service";
import { signupType, signinType } from "./auth.interface";

export const signinController = async (
  req: Request<{}, {}, signinType["body"]>,
  res: Response
) => {
  if (!req.body) {
    return res
      .status(400)
      .json({ success: false, message: "request body is required" });
  }

  const user = (req as any).user;

  const { status, ...responseData } = await signinService(req.body, user);

  res.status(status).json({
    ...responseData,
  });
};

export const signupController = async (
  req: Request<{}, {}, signupType["body"]>,
  res: Response,
) => {
  if (!req.body) {
    return res
      .status(400)
      .json({ success: false, message: "request body is required" });
  }

  const { status, ...responseData } = await signupService(req.body);

  res.status(status).json({
    ...responseData,
  });
};
