import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import crypto from "crypto";
import { typeGenerateTokenForVerification } from "../types";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "fallbacksecret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export const generateToken = (payload: object): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
};

export const verifyToken = (token: string): any => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

export const generateTokenForVerification =
  (): typeGenerateTokenForVerification => {
    const rawToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    return { rawToken, hashedToken };
  };

export const hashIncomingCode = (receivedToken: string) => {
  const hashedReceivedToken = crypto
    .createHash("sha256")
    .update(receivedToken)
    .digest("hex");

  return hashedReceivedToken;
};
