import { Request, Response } from "express";
import {
  signupService,
  signinService,
  sendVerificationToken,
  saveVerificationToken,
} from "./auth.service";
import {
  sendVerificationEmailType,
  signupType,
  signinType,
} from "./auth.interface";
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
    console.log("rawToken", token.rawToken);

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

export const verifyEmailController = async (req: Request, res: Response) => {
  const verifyEmail = async () => {
    const user = req.body;

    if (!user?.id) {
      return res.status(400).json({
        success: false,
        message: "invalid verification request",
      });
    }

    // Update verification state in a single query.
    await pool.query(
      `
        UPDATE users
        SET is_verified = true,
            email_verification_token = NULL,
            email_verification_expires = NULL
        WHERE id = $1
      `,
      [user.id],
    );

    return res.json({
      success: true,
      message: "email verified",
    });
  };

  return verifyEmail().catch((error) => {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "something went wrong",
    });
  });
};

// Send verification email/link (generates and stores a new token, then sends email via Brevo).
export const sendVerificationController = async (
  req: Request<{}, {}, sendVerificationEmailType["body"]>,
  res: Response,
) => {
  const client: PoolClient = await pool.connect();

  try {
    const { email } = req.body;
    const user = (req as any).user;

    if (!user?.id) {
      // Fallback (route should usually set req.user via verifyEmailExist(true))
      const check = await client.query("SELECT * FROM users WHERE email = $1", [
        email,
      ]);
      if (check.rows.length < 1) {
        return res.status(404).json({
          success: false,
          message: "Email does not exist",
        });
      }
    }

    const resolvedUser = user?.id ? user : null;
    const userId = resolvedUser?.id;
    const userEmail = resolvedUser?.email;

    if (!userId || !userEmail) {
      return res.status(400).json({
        success: false,
        message: "invalid verification request",
      });
    }

    if (resolvedUser.is_verified) {
      return res.status(400).json({
        success: false,
        message: "email already verified",
      });
    }

    const token = generateTokenForVerification();

    await client.query("BEGIN");
    await saveVerificationToken(userId, token.hashedToken, client);
    await client.query("COMMIT");

    await sendVerificationToken(userEmail, token.rawToken);

    return res.json({
      success: true,
      message: "verification email sent",
    });
  } catch (error) {
    await client.query("ROLLBACK");
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    return res.status(500).json({ success: false, message });
  } finally {
    client.release();
  }
};
