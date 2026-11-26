"use strict";

const express = require("express");
const router = express.Router();

const {
    demoActivateSubscription
} = require("../controllers/subscriptionController");

const authMiddleware = require("../middleware/authMiddleware");

router.post(
    "/demo-activate",
    authMiddleware,
    demoActivateSubscription
);

module.exports = router;