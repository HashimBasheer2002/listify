
import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import { generateToken } from "../utils/jwt.js";
import {
  setAuthCookie,
  clearAuthCookie,
} from "../utils/auth-cookie.js";

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  // Check whether the email is already registered
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "Email is already registered",
    });
  }

  // Hash the password before storing it
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create the user document
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  return res.status(201).json({
    success: true,
    message: "Registration successful",
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
};





export const login = async (req, res) => {
  const { email, password } = req.body;

  // Find the user and explicitly retrieve the password hash
  const user = await User.findOne({ email })
    .select("+password");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  // Verify the submitted password
  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  // Generate JWT
  const token = generateToken(user._id);

  // Set authentication cookie
  setAuthCookie(res, token);

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
};





export const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
};




export const logout = (req, res) => {
  clearAuthCookie(res);

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};
