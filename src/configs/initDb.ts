import pool from "./db";

// add user
const createUserTable = async () => {
  const userQuery = `
CREATE TABLE IF NOT EXISTS users(
id UUID PRIMARY KEY DEFAULT gen_random_uuid() ,
name VARCHAR(30) NOT NULL,
email VARCHAR(100) NOT NULL UNIQUE,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
`;
  try {
    await pool.query(userQuery);
    console.log("table create success fully");
  } catch (error) {
    console.log("an error occured");
  }
};

// add password column to table
const addPasswordField = async () => {
  const myQuery = `
  ALTER TABLE users
  ADD COLUMN password TEXT
  `;
  try {
    await pool.query(myQuery);
    console.log("added password column");
  } catch (error) {
    console.log("an error occured");
  }
};
// add password column to table
const addTempPasswordForExistingUser = async () => {
  const myQuery = `
  UPDATE users
  SET password = 'temp_password'
  WHERE password IS NULL
  `;
  try {
    await pool.query(myQuery);
    console.log("added temp password");
  } catch (error) {
    console.log("an error occured");
  }
};
// make password required
const makePasswordRequired = async () => {
  const myQuery = `
  ALTER TABLE users
  ALTER COLUMN password SET NOT NULL
  `;
  try {
    await pool.query(myQuery);
    console.log("password now compulsory");
  } catch (error) {
    console.log("an error occured");
  }
};

// addTempPasswordForExistingUser();

// makePasswordRequired();
// addPasswordField();

// createUserTable();

// const createUser = async () => {
//   try {
//     const response = await pool.query(
//       `
//             INSERT INTO users(name,email)
//             VALUES($1,$2)
//             RETURNING *
//             `,
//       ["john", "john@gmail.com"],
//     );

//     console.log(response.rows);
//     console.log("data submitted");
//   } catch (error) {
//     console.log(error);
//   }
// };

// createUser();

const userTokenTableCreation = async () => {
  try {
    pool.query(`
      CREATE TABLE IF NOT EXISTS user_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_type TEXT NOT NULL CHECK (
    token_type IN ('email_verify', 'password_reset')
  ),
  user_id UUID NOT NULL,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
      `);

    console.log("table created successfully");
  } catch (error) {
    console.log(error, "unable to create table");
  }
};

const userTokenTable = async () => {
  try {
    const res = await pool.query(`
      ALTER TABLE user_tokens
      ADD CONSTRAINT unique_user_token_type
    UNIQUE (user_id, token_type)
    `);
    console.log(res);

    console.log("successful");
  } catch (error) {
    console.log(error);

    console.log("something went wrong");
  }
};

// userTokenTableCreation();
// userTokenTable();
