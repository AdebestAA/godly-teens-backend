import { NextFunction, Request, Response } from "express";
import pool from "../configs/db";
import { PoolClient } from "pg";
import { hashIncomingCode } from "../utils/token.util";

export const emailVerifyMiddleware = async (
  req: Request<{}, {}, { email: string, token: string }>,
  res: Response,
  next: NextFunction,
) => {
  const rawToken = (req.body as any)?.token;
  const email = (req.body as any)?.email;

  if (!email || typeof email !== "string") {
    return res.status(400).json({
      success: false,
      message: "email is required",
    });
  }

  if (!rawToken || typeof rawToken !== "string") {
    return res.status(400).json({
      success: false,
      message: "token not provided",
    });
  }

  const client: PoolClient = await pool.connect();

  try {
    const hashedToken = hashIncomingCode(rawToken);

    const checkUser = await client.query(
      `
        SELECT *
        FROM users
        WHERE email = $1
      `,
      [email],
    );

    if (checkUser.rows.length < 1) {
      return res.status(404).json({
        success: false,
        message: "email does not exist",
      });
    }

    const user = checkUser.rows[0];

    // check if user is already verified
    if (user.is_verified) {
      return res.status(400).json({
        success: false,
        message: "email already verified",
      });
    }

    // check if verification token is present
    if (!user.email_verification_token) {
      return res.status(400).json({
        success: false,
        message: "verification token not available",
      });
    }

    const currentDate = new Date();
    const expiresAt = user.email_verification_expires
      ? new Date(user.email_verification_expires)
      : null;

    // check if code is expired
    if (!expiresAt || expiresAt > currentDate) {
      return res.status(410).json({
        success: false,
        message: "Token expired",
      });
    }

    // compare token (important even if we queried by token)
    if (hashedToken !== user.email_verification_token) {
      return res.status(400).json({
        success: false,
        message: "invalid token",
      });
    }

    // Make the user available to the controller for the DB update step
    (req as any).user = user;

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "an occur, cant verify email at the moment",
    });
  } finally {
    client.release();
  }
};
