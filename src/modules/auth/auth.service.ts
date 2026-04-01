import pool from "../../configs/db";
import { signinType, signupType, typeSignUpService } from "./auth.interface";
import bcrypt from "bcrypt";
import { generateToken } from "../../utils/token.util";

export const signinService = async (
  { password }: signinType["body"],
  user: any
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

export const signupService = async ({
  first_name,
  last_name,
  email,
  password,
}: signupType["body"]): Promise<typeSignUpService> => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  try {
    const response = await pool.query(
      `
            INSERT INTO users(email,password,first_name,last_name)
            VALUES($1,$2,$3,$4)
            RETURNING *
            `,
      [email, hashedPassword, first_name, last_name]
    );

    const { password: dbPassword, ...userData } = response.rows[0];
    const token = generateToken({ id: userData.id, email: userData.email });

    return {
      success: true,
      status: 201,
      data: { ...userData, token },
    };
  } catch (error) {
    console.error("Signup database error:", error);
    return {
      success: false,
      status: 500,
      message: "database error",
    };
  }
};
