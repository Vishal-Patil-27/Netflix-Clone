
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. CONFIGURATION
    // ==========================================

    const API_BASE_URL =
        `${window.location.protocol}//${window.location.hostname}:5001/api`;

    const MEMBERSHIP_URL =
        "/Client/Pages/Outer/02.%20Membership.html";

    const PROFILE_URL =
        "/Client/Pages/Inside/02.%20ProfileSection.html";

    // ==========================================
    // 2. EXISTING HTML ELEMENTS
    // ==========================================

    const signinView = document.getElementById("signinView");
    const otpView = document.getElementById("otpView");

    const signinForm = document.getElementById("signinForm");
    const emailOrPhone = document.getElementById("emailOrPhone");

    const statusMessage = document.getElementById("statusMessage");
    const continueBtn = document.getElementById("continueBtn");

    if (
        !signinView ||
        !signinForm ||
        !emailOrPhone ||
        !statusMessage ||
        !continueBtn
    ) {
        console.error("Sign-in page HTML elements are missing.");
        return;
    }

    // Disable old OTP-only flow. Authentication is now handled by backend.
    if (otpView) {
        otpView.hidden = true;
    }

    signinView.hidden = false;

    // ==========================================
    // 3. PAGE STATE
    // ==========================================

    let currentMode = "login";

    // ==========================================
    // 4. MESSAGE HANDLER
    // ==========================================

    function showMessage(message, type = "info") {
        statusMessage.textContent = message;
        statusMessage.className = "form-message";

        if (message) {
            statusMessage.classList.add(type);
        }
    }

    // ==========================================
    // 5. FIND OR CREATE PASSWORD INPUT
    // ==========================================

    function findExistingInput(selectors) {
        for (const selector of selectors) {
            const element = document.querySelector(selector);

            if (element) return element;
        }

        return null;
    }

    function createInputGroup({
        id,
        labelText,
        type = "password",
        placeholder,
        autocomplete
    }) {
        const group = document.createElement("div");
        group.className = "input-group";

        const label = document.createElement("label");
        label.htmlFor = id;
        label.textContent = labelText;

        const input = document.createElement("input");
        input.id = id;
        input.name = id;
        input.type = type;
        input.placeholder = placeholder;
        input.autocomplete = autocomplete;
        input.required = true;

        group.append(label, input);

        return { group, input };
    }

    let passwordInput = findExistingInput([
        "#password",
        "#userPassword",
        'input[name="password"]'
    ]);

    let passwordGroup = passwordInput?.closest(".input-group");

    if (!passwordInput) {
        const created = createInputGroup({
            id: "password",
            labelText: "Password",
            placeholder: "Enter your password",
            autocomplete: "current-password"
        });

        passwordInput = created.input;
        passwordGroup = created.group;
    }

    let confirmPasswordInput = findExistingInput([
        "#confirmPassword",
        'input[name="confirmPassword"]'
    ]);

    let confirmPasswordGroup =
        confirmPasswordInput?.closest(".input-group");

    if (!confirmPasswordInput) {
        const created = createInputGroup({
            id: "confirmPassword",
            labelText: "Confirm Password",
            placeholder: "Re-enter your password",
            autocomplete: "new-password"
        });

        confirmPasswordInput = created.input;
        confirmPasswordGroup = created.group;
    }

    // ==========================================
    // 6. INSERT PASSWORD FIELDS
    // ==========================================

    const identifierGroup =
        emailOrPhone.closest(".input-group") || emailOrPhone.parentElement;

    if (!passwordGroup.isConnected) {
        identifierGroup.insertAdjacentElement(
            "afterend",
            passwordGroup
        );
    }

    if (!confirmPasswordGroup.isConnected) {
        passwordGroup.insertAdjacentElement(
            "afterend",
            confirmPasswordGroup
        );
    }

    // ==========================================
    // 7. CREATE ACCOUNT SWITCH BUTTON
    // ==========================================

    const modeSwitch = document.createElement("button");

    modeSwitch.type = "button";
    modeSwitch.className = "text-btn";
    modeSwitch.style.marginTop = "12px";
    modeSwitch.style.width = "100%";

    signinForm.insertAdjacentElement(
        "afterend",
        modeSwitch
    );

    // ==========================================
    // 8. UPDATE LOGIN / REGISTER UI
    // ==========================================

    function updateMode() {
        const isRegister = currentMode === "register";

        confirmPasswordGroup.hidden = !isRegister;

        passwordInput.autocomplete = isRegister
            ? "new-password"
            : "current-password";

        continueBtn.disabled = false;

        const buttonText = continueBtn.querySelector(".button-text");

        if (buttonText) {
            buttonText.textContent = isRegister
                ? "Create Account"
                : "Sign In";
        } else {
            continueBtn.textContent = isRegister
                ? "Create Account"
                : "Sign In";
        }

        modeSwitch.textContent = isRegister
            ? "Already have an account? Sign In"
            : "New here? Create an account";

        const heading = signinView.querySelector("h1");

        if (heading) {
            heading.textContent = isRegister
                ? "Create Account"
                : "Sign In";
        }

        showMessage("");
    }

    modeSwitch.addEventListener("click", () => {
        currentMode = currentMode === "login"
            ? "register"
            : "login";

        updateMode();
    });

    // ==========================================
    // 9. IDENTIFIER VALIDATION
    // ==========================================

    function validateIdentifier(value) {
        const cleaned = value.trim();

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        const phonePattern =
            /^\+?[0-9\s().-]+$/;

        if (emailPattern.test(cleaned)) {
            return {
                valid: true,
                identifier: cleaned.toLowerCase(),
                identifierType: "email"
            };
        }

        const digits = cleaned.replace(/\D/g, "");

        if (
            phonePattern.test(cleaned) &&
            digits.length >= 7 &&
            digits.length <= 15
        ) {
            return {
                valid: true,
                identifier: cleaned,
                identifierType: "phone"
            };
        }

        return {
            valid: false,
            message: "Enter a valid email address or phone number."
        };
    }

    // ==========================================
    // 10. BUTTON LOADING
    // ==========================================

    function setLoading(isLoading) {
        continueBtn.disabled = isLoading;
        continueBtn.classList.toggle("is-loading", isLoading);

        const buttonText = continueBtn.querySelector(".button-text");

        if (buttonText) {
            buttonText.textContent = isLoading
                ? "Please wait..."
                : currentMode === "register"
                    ? "Create Account"
                    : "Sign In";
        } else {
            continueBtn.textContent = isLoading
                ? "Please wait..."
                : currentMode === "register"
                    ? "Create Account"
                    : "Sign In";
        }
    }

    // ==========================================
    // 11. API RESPONSE HANDLER
    // ==========================================

    async function readResponse(response) {
        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Request failed. Please try again."
            );
        }

        return result;
    }

    // ==========================================
    // 12. CHECK SESSION AFTER REGISTRATION
    // ==========================================

    async function verifySession() {
        const response = await fetch(
            `${API_BASE_URL}/auth/me`,
            {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            }
        );

        const result = await readResponse(response);

        return result.data;
    }

    // ==========================================
    // 13. FORM SUBMISSION
    // ==========================================

    signinForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        showMessage("");

        const identifierResult =
            validateIdentifier(emailOrPhone.value);

        if (!identifierResult.valid) {
            showMessage(identifierResult.message, "error");
            emailOrPhone.focus();
            return;
        }

        const password = passwordInput.value;

        if (!password) {
            showMessage("Please enter your password.", "error");
            passwordInput.focus();
            return;
        }

        if (
            password.length < 8 ||
            new TextEncoder().encode(password).length > 72
        ) {
            showMessage(
                "Password must be at least 8 characters.",
                "error"
            );
            passwordInput.focus();
            return;
        }

        const isRegister = currentMode === "register";

        if (isRegister) {
            if (password !== confirmPasswordInput.value) {
                showMessage("Passwords do not match.", "error");
                confirmPasswordInput.focus();
                return;
            }
        }

        setLoading(true);

        try {
            const endpoint = isRegister
                ? "/auth/register"
                : "/auth/login";

            const response = await fetch(
                `${API_BASE_URL}${endpoint}`,
                {
                    method: "POST",

                    // CRITICAL: browser must accept the login cookie.
                    credentials: "include",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        identifier: identifierResult.identifier,
                        identifierType: identifierResult.identifierType,
                        password
                    })
                }
            );

            const result = await readResponse(response);

            let user = result.data;

            // Registration must create an active browser session.
            if (isRegister) {
                user = await verifySession();

                showMessage(
                    "Account created successfully. Redirecting to membership...",
                    "success"
                );

                window.location.assign(MEMBERSHIP_URL);
                return;
            }

            // Existing account routing
            if (user.subscriptionStatus === "active") {
                window.location.assign(PROFILE_URL);
                return;
            }

            window.location.assign(MEMBERSHIP_URL);

        } catch (error) {
            console.error("Authentication error:", error);

            showMessage(
                error.message || "Something went wrong.",
                "error"
            );

        } finally {
            setLoading(false);
        }
    });

    // ==========================================
    // 14. CLEAR OLD ERRORS
    // ==========================================

    [
        emailOrPhone,
        passwordInput,
        confirmPasswordInput
    ].forEach(input => {
        input.addEventListener("input", () => {
            showMessage("");
        });
    });

    // ==========================================
    // 15. INITIALIZE
    // ==========================================

    updateMode();

    console.info(
        "Netflix authentication frontend initialized."
    );
});
