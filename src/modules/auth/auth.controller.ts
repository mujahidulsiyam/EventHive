import type { RequestHandler } from "express";
import { sendResponse } from "../../utils/sendResponse.js";
import * as service from "./auth.service.js";
import type {
  SignupInput,
  LoginInput,
} from "./auth.validation.js";

export const signup: RequestHandler = async (req, res) => {
  const input = res.locals.body as SignupInput;

  const user = await service.signup(input);

  sendResponse(
    res,
    201,
    "User registered successfully",
    user
  );
};

export const login: RequestHandler = async (req, res) => {
  const input = res.locals.body as LoginInput;

  const result = await service.login(input);

  sendResponse(
    res,
    200,
    "Login successful",
    result
  );
};