
"use strict";

/* =====================================================
   NETFLIX CLONE - CHECKOUT JAVASCRIPT

   FEATURES:
   1. Read selected membership plan
   2. Monthly and yearly billing calculation
   3. Update order summary
   4. UPI payment form validation (demo only)
   5. Card form validation (demo only)
   6. Card number and expiry formatting
   7. Authenticated backend subscription activation
   8. Verify subscription after activation
   9. Redirect to Payment Success page

   IMPORTANT:
   This is a demo checkout.
   No real UPI or card payment is processed.
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // =================================================
    // 1. CONFIGURATION
    // =================================================

    const API_BASE_URL =
        `${window.location.protocol}//${window.location.hostname || "localhost"}:5001/api`;

    const PAYMENT_SUCCESS_URL =
        "/Client/Pages/Outer/04. PaymentSuccessed.html";

    const MEMBERSHIP_URL =
        "/Client/Pages/Outer/02. Membership.html";

    const SIGNIN_URL =
        "/Client/Pages/Outer/01. Sign_in.html";


    // =================================================
    // 2. PLAN CONFIGURATION
    // =================================================

    const PLANS = {
        basic: {
            name: "Basic",
            description: "720p HD quality and essential entertainment.",
            monthly: 149,
            yearly: 119
        },

        standard: {
            name: "Standard",
            description: "Full HD entertainment for everyday viewing.",
            monthly: 299,
            yearly: 239
        },

        premium: {
            name: "Premium",
            description: "4K Ultra HD and premium entertainment.",
            monthly: 499,
            yearly: 399
        },

        family: {
            name: "Family",
            description: "Entertainment with profiles for everyone.",
            monthly: 699,
            yearly: 559
        }
    };


    // =================================================
    // 3. GET HTML ELEMENTS
    // =================================================

    const getElement = (id) => {
        return document.getElementById(id);
    };

    const upiIdInput = getElement("upiId");

    const cardNameInput = getElement("cardName");

    const cardNumberInput = getElement("cardNumber");

    const expiryInput = getElement("expiry");

    const cvvInput =
        getElement("cvv") ||
        getElement("CVV") ||
        getElement("cardCVV");

    const payButton = getElement("payButton");

    const errorMessage = getElement("errorMessage");


    // Order summary elements

    const planNameElement = getElement("planName");

    const planDescriptionElement =
        getElement("planDescription");

    const billingCycleElement =
        getElement("billingCycle");

    const planPriceElement =
        getElement("planPrice");

    const discountAmountElement =
        getElement("discountAmount");

    const billingExplanationElement =
        getElement("billingExplanation");

    const totalPriceElement =
        getElement("totalPrice");


    // =================================================
    // 4. VALIDATE REQUIRED ELEMENTS
    // =================================================

    if (!payButton) {
        console.error(
            "Checkout initialization failed: payButton not found."
        );

        return;
    }

    if (!errorMessage) {
        console.error(
            "Checkout initialization failed: errorMessage not found."
        );

        return;
    }


    // =================================================
    // 5. READ URL PARAMETERS
    // =================================================

    const urlParams = new URLSearchParams(
        window.location.search
    );

    const selectedPlan = String(
        urlParams.get("plan") || ""
    ).trim().toLowerCase();

    const selectedBilling = String(
        urlParams.get("billing") || "monthly"
    ).trim().toLowerCase();


    // Validate URL plan and billing

    if (!Object.prototype.hasOwnProperty.call(PLANS, selectedPlan)) {

        showError(
            "Invalid membership plan. Please select a plan again."
        );

        payButton.disabled = true;

        return;
    }

    if (!["monthly", "yearly"].includes(selectedBilling)) {

        showError(
            "Invalid billing cycle. Please select a plan again."
        );

        payButton.disabled = true;

        return;
    }


    const currentPlan = PLANS[selectedPlan];

    const isYearly = selectedBilling === "yearly";


    // =================================================
    // 6. CALCULATE MEMBERSHIP PRICE
    // =================================================

    const monthlyPrice = currentPlan.monthly;

    const selectedPrice = isYearly
        ? currentPlan.yearly
        : currentPlan.monthly;

    const totalAmount = isYearly
        ? selectedPrice * 12
        : selectedPrice;

    const regularAnnualAmount =
        monthlyPrice * 12;

    const yearlyDiscount = isYearly
        ? regularAnnualAmount - totalAmount
        : 0;


    // =================================================
    // 7. UPDATE ORDER SUMMARY
    // =================================================

    function setText(element, value) {

        if (element) {
            element.textContent = value;
        }

    }


    function updateOrderSummary() {

        setText(
            planNameElement,
            currentPlan.name
        );

        setText(
            planDescriptionElement,
            currentPlan.description
        );

        setText(
            billingCycleElement,
            isYearly ? "Yearly" : "Monthly"
        );

        setText(
            planPriceElement,
            `₹${totalAmount.toLocaleString("en-IN")}`
        );

        setText(
            discountAmountElement,
            `₹${yearlyDiscount.toLocaleString("en-IN")}`
        );

        setText(
            billingExplanationElement,
            isYearly
                ? "Billed annually for 12 months."
                : "Billed monthly."
        );

        setText(
            totalPriceElement,
            `₹${totalAmount.toLocaleString("en-IN")}`
        );

    }

    updateOrderSummary();


    // =================================================
    // 8. ERROR MESSAGE HANDLER
    // =================================================

    function showError(message) {

        errorMessage.textContent = message;

        errorMessage.classList.remove("success");

        errorMessage.classList.add("error");

    }


    function clearError() {

        errorMessage.textContent = "";

        errorMessage.classList.remove(
            "error",
            "success"
        );

    }


    function showSuccess(message) {

        errorMessage.textContent = message;

        errorMessage.classList.remove("error");

        errorMessage.classList.add("success");

    }


    // =================================================
    // 9. PAYMENT METHOD DETECTION
    // =================================================

    function getSelectedPaymentMethod() {

        const selectedRadio = document.querySelector(
            'input[type="radio"]:checked'
        );

        if (!selectedRadio) {
            return "upi";
        }

        const radioInformation = [
            selectedRadio.value,
            selectedRadio.id,
            selectedRadio.name,
            selectedRadio.dataset.method
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        if (radioInformation.includes("card")) {
            return "card";
        }

        if (radioRadioIsUPI(radioInformation)) {
            return "upi";
        }

        // UPI is the default method.
        return "upi";
    }


    function radioRadioIsUPI(value) {
        return value.includes("upi");
    }


    // =================================================
    // 10. UPI VALIDATION
    // =================================================

    function validateUPI() {

        if (!upiIdInput) {

            return {
                valid: false,
                message: "UPI field not found. Check your checkout HTML."
            };

        }

        const upiId = upiIdInput.value.trim();

        if (!upiId) {

            return {
                valid: false,
                message: "Please enter your UPI ID."
            };

        }

        const upiPattern =
            /^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9.-]{1,63}$/;

        if (!upiPattern.test(upiId)) {

            return {
                valid: false,
                message: "Please enter a valid UPI ID, for example username@upi."
            };

        }

        return {
            valid: true
        };

    }


    // =================================================
    // 11. CARD NUMBER FORMATTING
    // =================================================

    if (cardNumberInput) {

        cardNumberInput.addEventListener(
            "input",
            () => {

                let digits = cardNumberInput.value
                    .replace(/\D/g, "")
                    .slice(0, 19);

                cardNumberInput.value =
                    digits.match(/.{1,4}/g)?.join(" ") || "";

            }
        );

    }


    // =================================================
    // 12. EXPIRY DATE FORMATTING
    // =================================================

    if (expiryInput) {

        expiryInput.addEventListener(
            "input",
            () => {

                let value = expiryInput.value
                    .replace(/\D/g, "")
                    .slice(0, 4);

                if (value.length >= 3) {

                    value =
                        value.slice(0, 2) +
                        "/" +
                        value.slice(2);

                }

                expiryInput.value = value;

            }
        );

    }


    // =================================================
    // 13. CVV FORMATTING
    // =================================================

    if (cvvInput) {

        cvvInput.addEventListener(
            "input",
            () => {

                cvvInput.value = cvvInput.value
                    .replace(/\D/g, "")
                    .slice(0, 4);

            }
        );

    }


    // =================================================
    // 14. CARD NUMBER LUHN VALIDATION
    // =================================================

    function validateCardNumber(number) {

        const digits = number.replace(/\D/g, "");

        if (digits.length < 13 || digits.length > 19) {
            return false;
        }

        let sum = 0;

        let shouldDouble = false;

        for (
            let i = digits.length - 1;
            i >= 0;
            i--
        ) {

            let digit = Number(digits[i]);

            if (shouldDouble) {

                digit *= 2;

                if (digit > 9) {
                    digit -= 9;
                }

            }

            sum += digit;

            shouldDouble = !shouldDouble;

        }

        return sum % 10 === 0;

    }


    // =================================================
    // 15. CARD EXPIRY VALIDATION
    // =================================================

    function validateExpiry(value) {

        const match = value.match(
            /^(0[1-9]|1[0-2])\/(\d{2})$/
        );

        if (!match) {
            return false;
        }

        const month = Number(match[1]);

        const year = 2000 + Number(match[2]);

        const now = new Date();

        const currentMonth = now.getMonth() + 1;

        const currentYear = now.getFullYear();

        if (
            year < currentYear ||
            (year === currentYear && month < currentMonth)
        ) {
            return false;
        }

        return true;

    }


    // =================================================
    // 16. CARD FORM VALIDATION
    // =================================================

    function validateCard() {

        if (
            !cardNameInput ||
            !cardNumberInput ||
            !expiryInput ||
            !cvvInput
        ) {

            return {
                valid: false,
                message: "Some card fields are missing. Check checkout HTML."
            };

        }

        const cardName = cardNameInput.value.trim();

        const cardNumber = cardNumberInput.value.trim();

        const expiry = expiryInput.value.trim();

        const cvv = cvvInput.value.trim();


        if (cardName.length < 2) {

            return {
                valid: false,
                message: "Please enter the cardholder name."
            };

        }


        if (!validateCardNumber(cardNumber)) {

            return {
                valid: false,
                message: "Please enter a valid demo card number."
            };

        }


        if (!validateExpiry(expiry)) {

            return {
                valid: false,
                message: "Please enter a valid, non-expired MM/YY date."
            };

        }


        if (!/^\d{3,4}$/.test(cvv)) {

            return {
                valid: false,
                message: "Please enter a valid 3 or 4 digit CVV."
            };

        }


        return {
            valid: true
        };

    }


    // =================================================
    // 17. BUTTON LOADING
    // =================================================

    const originalButtonHTML = payButton.innerHTML;

    function setButtonLoading(isLoading) {

        payButton.disabled = isLoading;

        if (isLoading) {

            payButton.textContent = "Processing...";

            payButton.classList.add("is-loading");

        } else {

            payButton.innerHTML = originalButtonHTML;

            payButton.classList.remove("is-loading");

        }

    }


    // =================================================
    // 18. READ API RESPONSE SAFELY
    // =================================================

    async function readAPIResponse(response) {

        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.success) {

            const message =
                result.message ||
                `Request failed with status ${response.status}.`;

            const error = new Error(message);

            error.status = response.status;

            throw error;

        }

        return result;

    }


    // =================================================
    // 19. VERIFY LOGIN SESSION
    // =================================================

    async function verifyLoginSession() {

        const response = await fetch(
            `${API_BASE_URL}/auth/me`,
            {
                method: "GET",

                credentials: "include",

                cache: "no-store"
            }
        );

        const result = await readAPIResponse(response);

        const user =
            result.data ||
            result.user ||
            null;

        if (!user) {

            throw new Error(
                "Please sign in first before buying a membership."
            );

        }

        return user;

    }


    // =================================================
    // 20. ACTIVATE DEMO SUBSCRIPTION
    // =================================================

    async function activateDemoSubscription(paymentMethod) {

        // Confirm that the user is logged in.
        await verifyLoginSession();

        const response = await fetch(
            `${API_BASE_URL}/subscription/demo-activate`,
            {
                method: "POST",

                credentials: "include",

                headers: {
                    "Content-Type": "application/json"
                },

                // Never send UPI ID, card number or CVV.
                body: JSON.stringify({
                    plan: selectedPlan,
                    billingCycle: selectedBilling,
                    paymentMethod: paymentMethod
                })
            }
        );

        const result = await readAPIResponse(response);

        if (
            !result.subscription ||
            result.subscription.status !== "active"
        ) {

            throw new Error(
                "Subscription activation could not be verified."
            );

        }

        return result;

    }


    // =================================================
    // 21. VERIFY ACTIVATED SUBSCRIPTION
    // =================================================

    async function verifyActivatedSubscription() {

        const user = await verifyLoginSession();

        if (user.subscriptionStatus !== "active") {

            throw new Error(
                "Membership is not active. Please try again."
            );

        }

        if (user.subscriptionPlan !== selectedPlan) {

            throw new Error(
                "Selected plan does not match your active membership."
            );

        }

        if (
            user.subscriptionBillingCycle !== selectedBilling
        ) {

            throw new Error(
                "Billing cycle does not match your selected membership."
            );

        }

        return user;

    }


    // =================================================
    // 22. REDIRECT TO PAYMENT SUCCESS
    // =================================================

    function redirectToPaymentSuccess(paymentMethod) {

        const successURL = new URL(
            PAYMENT_SUCCESS_URL,
            window.location.origin
        );

        successURL.searchParams.set(
            "plan",
            selectedPlan
        );

        successURL.searchParams.set(
            "billing",
            selectedBilling
        );

        successURL.searchParams.set(
            "amount",
            String(totalAmount)
        );

        successURL.searchParams.set(
            "method",
            paymentMethod
        );

        successURL.searchParams.set(
            "demo",
            "true"
        );

        window.location.assign(successURL.href);

    }


    // =================================================
    // 23. MAIN CHECKOUT PROCESS
    // =================================================

    async function handlePayment(event) {

        if (event) {
            event.preventDefault();
        }

        clearError();


        // Detect selected payment method.
        const paymentMethod =
            getSelectedPaymentMethod();


        // Validate UPI or card.
        const validation = paymentMethod === "card"
            ? validateCard()
            : validateUPI();


        if (!validation.valid) {

            showError(validation.message);

            return;

        }


        // Show demo-only notice in the interface.
        const demoNotice =
            "Demo checkout only. No real payment will be processed.";


        console.info(demoNotice);

        setButtonLoading(true);


        try {

            // 1. Confirm current login.
            await verifyLoginSession();


            // 2. Activate membership on backend.
            await activateDemoSubscription(
                paymentMethod
            );


            // 3. Read latest membership data from backend.
            await verifyActivatedSubscription();


            // 4. Show confirmation before redirect.
            showSuccess(
                "Demo membership activated successfully. Redirecting..."
            );


            // 5. Redirect.
            redirectToPaymentSuccess(
                paymentMethod
            );

        }

        catch (error) {

            console.error(
                "Checkout error:",
                error.message
            );

            if (error.status === 401) {

                showError(
                    "Your login session has expired. Please sign in and try again."
                );

            }

            else if (error.status === 404) {

                showError(
                    "Subscription API route not found. Please check the backend route."
                );

            }

            else {

                showError(
                    error.message ||
                    "Checkout failed. Please try again."
                );

            }

        }

        finally {

            setButtonLoading(false);

        }

    }


    // =================================================
    // 24. PAYMENT BUTTON EVENT
    // =================================================

    payButton.addEventListener(
        "click",
        handlePayment
    );


    // =================================================
    // 25. CLEAR ERRORS WHILE TYPING
    // =================================================

    [
        upiIdInput,
        cardNameInput,
        cardNumberInput,
        expiryInput,
        cvvInput
    ]
        .filter(Boolean)
        .forEach(input => {

            input.addEventListener(
                "input",
                clearError
            );

        });


    // =================================================
    // 26. PAYMENT METHOD CHANGE
    // =================================================

    document
        .querySelectorAll('input[type="radio"]')
        .forEach(radio => {

            radio.addEventListener(
                "change",
                clearError
            );

        });


    // =================================================
    // 27. INITIALIZE CHECKOUT PAGE
    // =================================================

    console.info(
        "Checkout page initialized successfully."
    );

    console.info(
        "Selected plan:",
        selectedPlan
    );

    console.info(
        "Billing cycle:",
        selectedBilling
    );

    console.info(
        "Total amount:",
        totalAmount
    );

});
