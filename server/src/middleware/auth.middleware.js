
import mongoose from "mongoose";
import User from "../models/user.model.js";
import { verifyToken } from "../utils/jwt.js";
import { AUTH_COOKIE_NAME } from "../utils/auth-cookie.js";

export const authenticate = async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  let decoded;

  try {
    decoded = verifyToken(token);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "Session expired. Please log in again"
          : "Invalid authentication token",
    });
  }

  if (!mongoose.isObjectIdOrHexString(decoded.sub)) {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication token",
    });
  }

  const user = await User.findById(decoded.sub);

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "User account no longer exists",
    });
  }

  req.user = user;

  next();
};
