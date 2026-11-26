
"use strict";

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {

        // =====================================
        // USER IDENTIFIER
        // =====================================

        identifier: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        identifierType: {
            type: String,
            enum: ["email", "phone"],
            required: true
        },


        // =====================================
        // PASSWORD
        // =====================================

        passwordHash: {
            type: String,
            required: true,
            select: false
        },


        // =====================================
        // SUBSCRIPTION STATUS
        // =====================================

        subscriptionStatus: {
            type: String,
            enum: ["inactive", "active", "expired"],
            default: "inactive"
        },


        // =====================================
        // MEMBERSHIP PLAN
        // =====================================

        subscriptionPlan: {
            type: String,
            enum: ["basic", "standard", "premium", "family"],
            default: null
        },


        // =====================================
        // BILLING CYCLE
        // =====================================

        subscriptionBillingCycle: {
            type: String,
            enum: ["monthly", "yearly"],
            default: null
        },


        // =====================================
        // SUBSCRIPTION AMOUNT
        // =====================================

        subscriptionAmount: {
            type: Number,
            default: null
        },


        // =====================================
        // CURRENCY
        // =====================================

        subscriptionCurrency: {
            type: String,
            default: "INR"
        },


        // =====================================
        // SUBSCRIPTION START DATE
        // =====================================

        subscriptionStartedAt: {
            type: Date,
            default: null
        },


        // =====================================
        // SUBSCRIPTION EXPIRY DATE
        // =====================================

        subscriptionExpiresAt: {
            type: Date,
            default: null
        },


        // =====================================
        // DEMO PAYMENT METHOD
        // =====================================

        subscriptionPaymentMethod: {
            type: String,
            enum: ["upi", "card"],
            default: null
        }

    },
    {
        timestamps: true
    }
);


module.exports = mongoose.model("User", userSchema);
