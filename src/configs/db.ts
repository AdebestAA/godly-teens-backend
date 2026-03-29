import { Pool } from "pg";
import { db_url } from "../constants";

const pool = new Pool({
  connectionString: db_url,
  ssl: {
    rejectUnauthorized: false,
  },
});

export default pool;
