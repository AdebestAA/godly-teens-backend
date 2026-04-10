import pool from "../../configs/db";
import { signinType, signupType, typeSignUpService } from "./auth.interface";
import bcrypt from "bcrypt";
import { generateToken } from "../../utils/token.util";
import nodemailer from "nodemailer";
import { brevo_password, brevo_user, client_url } from "../../constants";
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

export const signinService = async (
  { password }: signinType["body"],
  user: any,
): Promise<typeSignUpService> => {
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return {
      success: false,
      message: "Invalid credentials",
      status: 401,
    };
  }

  const { password: dbPassword, ...userData } = user;
  const token = generateToken({ id: userData.id, email: userData.email });

  return {
    success: true,
    status: 200,
    data: { ...userData, token },
  };
};

export const signupService = async (
  data: signupType["body"],
  client: PoolClient,
): Promise<typeSignUpService> => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(data.password, salt);

  try {
    const checkEmailExist = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [data.email],
    );
    let response;
    if (!checkEmailExist.rows[0].is_verified) {
      response = await client.query(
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
      response = await client.query(
        `
              INSERT INTO users(email,password,first_name,last_name)
              VALUES($1,$2,$3,$4)
              RETURNING *
              `,
        [data.email, hashedPassword, data.first_name, data.last_name],
      );
    }

    const { password: dbPassword, ...userData } = response.rows[0];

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

// send verification
export const sendVerificationToken = async (
  email: string,
  rawToken: string,
) => {
  try {
    const response = await transporter.sendMail({
      from: "streetopsng@gmail.com",
      to: email,
      subject: "Verify your email",
      html: ` <h2>Verify your email</h2>
          <p>Click the link below to verify you email</p>

         <h1>
          <a href="${client_url}auth/email-verify?email=${
            email
          }&token=${rawToken}">
            Verify email
          </a>
         </h1>
        
        `,
    });
  } catch (error) {
    console.log(error);

    throw new Error("Failed to send verification email");
  }
};

//ave verification
export const saveVerificationToken = async (
  id: string,
  token: string,
  client: PoolClient,
) => {
  try {
    const result = await client.query(
      `
UPDATE users
SET email_verification_token = $2,
 email_verification_expires = NOW() + INTERVAL '1 hour'
WHERE id = $1
    `,
      [id, token],
    );
  } catch (error) {
    throw new Error("something went wrong from save verification");
    // throw new Error("something went wrong");
  }
};
