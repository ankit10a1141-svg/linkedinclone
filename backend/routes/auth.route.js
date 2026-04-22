import express from "express";
import passport from "passport";
import { login, logout, signup, getCurrentUser, forgotPassword, verifyEmail, verifyUsername, googleCallback } from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", protectRoute, getCurrentUser);

router.post("/forgot-password", forgotPassword);
router.post("/verify-email", verifyEmail);
router.post("/verify-username", verifyUsername);

router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/google/callback", passport.authenticate("google", { session: false, failureRedirect: "/login" }), googleCallback);

export default router;
