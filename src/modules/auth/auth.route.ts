import { Router } from "express";
import { registerUserController } from "./auth.controller";

const router = Router();

// Register User
router.post("/signup", registerUserController);

export const authRoute = router;