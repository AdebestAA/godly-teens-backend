import { Request, Response } from "express";
import {
  signupService,
  signinService,
  sendVerificationToken,
  saveVerificationToken,
  saveHashedToken,
} from "./auth.service";
import {
  sendVerificationEmailType,
  signupType,
  signinType,
  forgotPasswordType,
  typeUser,
  updatePasswordType,
} from "./auth.interface";
import bcrypt from "bcrypt";

import pool from "../../configs/db";
import { PoolClient } from "pg";
import { typedRequestType } from "../../types";
import { generateRawAndHashedTokens } from "../../utils/token.util";
import { success } from "zod";

// signin controller
export const signinController = async (req: Request, res: Response) => {
  if (!req.body) {
    return res
      .status(400)
      .json({ success: false, message: "request body is required" });
  }

  const { status, ...responseData } = await signinService(req.body);

  res.status(status).json({
    ...responseData,
  });
};

// Sign up controller
export const signupController = async (
  req: Request<{}, {}, signupType["body"]>,
  res: Response,
) => {
  // const client: PoolClient = await pool.connect();

  try {
    // await client.query("BEGIN");
    const { status, ...responseData } = await signupService(req.body);
    if (!responseData.success || !responseData.data?.email) {
      // await client.query("ROLLBACK");/
      res.status(status).json({
        ...responseData,
      });
      return;
    }
    // generate token
    const token = generateRawAndHashedTokens();
    // save token for user
    await saveVerificationToken(
      responseData?.data?.id as string,
      token.hashedToken,
      // client,
    );

    // await client.query("COMMIT");
    // send the verification code
    await sendVerificationToken(responseData.data?.email, token.rawToken);
    console.log("rawToken", token.rawToken);

    res.status(status).json({
      ...responseData,
    });
  } catch (error) {
    // await client.query("ROLLBACK");
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    res.status(500).json({ success: false, message });
  } finally {
    // client.release();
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

    const token = generateRawAndHashedTokens();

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

// Forgot Password controller
export const forgotPasswordController = async (
  req: typedRequestType<typeUser>,
  res: Response,
) => {
  const { email, id } = req.body;
  const client: PoolClient = await pool.connect();

  try {
    // genrate token and save the has
    const { rawToken, hashedToken } = generateRawAndHashedTokens();
    // save hashed token
    await client.query("BEGIN");
    await saveHashedToken(id, hashedToken, "password_reset", client);
    await client.query("COMMIT");

    // send verifcation link
    await sendVerificationToken(email, rawToken, "password_reset");

    res.status(201).json({
      success: true,
      message: "reset password mail has been sent to you email",
    });
  } catch (error) {
    await client.query("ROLLBACK");
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    res.status(500).json({
      status: false,
      message: message,
    });
  } finally {
    client.release();
  }
};

// update password controller
export const updatePasswordController = async (
  req: typedRequestType<updatePasswordType["body"]>,
  res: Response,
) => {
  const { email, id, password } = req.body;
  const client: PoolClient = await pool.connect();

  const salt = await bcrypt.genSalt(10);

  const hashPassword = await bcrypt.hash(password, salt);
  try {
    // save hashed token
    await client.query("BEGIN");

    // update user table
    await client.query(
      `
  UPDATE users
  SET password = $2
  WHERE id = $1
  RETURNING *
  `,
      [id, hashPassword],
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "password reset successful",
    });
  } catch (error) {
    await client.query("ROLLBACK");
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    res.status(500).json({
      status: false,
      message: message,
    });
  } finally {
    client.release();
  }
};
