
"use strict";

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ==========================================
// COOKIE OPTIONS
// ==========================================

const getCookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/"
});

// ==========================================
// GENERATE JWT
// ==========================================

const generateToken = (userId) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing in .env");
    }

    return jwt.sign(
        { userId: userId.toString() },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// ==========================================
// SET AUTH COOKIE
// ==========================================

const setLoginCookie = (res, userId) => {
    const token = generateToken(userId);

    res.cookie(
        "netflix_token",
        token,
        getCookieOptions()
    );
};

// ==========================================
// SAFE USER DATA
// ==========================================

const getSafeUserData = (user) => ({
    id: user._id.toString(),
    identifier: user.identifier,
    identifierType: user.identifierType,

    subscriptionStatus: user.subscriptionStatus,
    subscriptionPlan: user.subscriptionPlan,
    subscriptionBillingCycle: user.subscriptionBillingCycle,
    subscriptionAmount: user.subscriptionAmount,
    subscriptionCurrency: user.subscriptionCurrency,
    subscriptionStartedAt: user.subscriptionStartedAt,
    subscriptionExpiresAt: user.subscriptionExpiresAt,
    subscriptionPaymentMethod: user.subscriptionPaymentMethod
});

// ==========================================
// 1. REGISTER + AUTOMATIC LOGIN
// ==========================================

const register = async (req, res, next) => {
    try {
        const body = req.body || {};

        const rawIdentifier =
            body.identifier ??
            body.email ??
            body.emailOrPhone ??
            body.phone ??
            "";

        const identifier = String(rawIdentifier)
            .trim()
            .toLowerCase();

        let identifierType = String(
            body.identifierType || ""
        ).trim().toLowerCase();

        if (!identifierType && identifier.includes("@")) {
            identifierType = "email";
        }

        if (
            !identifierType &&
            /^[+0-9\s().-]+$/.test(identifier)
        ) {
            identifierType = "phone";
        }

        const password = String(
            body.password ?? body.newPassword ?? ""
        );

        if (!identifier || !password) {
            return res.status(400).json({
                success: false,
                message: "Email/phone and password are required."
            });
        }

        if (!["email", "phone"].includes(identifierType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or phone number."
            });
        }

        if (
            identifierType === "email" &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(identifier)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (
            identifierType === "phone" &&
            !/^\+?[0-9\s().-]{7,20}$/.test(identifier)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number."
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."
            });
        }

        const existingUser = await User.findOne({
            identifier
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Account already exists. Please sign in."
            });
        }

        const passwordHash = await bcrypt.hash(
            password,
            12
        );

        const user = await User.create({
            identifier,
            identifierType,
            passwordHash,
            subscriptionStatus: "inactive"
        });

        // Automatically log in immediately after registration.
        // This is required before the user reaches checkout.
        setLoginCookie(res, user._id);

        return res.status(201).json({
            success: true,
            message: "Account created and signed in successfully.",
            data: getSafeUserData(user)
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Account already exists. Please sign in."
            });
        }

        next(error);
    }
};

// ==========================================
// 2. LOGIN
// ==========================================

const login = async (req, res, next) => {
    try {
        const body = req.body || {};

        const rawIdentifier =
            body.identifier ??
            body.email ??
            body.emailOrPhone ??
            body.phone ??
            "";

        const identifier = String(rawIdentifier)
            .trim()
            .toLowerCase();

        const password = String(
            body.password ?? body.newPassword ?? ""
        );

        if (!identifier || !password) {
            return res.status(400).json({
                success: false,
                message: "Email/phone and password are required."
            });
        }

        const user = await User.findOne({
            identifier
        }).select("+passwordHash");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email/phone or password."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email/phone or password."
            });
        }

        setLoginCookie(res, user._id);

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            data: getSafeUserData(user)
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// 3. LOGOUT
// ==========================================

const logout = (req, res) => {
    res.clearCookie("netflix_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully."
    });
};

// ==========================================
// 4. GET CURRENT USER
// ==========================================

const getMe = async (req, res, next) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated."
            });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User account not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: getSafeUserData(user)
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// EXPORT
// ==========================================

module.exports = {
    register,
    login,
    logout,
    getMe
};
