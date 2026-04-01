import { NextFunction, Request, Response } from "express";
import { ZodError, ZodObject } from "zod";

export const validate = (schema: ZodObject<any>) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const parsedValue = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      req.body = parsedValue.body as typeof req.body;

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
