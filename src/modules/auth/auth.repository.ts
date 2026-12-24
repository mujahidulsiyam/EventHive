import { pool } from "../../config/db.js";
import type {
  PublicUser,
  UserRecord,
} from "./auth.interface.js";
import type { SignupInput } from "./auth.validation.js";

export const insertUser = async (
  input: SignupInput,
  hashedPassword: string
): Promise<PublicUser | undefined> => {
  const result = await pool.query<PublicUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, name, email, role, created_at, updated_at`,
    [
      input.name,
      input.email,
      hashedPassword,
      input.role,
    ]
  );

  return result.rows[0];
};

export const findUserByEmail = async (
  email: string
): Promise<UserRecord | undefined> => {
  const result = await pool.query<UserRecord>(
    `SELECT id, name, email, password, role,
            created_at, updated_at
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0];
};