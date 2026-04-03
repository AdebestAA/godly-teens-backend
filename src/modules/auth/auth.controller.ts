import { Request, Response } from "express";
import {
  signupService,
  signinService,
  sendVerificationToken,
  saveVerificationToken,
} from "./auth.service";
import { signupType, signinType, verifyEmailType } from "./auth.interface";
import { generateTokenForVerification } from "../../utils/token.util";
import pool from "../../configs/db";
import { PoolClient } from "pg";

// signin controller
export const signinController = async (
  req: Request<{}, {}, signinType["body"]>,
  res: Response,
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

// Sign up controller
export const signupController = async (
  req: Request<{}, {}, signupType["body"]>,
  res: Response,
) => {
  const client: PoolClient = await pool.connect();

  //  sign up fails return
  try {
    await client.query("BEGIN");
    const { status, ...responseData } = await signupService(req.body, client);
    if (!responseData.success || !responseData.data?.email) {
      await client.query("ROLLBACK");
      res.status(status).json({
        ...responseData,
      });
      return;
    }
    // generate token
    const token = generateTokenForVerification();
    // save token for user
    await saveVerificationToken(
      responseData?.data?.id as string,
      token.hashedToken,
      client,
    );

    await client.query("COMMIT");
    // send the verification code
    await sendVerificationToken(responseData.data?.email, token.rawToken);

    res.status(status).json({
      ...responseData,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    res.status(500).json({ success: false, message });
  } finally {
    client.release();
  }
};

export const verifyEmailController = (
  req: Request<{}, {}, verifyEmailType["body"]>,
  res: Response,
) => {
  res.json({
    success: true,
    message: "email verified",
  });
};
