import dotenv from "dotenv";
dotenv.config();

export const db_url = process.env.DATABASE_URL;

export const port = process.env.PORT;
