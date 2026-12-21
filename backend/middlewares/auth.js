
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

const auth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Token required"
            });
        }

        const token = authHeader.split(" ")[1];
        const secret = process.env.ACCESS_TOKEN_SECRET;
        if (!secret) {
            throw new Error("JWT secret is missing");
        }

        const decoded = jwt.verify(token, secret);
        const user = await User.findById(decoded.id);
        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "User not found or inactive"
            });
        }

        req.user = user;
        req.userId = user._id;
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

export default auth;
