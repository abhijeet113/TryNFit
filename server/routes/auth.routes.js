import express from "express";
import {
	register,
	login,
	fetchProfile,
	updateProfile,
} from "../controllers/auth.controller.js";
import upload from "../middlewares/multer.js";

const router = express.Router();

router.post("/signup", register);
router.post("/login", login);
router.get("/profile/:userId", fetchProfile);
router.post("/updateProfile", updateProfile);


export default router;
