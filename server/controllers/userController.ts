import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db/config.ts";
import { AuthenticatedRequest } from "../middlewares/authMiddleware.ts";

const JWT_SECRET = process.env.JWT_SECRET || "nutrition_assistant_secret_987654";

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password, age, weight, height, gender, activityLevel, goal } = req.body;

    if (!username || !email || !password || !age || !weight || !height || !gender || !activityLevel || !goal) {
      res.status(400).json({ message: "Please enter all required fields" });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ message: "Please provide a valid email address" });
      return;
    }

    const existingUser = db.getUserByEmail(email);
    if (existingUser) {
      res.status(400).json({ message: "User with this email already exists" });
      return;
    }

    // Password hashing
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = db.createUser({
      username,
      email,
      passwordHash,
      age: Number(age),
      weight: Number(weight),
      height: Number(height),
      gender,
      activityLevel,
      goal
    });

    // Create JWT Token
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, username: newUser.username },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { passwordHash: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
      token,
      user: userWithoutPassword
    });
  } catch (error: any) {
    console.error("Register user error:", error);
    res.status(500).json({ message: "Server error during registration", error: error.message });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: "Please enter email and password" });
      return;
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      res.status(400).json({ message: "Invalid email or password" });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(400).json({ message: "Invalid email or password" });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { passwordHash: _, ...userWithoutPassword } = user;

    res.status(200).json({
      token,
      user: userWithoutPassword
    });
  } catch (error: any) {
    console.error("Login user error:", error);
    res.status(500).json({ message: "Server error during login", error: error.message });
  }
};

export const getUserProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized access" });
      return;
    }

    const user = db.getUserById(userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const { passwordHash: _, ...userWithoutPassword } = user;
    res.status(200).json(userWithoutPassword);
  } catch (error: any) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Server error retrieving profile", error: error.message });
  }
};

export const updateUserProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(410).json({ message: "Unauthorized access" });
      return;
    }

    const { username, age, weight, height, gender, activityLevel, goal } = req.body;

    const updates: any = {};
    if (username) updates.username = username;
    if (age) updates.age = Number(age);
    if (weight) updates.weight = Number(weight);
    if (height) updates.height = Number(height);
    if (gender) updates.gender = gender;
    if (activityLevel) updates.activityLevel = activityLevel;
    if (goal) updates.goal = goal;

    const updatedUser = db.updateUser(userId, updates);
    if (!updatedUser) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const { passwordHash: _, ...userWithoutPassword } = updatedUser;
    res.status(200).json(userWithoutPassword);
  } catch (error: any) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Server error updating profile", error: error.message });
  }
};
