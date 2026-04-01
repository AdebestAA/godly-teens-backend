import pool from "../../configs/db";
import { signupType, typeSignUpService } from "./auth.interface";
import bcrypt from "bcrypt";

export const signupService = async ({
  first_name,
  last_name,
  email,
  password,
}: signupType["body"]): Promise<typeSignUpService> => {
  // check if email already exists in the database

  const checkEmailExist = await pool.query(
    `
  SELECT id FROM users WHERE email = $1
  `,
    [email],
  );

  console.log("email exist", checkEmailExist);

  if (checkEmailExist.rows.length > 0) {
    return {
      success: false,
      message: "email already exist",
      status: 400,
    };
  }

  // hash passowrd

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  try {
    const response = await pool.query(
      `
            INSERT INTO users(email,password,first_name,last_name)
            VALUES($1,$2,$3,$4)
            RETURNING *
            `,
      [email, hashedPassword, first_name, last_name],
    );

    console.log(response.rows);
    console.log("data submitted");
    const { password: dbPassword, ...dataRes } = response.rows[0];
    return {
      success: true,
      status: 201,
      data: dataRes,
    };
  } catch (error) {
    console.log(error);
    return {
      success: false,
      status: 500,
      message: "database error",
    };
  }
};
