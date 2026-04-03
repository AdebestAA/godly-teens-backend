import { NextFunction, Request, Response } from "express";
import { verifyEmailType } from "../modules/auth/auth.interface";
import pool from "../configs/db";
import { success } from "zod";
import { sendVerificationToken } from "../modules/auth/auth.service";
import { PoolClient } from "pg";
import {
  generateTokenForVerification,
  hashIncomingCode,
} from "../utils/token.util";

export const emailVerifyMiddleware = async (
  req: Request<{}, {}, verifyEmailType["body"]>,
  res: Response,
  next: NextFunction,
) => {
  console.log("email", req.body.email);
  const client: PoolClient = await pool.connect();

  try {
    const checkUserWithEmailExist = await client.query(
      `
            SELECT * FROM users
            WHERE email = $1
            
            `,
      [req.body.email],
    );

    // email doesn't
    if (checkUserWithEmailExist.rows.length < 1) {
      res.status(404).json({
        success: false,
        message: "email does not exist",
      });
      return;
    }

    // check if user is already verified
    if (checkUserWithEmailExist.rows[0].is_verified) {
      res.status(400).json({
        success: false,
        message: "email already verified",
      });
      return;
    }

    // check if verification token is available
    if (checkUserWithEmailExist.rows[0].email_verification_token) {
      res.status(400).json({
        success: false,
        message: "sorry an error occured",
      });
      return;
    }

    const hashedToken = hashIncomingCode(req.body.token);
    const currentDate = new Date();
    const expiresAt = new Date(
      checkUserWithEmailExist.rows[0].email_verification_expires,
    );
    // check if code is expired
    if (expiresAt < currentDate) {
      res.status(410).json({
        status: false,
        message: "Token expired",
      });
      return;
    }
    // compare token
    if (
      hashedToken !== checkUserWithEmailExist.rows[0].email_verification_token
    ) {
      res.status(400).json({
        success: false,
        message: "invalid token",
      });
      return;
    }

    next();
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error
          : "an occur, cant verify email at the moment",
    });
  }
};
