import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { ZodObject } from "zod";

export const validate = (schema: ZodObject) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.body) {
      return res
        .status(400)
        .json({ success: false, message: "request body is required" });
    }
    try {
      const parsedValue = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      req.body = parsedValue.body as any;

      next();
    } catch (error: any) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          message: error.issues?.[0].message,
        });
      } else {
        res
          .status(400)
          .json({ success: false, message: "something went wrong" });
      }
    }
  };
};

export const validateEmail = (schema: ZodObject) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.body) {
      return res
        .status(400)
        .json({ success: false, message: "request body is required" });
    }
    try {
      const parsedValue = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      req.body = parsedValue.body as any;

      next();
    } catch (error: any) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          message: error.issues?.[0].message,
        });
      } else {
        res
          .status(400)
          .json({ success: false, message: "something went wrong" });
      }
    }
  };
};
