import { Router } from "express";
import { validate } from "../../middleware/validate.middleware.js";
import * as controller from "./auth.controller.js";
import {
  signupSchema,
  loginSchema,
} from "./auth.validation.js";

const router = Router();

router.post(
  "/signup",
  validate(signupSchema),
  controller.signup
);

router.post(
  "/login",
  validate(loginSchema),
  controller.login
);

export default router;