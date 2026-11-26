
"use strict";

const User = require("../models/User");

// =====================================
// DEMO MEMBERSHIP PRICES
// Yearly values are monthly-equivalent prices.
// =====================================

const PLANS = {
    basic: {
        monthly: 149,
        yearly: 119
    },

    standard: {
        monthly: 299,
        yearly: 239
    },

    premium: {
        monthly: 499,
        yearly: 399
    },

    family: {
        monthly: 699,
        yearly: 559
    }
};


// =====================================
// ACTIVATE DEMO SUBSCRIPTION
// =====================================

const demoActivateSubscription = async (req, res, next) => {

    try {

        const plan = String(
            req.body.plan || ""
        ).trim().toLowerCase();

        const billingCycle = String(
            req.body.billingCycle || ""
        ).trim().toLowerCase();

        const paymentMethod = String(
            req.body.paymentMethod || ""
        ).trim().toLowerCase();


        // =====================================
        // 1. VALIDATE PLAN
        // =====================================

        if (!Object.prototype.hasOwnProperty.call(PLANS, plan)) {

            return res.status(400).json({
                success: false,
                message: "Invalid membership plan."
            });

        }


        // =====================================
        // 2. VALIDATE BILLING CYCLE
        // =====================================

        if (!["monthly", "yearly"].includes(billingCycle)) {

            return res.status(400).json({
                success: false,
                message: "Invalid billing cycle."
            });

        }


        // =====================================
        // 3. VALIDATE PAYMENT METHOD
        // =====================================

        if (!["upi", "card"].includes(paymentMethod)) {

            return res.status(400).json({
                success: false,
                message: "Invalid payment method."
            });

        }


        // =====================================
        // 4. GET AUTHENTICATED USER
        // =====================================

        const userId = req.user?._id;

        if (!userId) {

            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });

        }


        // =====================================
        // 5. CALCULATE AMOUNT ON SERVER
        // =====================================

        const monthlyEquivalent =
            PLANS[plan][billingCycle];

        const amount =
            billingCycle === "yearly"
                ? monthlyEquivalent * 12
                : monthlyEquivalent;


        // =====================================
        // 6. CALCULATE SUBSCRIPTION DATES
        // =====================================

        const startedAt = new Date();

        const expiresAt = new Date(startedAt);

        if (billingCycle === "yearly") {

            expiresAt.setFullYear(
                expiresAt.getFullYear() + 1
            );

        } else {

            expiresAt.setMonth(
                expiresAt.getMonth() + 1
            );

        }


        // =====================================
        // 7. UPDATE USER IN MONGODB
        // =====================================

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                $set: {
                    subscriptionStatus: "active",

                    subscriptionPlan: plan,

                    subscriptionBillingCycle: billingCycle,

                    subscriptionAmount: amount,

                    subscriptionCurrency: "INR",

                    subscriptionStartedAt: startedAt,

                    subscriptionExpiresAt: expiresAt,

                    subscriptionPaymentMethod: paymentMethod
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedUser) {

            return res.status(404).json({
                success: false,
                message: "User account not found."
            });

        }


        // =====================================
        // 8. SEND SUCCESS RESPONSE
        // =====================================

        return res.status(200).json({

            success: true,

            demo: true,

            message: "Demo subscription activated successfully.",

            subscription: {
                plan: updatedUser.subscriptionPlan,

                billingCycle:
                    updatedUser.subscriptionBillingCycle,

                amount:
                    updatedUser.subscriptionAmount,

                currency:
                    updatedUser.subscriptionCurrency,

                status:
                    updatedUser.subscriptionStatus,

                startedAt:
                    updatedUser.subscriptionStartedAt,

                expiresAt:
                    updatedUser.subscriptionExpiresAt,

                paymentMethod:
                    updatedUser.subscriptionPaymentMethod
            }

        });

    } catch (error) {

        next(error);

    }

};


module.exports = {
    demoActivateSubscription
};
