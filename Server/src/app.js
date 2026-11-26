
"use strict";

// =============================================
// 1. IMPORT PACKAGES
// =============================================

const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const rateLimitPackage = require("express-rate-limit");

const rateLimit =
    rateLimitPackage.rateLimit || rateLimitPackage;


// =============================================
// 2. INITIALIZE EXPRESS
// =============================================

const app = express();


// =============================================
// 3. PROJECT PATHS
// =============================================

// Server/src/app.js se project root tak.
const clientPath = path.resolve(__dirname, "../../Client");

const homePagePath = path.join(
    clientPath,
    "Pages",
    "Inside",
    "01. HomePage.html"
);


// =============================================
// 4. BASIC APP CONFIGURATION
// =============================================

app.disable("x-powered-by");

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}


// =============================================
// 5. SECURITY MIDDLEWARE
// =============================================

app.use(
    helmet({
        contentSecurityPolicy: false,
        crossOriginEmbedderPolicy: false
    })
);


// =============================================
// 6. CORS CONFIGURATION
// =============================================

const allowedOrigins = new Set([
    "http://localhost:5001",
    "http://127.0.0.1:5001",

    "http://localhost:5500",
    "http://127.0.0.1:5500",

    "http://localhost:3000",
    "http://127.0.0.1:3000",

    "http://localhost:5173",
    "http://127.0.0.1:5173"
]);

// Optional custom frontend origin from .env.
if (process.env.CLIENT_ORIGIN) {
    allowedOrigins.add(
        process.env.CLIENT_ORIGIN.replace(/\/$/, "")
    );
}

app.use(
    cors({
        origin: (origin, callback) => {

            // Allow requests without an Origin header,
            // such as curl and server-to-server requests.
            if (!origin || allowedOrigins.has(origin)) {
                return callback(null, true);
            }

            const error = new Error(
                "This origin is not allowed by CORS."
            );

            error.status = 403;

            return callback(error);
        },

        credentials: true,

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization"
        ]
    })
);


// =============================================
// 7. BODY PARSING MIDDLEWARE
// =============================================

app.use(
    express.json({
        limit: "1mb"
    })
);

app.use(
    express.urlencoded({
        extended: true,
        limit: "1mb"
    })
);


// =============================================
// 8. COOKIE MIDDLEWARE
// =============================================

app.use(cookieParser());


// =============================================
// 9. API RATE LIMITING
// =============================================

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 500,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", apiLimiter);


// Separate rate limit for authentication routes.
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 100,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many authentication attempts. Please try again later."
    }
});


// =============================================
// 10. HEALTH CHECK API
// =============================================

app.get("/api/health", (req, res) => {

    return res.status(200).json({
        success: true,
        message: "Netflix backend is running successfully.",
        status: "OK",
        timestamp: new Date().toISOString()
    });

});


// =============================================
// 11. AUTHENTICATION ROUTES
// =============================================

app.use(
    "/api/auth",
    authLimiter,
    require("./routes/authRoutes")
);


// =============================================
// 12. MOVIE ROUTES
// =============================================

app.use(
    "/api/movies",
    require("./routes/movieRoutes")
);


// =============================================
// 13. SUBSCRIPTION ROUTES
// =============================================

app.use(
    "/api/subscription",
    require("./routes/subscriptionRoutes")
);


// =============================================
// 14. SERVE FRONTEND ASSETS
// =============================================

// CSS, JavaScript, images, icons and HTML pages
// will be accessible through /Client/...

app.use(
    "/Client",
    express.static(clientPath, {
        index: false,
        dotfiles: "ignore",
        fallthrough: true,
        maxAge: process.env.NODE_ENV === "production"
            ? "1d"
            : 0
    })
);


// =============================================
// 15. DEFAULT HOMEPAGE
// =============================================

// Keep the existing logged-out homepage unchanged.

app.get("/", (req, res, next) => {

    res.sendFile(homePagePath, (error) => {

        if (error) {
            next(error);
        }

    });

});


// =============================================
// 16. API 404 HANDLER
// =============================================

app.use("/api", (req, res) => {

    return res.status(404).json({
        success: false,
        message: "API endpoint not found.",
        path: req.originalUrl
    });

});


// =============================================
// 17. GENERAL 404 HANDLER
// =============================================

app.use((req, res) => {

    return res.status(404).send(
        "404 - Page not found."
    );

});


// =============================================
// 18. GLOBAL ERROR HANDLER
// =============================================

app.use((error, req, res, next) => {

    console.error(
        "SERVER ERROR:",
        error
    );

    const statusCode =
        error.status ||
        error.statusCode ||
        500;

    return res.status(statusCode).json({

        success: false,

        message:
            statusCode >= 500
                ? "Internal server error."
                : error.message,

        ...(process.env.NODE_ENV !== "production" && {
            error: error.message
        })

    });

});


// =============================================
// 19. EXPORT EXPRESS APP
// =============================================

module.exports = app;
