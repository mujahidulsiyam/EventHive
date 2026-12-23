import { readFile } from "node:fs/promises";
import { pool } from "../config/db.js";

export const initializeDatabase = async (): Promise<void> => {
  const schema = await readFile(
    new URL("./schema.sql", import.meta.url),
    "utf-8"
  );

  await pool.query(schema);

  console.log("Database initialized successfully");
};