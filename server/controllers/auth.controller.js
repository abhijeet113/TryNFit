import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { io } from "../index.js";
import sharp from "sharp";
import cloudinary from "../utils/cloudinaryFn.js";

// Generate JWT Token
const generateToken = (userId) => {
	return jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, {
		expiresIn: "30d",
	});
};

// Helper function to format user response
const formatUserResponse = (user) => {
	return {
		id: user._id.toString(),
		email: user.email,
		username:user.username
		// Add additional fields here if needed
	};
};

export const register = async (req, res) => {
	try {
		const { email, password, username} = req.body;
		console.log(email, password);

		// Check if user exists
		const userExists = await User.findOne({ email });
		console.log(userExists);
		if (userExists) {
			console.log("user exists");
			return res.status(400).json({
				success: false,
				message: "User already exists",
			});
		}

		console.log("creating user")
		const userUsername = username || email.split('@')[0];

		// Create user
		const user = await User.create({
			email,
			password,
			username: userUsername,
		});
		console.log("created user");
		// Generate token
		const token = generateToken(user._id);

		res.status(201).json({
			success: true,
			token,
			user: formatUserResponse(user),
		});
	} catch (error) {
		console.log("error is ",error.message);
		res.status(500).json({
			success: false,
			message: error.message,
		});
	}
};

export const login = async (req, res) => {
	try {
		const { email, password } = req.body;
		console.log(email,password);
		
		// io.emit("notification", "login attempt found");

		// Check if user exists
		const user = await User.findOne({ email });
		if (!user) {
			console.log("user not found");
			return res.status(401).json({
				success: false,
				message: "Invalid credentials",
			});
		}

		// Check password
		const isMatch = await user.comparePassword(password);
		console.log(isMatch);
		
		if (!isMatch) {
			console.log("not matched")
			return res.status(401).json({
				success: false,
				message: "Invalid credentials",
			});
		}

		// Generate token
		const token = generateToken(user._id);

		res.json({
			success: true,
			token,
			user: formatUserResponse(user),
		});
	} catch (error) {
		res.status(500).json({
			success: false,
			message: error.message,
		});
	}
};


// Fetch profile information by user ID
export const fetchProfile = async (req, res) => {
	try {
		// Assuming user ID is passed as a URL parameter, e.g., /api/profile/:id
		const userId = req.params.userId;
		const user = await User.findById(userId).select("-password");
		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}
		res.json({
			success: true,
			user,
		});
	} catch (error) {
		res.status(500).json({
			success: false,
			message: error.message,
		});
	}
};

// Update profile information by user ID
export const updateProfile = async (req, res) => {
	try {
		console.log(req.body);
		console.log(req.file);
		// Assuming user ID is passed as a URL parameter, e.g., /api/profile/:id
		const userId = req.body._id;
		const updatedUser = await User.findByIdAndUpdate(userId, req.body, {
			new: true,
			runValidators: true,
		});
		if (!updatedUser) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}
		res.json({
			success: true,
			updatedUser,
		});
	} catch (error) {
		res.status(500).json({
			success: false,
			message: error.message,
		});
	}
};



