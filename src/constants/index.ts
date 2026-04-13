import dotenv from "dotenv";
dotenv.config();

export const db_url = process.env.DATABASE_URL;

export const port = process.env.PORT;

export const resend_key = process.env.RESEND_API_KEY;

export const brevo_password = process.env.BREVO_PASSWORD;

export const brevo_user = process.env.BREVO_USER;

export const client_url = process.env.CLIENT_URL;

export const brevo_api_key: string = process.env.BREVO_API_KEY!;
