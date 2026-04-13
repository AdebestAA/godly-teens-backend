import pool from "../../configs/db";
import { signinType, signupType, typeSignUpService } from "./auth.interface";
import bcrypt from "bcrypt";
import { generateToken } from "../../utils/token.util";
import nodemailer from "nodemailer";
import {
  brevo_api_key,
  brevo_password,
  brevo_user,
  client_url,
} from "../../constants";
import { PoolClient } from "pg";

const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,
  secure: false,
  auth: {
    user: brevo_user,
    pass: brevo_password,
  },
});

export const signinService = async (user: any): Promise<typeSignUpService> => {
  const {
    password: dbPassword,
    email_verification_expires,
    email_verification_token,
    ...userData
  } = user;
  const token = generateToken({ id: userData.id, email: userData.email });

  return {
    success: true,
    status: 200,
    data: { ...userData, token },
  };
};

export const signupService = async (
  data: signupType["body"],
  client?: PoolClient,
): Promise<typeSignUpService> => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(data.password, salt);

  try {
    const checkEmailExist = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [data.email],
    );
    let response;

    // this check is for resend of verification code, so for someone that has signed up before but don't complete their registration but now entered their mail again for signup, do we just update the other columns with the newly sent info and if the email don't exist we just create a user straight up and else{} is handling that
    if (checkEmailExist.rows[0]) {
      response = await pool.query(
        `
            UPDATE users 
    SET password = $2,
        first_name = $3,
        last_name = $4
    WHERE email = $1
    RETURNING *
            `,
        [data.email, hashedPassword, data.first_name, data.last_name],
      );
    } else {
      response = await pool.query(
        `
              INSERT INTO users(email,password,first_name,last_name)
              VALUES($1,$2,$3,$4)
              RETURNING *
              `,
        [data.email, hashedPassword, data.first_name, data.last_name],
      );
    }

    const {
      password: dbPassword,
      email_verification_token,
      email_verification_expires,
      ...userData
    } = response.rows[0];

    return {
      success: true,
      status: 201,
      data: { ...userData },
    };
  } catch (error) {
    console.error("Signup database error:", error);
    return {
      success: false,
      status: 500,
      message: "an error occured",
    };
  }
};

// // send verification
// export const sendVerificationToken = async (
//   email: string,
//   rawToken: string,
//   type: "email_verify" | "password_reset" = "email_verify",
// ) => {
//   try {
//     let response;
//     if (type == "email_verify") {
//       response = await transporter.sendMail({
//         from: "streetopsng@gmail.com",
//         to: email,
//         subject: "Verify your email",
//         html: ` <h2>Verify your email</h2>
//           <p>Click the link below to verify you email</p>

//           <h1>
//           <a href="${client_url}auth/email-verify?email=${
//             email
//           }&token=${rawToken}">
//           Verify email
//           </a>
//           </h1>

//           `,
//       });
//     } else {
//       response = await transporter.sendMail({
//         from: "streetopsng@gmail.com",
//         to: email,
//         subject: "Reset Password",
//         html: ` <h2>Reset your password</h2>
//           <p>Click the link below to Reset Your Password</p>

//           <h1>
//           <a href="${client_url}auth/forgot-password?email=${
//             email
//           }&token=${rawToken}">
//          Reset Password
//           </a>
//           </h1>

//           `,
//       });
//     }
//   } catch (error) {
//     console.log(error);

//     if (type == "email_verify") {
//       throw new Error("Failed to send verification email");
//     } else {
//       throw new Error("an error occured");
//     }
//   }
// };

export const sendVerificationToken = async (
  email: string,
  rawToken: string,
  type: "email_verify" | "password_reset" = "email_verify",
) => {
  try {
    const isVerify = type === "email_verify";

    const subject = isVerify ? "Verify your email" : "Reset Password";

    const url = isVerify
      ? `${client_url}auth/email-verify?email=${email}&token=${rawToken}`
      : `${client_url}auth/forgot-password?email=${email}&token=${rawToken}`;

    const html = isVerify
      ? `
        <h2>Verify your email</h2>
        <p>Click the link below to verify your email</p>
        <h1>
          <a href="${url}">Verify email</a>
        </h1>
      `
      : `
        <h2>Reset your password</h2>
        <p>Click the link below to reset your password</p>
        <h1>
          <a href="${url}">Reset Password</a>
        </h1>
      `;

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": brevo_api_key,
        // "api-key": process.env.BREVO_API_KEY!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          email: "streetopsng@gmail.com",
          name: "Paige",
        },
        to: [{ email }],
        subject,
        htmlContent: html,
      }),
    });

    // const data = await response.json();

    // console.log("BREVO RESPONSE:", data);

    // if (!response.ok) {
    //   throw new Error(JSON.stringify(data));
    // }
  } catch (error) {
    console.log("EMAIL ERROR:", error);

    if (type === "email_verify") {
      throw new Error("Failed to send verification email");
    } else {
      throw new Error("An error occurred");
    }
  }
};

//save verification
export const saveVerificationToken = async (
  id: string,
  token: string,
  client?: PoolClient,
) => {
  try {
    const result = await pool.query(
      `
UPDATE users
SET email_verification_token = $2,
 email_verification_expires = NOW() + INTERVAL '1 hour'
WHERE id = $1
    `,
      [id, token],
    );
  } catch (error) {
    throw new Error("something went wrong");
    // throw new Error("something went wrong");
  }
};

// save hashedtoken for forgot-password

export const saveHashedToken = async (
  id: string,
  hashToken: string,
  tokenType: "email_verify" | "password_reset",
  client: PoolClient,
) => {
  try {
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    const response = await client.query(
      `
  INSERT INTO user_tokens (user_id,token_type,token_hash,expires_at)
  VALUES($1,$2,$3,$4)
  ON CONFLICT (user_id,token_type)
  DO UPDATE SET
  token_hash = EXCLUDED.token_hash,
  expires_at = EXCLUDED.expires_at
  `,
      [id, tokenType, hashToken, expiresAt],
    );
  } catch (error) {
    console.log(error);

    throw new Error("sorry,an error occured");
  }
};
