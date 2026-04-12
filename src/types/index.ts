import { Request } from "express";

export type typeResponse = {
  status: number;
  success: boolean;
  message?: string;
  data?: unknown;
};

export type typeGenerateTokenForVerification = {
  rawToken: string;
  hashedToken: string;
};

export type typedRequestType<T> = Request<{}, {}, T>;
