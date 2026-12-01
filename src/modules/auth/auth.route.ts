import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

// Register User
router.post("/signup", authController.registerUser);


export const authRoute = router;