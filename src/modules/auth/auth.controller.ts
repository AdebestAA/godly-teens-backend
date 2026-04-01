import { Request, Response } from "express";
import { signupService } from "./auth.service";
import { signupType } from "./auth.interface";

import nodemailer from "nodemailer";
import { brevo_password, brevo_user } from "../../constants";

// const transporter = nodemailer.createTransport({
//   host: "smtp-relay.brevo.com",
//   port: 587,
//   secure: false,
//   auth: {
//     user: brevo_user,
//     pass: brevo_password,
//   },
// });

export const signupController = async (
  req: Request<{}, {}, signupType["body"]>,
  res: Response,
) => {
  if (!req.body) {
    res
      .status(400)
      .json({ status: false, data: { message: "request body is required" } });
  }

  const { status, ...responseData } = await signupService(req.body);

  //   const response = await transporter.sendMail({
  //     from: "streetopsng@gmail.com",
  //     to: "aadebesta@gmail.com",
  //     subject: "Verify your email",
  //     html: `
  //         <h2>Verify your email</h2>
  //         <p>Click the link below:</p>

  //       `,
  //   });

  res.status(status).json({
    ...responseData,
  });
};
