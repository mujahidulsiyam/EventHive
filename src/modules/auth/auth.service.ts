import bcrypt from "bcrypt";
import { AppError } from "../../utils/AppError.js";
import { generateToken } from "../../utils/jwt.js";
import * as repository from "./auth.repository.js";
import type {
  SignupInput,
  LoginInput,
} from "./auth.validation.js";

const SALT_ROUNDS = 10;

const dummyHash = bcrypt.hashSync(
  "not-a-real-password",
  SALT_ROUNDS
);

export const signup = async (input: SignupInput) => {
  const hashedPassword = await bcrypt.hash(
    input.password,
    SALT_ROUNDS
  );

  const user = await repository.insertUser(
    input,
    hashedPassword
  );

  if (!user) {
    throw new AppError(409, "Email already registered");
  }

  return user;
};

export const login = async (input: LoginInput) => {
  const user = await repository.findUserByEmail(input.email);

  const isPasswordValid = await bcrypt.compare(
    input.password,
    user?.password ?? dummyHash
  );

  if (!user || !isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = generateToken({
    id: user.id,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};