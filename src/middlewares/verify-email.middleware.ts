import { NextFunction, Request, Response } from "express";
import pool from "../configs/db";
import {
  forgotPasswordType,
  signupType,
  updatePasswordType,
} from "../modules/auth/auth.interface";
import { typedRequestType } from "../types";
import { hashIncomingCode } from "../utils/token.util";
import bcrypt from "bcrypt";

export const verifyEmailExist = (shouldExist: boolean) => {
  return async (
    req: typedRequestType<signupType["body"]>,
    res: Response,
    next: NextFunction,
  ) => {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    try {
      const checkEmailExist = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email],
      );
      console.log(checkEmailExist.rows[0].is_verified, "email exists");

      const exists = checkEmailExist.rows.length > 0;
      console.log(exists, "exist");

      if (checkEmailExist.rows[0].is_verified) {
        return res.status(404).json({
          success: false,
          message: "Account is verified Already",
        });
      }

      // if (shouldExist && !exists) {
      //   return res.status(404).json({
      //     success: false,
      //     message: "Email does not exist",
      //   });
      // }

      // if (!shouldExist && exists) {
      //   return res.status(400).json({
      //     success: false,
      //     message: "Email already exists",
      //   });
      // }

      if (shouldExist && exists) {
        (req as any).user = checkEmailExist.rows[0];
      }

      next();
    } catch (error) {
      console.error("Database error in verifyEmailExist middleware:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  };
};

// sign in email exist
export const signInEmailExistsAndPasswordCheck = async (
  req: typedRequestType<signupType["body"]>,
  res: Response,
  next: NextFunction,
) => {
  const { email, password } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "field is require",
    });
  }

  try {
    const checkEmailExist = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email],
    );

    if (checkEmailExist.rows.length < 1) {
      return res.status(409).json({
        success: false,
        message: "Email Doesn't Exist",
      });
    }
    // check if account is verified
    if (!checkEmailExist.rows[0].is_verified) {
      return res.status(401).json({
        success: false,
        message: "Account not verified",
      });
    }

    // compare password
    const isMatch = await bcrypt.compare(
      password,
      checkEmailExist.rows[0].password,
    );
    console.log(isMatch);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "wrong credentials",
      });
    }
    req.body = checkEmailExist.rows[0];
    next();
  } catch (error) {
    console.log("error from email check", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const signUpVerifyEmailExistAndIsVerified = async (
  req: typedRequestType<signupType["body"]>,
  res: Response,
  next: NextFunction,
) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
    });
  }

  try {
    const checkEmailExist = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email],
    );

    if (
      checkEmailExist &&
      checkEmailExist.rows[0] &&
      checkEmailExist.rows[0].is_verified
    ) {
      return res.status(409).json({
        success: false,
        message: "Account is verified Already",
      });
    }

    next();
  } catch (error) {
    console.error("Database error in verifyEmailExist middleware:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong, please try again",
    });
  }
};

export const emailExistsCheckForForgotPassword = async (
  req: typedRequestType<forgotPasswordType["body"]>,
  res: Response,
  next: NextFunction,
) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
    });
  }

  try {
    const checkEmailExist = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email],
    );

    if (checkEmailExist.rows.length < 1) {
      return res.status(409).json({
        success: false,
        message: "Email Doesn't Exist",
      });
    }

    req.body = checkEmailExist.rows[0];
    next();
  } catch (error) {
    console.log("error form email check", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const checkEmailExistAndTokenCheck = async (
  req: typedRequestType<updatePasswordType["body"]>,
  res: Response,
  next: NextFunction,
) => {
  const { email, token } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
    });
  }

  // check email exist in the db
  try {
    const checkEmailExist = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email],
    );

    if (checkEmailExist.rows.length < 1) {
      return res.status(404).json({
        success: false,
        message: "Email Doesn't Exist",
      });
    }

    // check token if token is availble

    const tokenExistsCheck = await pool.query(
      `
  SELECT * FROM user_tokens WHERE user_id = $1 AND token_type = 'password_reset'
  `,
      [checkEmailExist.rows[0].id],
    );

    if (tokenExistsCheck.rows.length < 1) {
      return res.status(400).json({
        status: false,
        message: "bad request",
      });
    }

    // check if time is not yet expired

    const now = new Date();
    const expires_at = new Date(tokenExistsCheck.rows[0].expires_at);
    console.log("now", now);
    console.log("exp", expires_at);
    if (now > expires_at) {
      return res.status(410).json({
        status: false,
        message: "token expired",
      });
    }

    // now comapare token

    const tokenComing = hashIncomingCode(token);

    if (tokenComing !== tokenExistsCheck.rows[0].token_hash) {
      return res.status(401).json({
        status: false,
        message: "incorrect token",
      });
    }
    const body = req.body;
    req.body = { ...body, id: tokenExistsCheck.rows[0].user_id };
    next();
  } catch (error) {
    console.log("error form email check", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};
