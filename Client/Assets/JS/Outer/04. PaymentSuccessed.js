
"use strict";

document.addEventListener("DOMContentLoaded", async () => {

    // =====================================
    // 1. CONFIGURATION
    // =====================================

    const API_BASE_URL =
        `${window.location.protocol}//${window.location.hostname || "localhost"}:5001/api`;

    const MEMBERSHIP_URL = "02. Membership.html";

    const PROFILE_URL =
        "../Inside/02.%20ProfileSection.html";


    // =====================================
    // 2. HTML ELEMENTS
    // =====================================

    const successCard =
        document.getElementById("successCard");

    const continueButton =
        document.getElementById("continueButton");

    const successPlan =
        document.getElementById("successPlan");

    const orderIdElement =
        document.getElementById("orderId");

    const successBilling =
        document.getElementById("successBilling");

    const successMethod =
        document.getElementById("successMethod");

    const successAmount =
        document.getElementById("successAmount");

    const successTotal =
        document.getElementById("successTotal");


    // =====================================
    // 3. PLAN CONFIGURATION
    // =====================================

    const plans = {
        basic: {
            name: "Basic Plan",
            monthly: 149,
            yearly: 119
        },

        standard: {
            name: "Standard Plan",
            monthly: 299,
            yearly: 239
        },

        premium: {
            name: "Premium Plan",
            monthly: 499,
            yearly: 399
        },

        family: {
            name: "Family Plan",
            monthly: 699,
            yearly: 559
        }
    };


    // =====================================
    // 4. URL PARAMETERS
    // =====================================

    const params =
        new URLSearchParams(window.location.search);

    const plan =
        (params.get("plan") || "").toLowerCase();

    const billing =
        (params.get("billing") || "").toLowerCase();

    const amount =
        Number(params.get("amount"));

    const method =
        (params.get("method") || "").toLowerCase();


    // =====================================
    // 5. ERROR DISPLAY
    // =====================================

    function showError(title, message) {

        if (!successCard) {
            console.error(title, message);
            return;
        }

        successCard.innerHTML = `
            <div class="success-icon-wrapper">
                <div class="success-circle"
                     style="border-color:#e50914;color:#e50914;">
                    <span style="font-size:42px;font-weight:bold;">!</span>
                </div>
            </div>

            <div class="success-heading">
                <span class="success-label" style="color:#e50914;">
                    VERIFICATION FAILED
                </span>

                <h1 class="error-heading">${title}</h1>

                <p class="error-message">${message}</p>
            </div>

            <a href="${MEMBERSHIP_URL}" class="back-membership">
                ← Back to Membership
            </a>
        `;
    }


    // =====================================
    // 6. VALIDATE URL PARAMETERS
    // =====================================

    const validPlan =
        Object.prototype.hasOwnProperty.call(plans, plan);

    const validBilling =
        ["monthly", "yearly"].includes(billing);

    const validMethod =
        ["upi", "card"].includes(method);

    if (
        !validPlan ||
        !validBilling ||
        !validMethod ||
        !Number.isSafeInteger(amount) ||
        amount <= 0
    ) {
        showError(
            "Invalid checkout details",
            "Please return to Membership and select your plan again."
        );

        return;
    }


    // =====================================
    // 7. VERIFY LOGIN SESSION
    // =====================================

    try {

        const response = await fetch(
            `${API_BASE_URL}/auth/me`,
            {
                method: "GET",
                credentials: "include",
                headers: {
                    "Accept": "application/json"
                }
            }
        );

        let result;

        try {
            result = await response.json();
        } catch {
            throw new Error("Invalid server response.");
        }

        if (!response.ok || !result.success) {

            showError(
                "Login required",
                "Your session could not be verified. Please sign in again."
            );

            return;
        }

        const user = result.data || result.user;

        if (!user) {

            showError(
                "Account not found",
                "Unable to retrieve your account details. Please sign in again."
            );

            return;
        }


        // =====================================
        // 8. VERIFY DATABASE SUBSCRIPTION
        // =====================================

        const subscriptionStatus =
            String(user.subscriptionStatus || "").toLowerCase();

        const subscriptionPlan =
            String(user.subscriptionPlan || "").toLowerCase();

        const subscriptionBillingCycle =
            String(user.subscriptionBillingCycle || "").toLowerCase();

        if (
            subscriptionStatus !== "active" ||
            subscriptionPlan !== plan ||
            subscriptionBillingCycle !== billing
        ) {

            console.error("Membership verification failed:", {
                subscriptionStatus,
                subscriptionPlan,
                subscriptionBillingCycle,
                expectedPlan: plan,
                expectedBilling: billing
            });

            showError(
                "Membership not verified",
                "Your account does not have the selected active membership."
            );

            return;
        }


        // =====================================
        // 9. VERIFY AMOUNT
        // =====================================

        const selectedPlan = plans[plan];

        const expectedAmount =
            billing === "yearly"
                ? selectedPlan.yearly * 12
                : selectedPlan.monthly;

        if (amount !== expectedAmount) {

            showError(
                "Amount verification failed",
                "The checkout amount does not match your membership plan."
            );

            return;
        }


        // =====================================
        // 10. FORMAT CURRENCY
        // =====================================

        function formatCurrency(value) {

            return new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0
            }).format(value);
        }


        // =====================================
        // 11. DISPLAY VERIFIED DETAILS
        // =====================================

        const orderId =
            "NX-" + Date.now().toString().slice(-8);

        if (successPlan) {
            successPlan.textContent = selectedPlan.name;
        }

        if (orderIdElement) {
            orderIdElement.textContent = orderId;
        }

        if (successBilling) {
            successBilling.textContent =
                billing === "yearly" ? "Yearly" : "Monthly";
        }

        if (successMethod) {
            successMethod.textContent =
                method.toUpperCase() + " (DEMO)";
        }

        if (successAmount) {
            successAmount.textContent =
                formatCurrency(amount);
        }

        if (successTotal) {
            successTotal.textContent =
                formatCurrency(amount);
        }


        // =====================================
        // 12. CONTINUE TO PROFILES
        // =====================================

        if (continueButton) {

            continueButton.addEventListener("click", () => {
                window.location.href = PROFILE_URL;
            });

        }

        console.log("Subscription verified successfully.");
        console.log("Plan:", plan);
        console.log("Billing:", billing);
        console.log("Verified amount:", amount);

    } catch (error) {

        console.error("Verification error:", error);

        showError(
            "Server connection failed",
            "Unable to verify your membership. Please try again."
        );

    }

});
