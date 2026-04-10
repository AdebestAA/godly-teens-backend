import { NextFunction, Request, Response } from "express";
import pool from "../configs/db";

export const verifyEmailExist = (shouldExist: boolean) => {
  return async (req: Request, res: Response, next: NextFunction) => {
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
