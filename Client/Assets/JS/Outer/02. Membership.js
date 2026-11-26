
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. SELECT HTML ELEMENTS
    // =====================================

    const billingToggle =
        document.getElementById("billingToggle");

    const monthlyLabel =
        document.getElementById("monthlyLabel");

    const yearlyLabel =
        document.getElementById("yearlyLabel");

    const amounts =
        document.querySelectorAll(".amount");

    const billingNotes =
        document.querySelectorAll(".billing-note");

    const planButtons =
        document.querySelectorAll(".plan-btn");

    const faqItems =
        document.querySelectorAll(".faq-item");


    // =====================================
    // 2. CONFIGURATION
    // =====================================

    const ACCOUNT_URL =
        "/Client/Pages/Outer/03. AccountMebmbership.html";

    let isYearly = false;


    // =====================================
    // 3. UPDATE PRICES
    // =====================================

    function updatePrices() {

        amounts.forEach((amount) => {

            const monthlyPrice =
                amount.dataset.monthly;

            const yearlyPrice =
                amount.dataset.yearly;

            amount.textContent = isYearly
                ? yearlyPrice
                : monthlyPrice;

        });

    }


    // =====================================
    // 4. UPDATE BILLING NOTES
    // =====================================

    function updateBillingNotes() {

        billingNotes.forEach((note) => {

            note.textContent = isYearly
                ? "Billed annually"
                : "Billed monthly";

        });

    }


    // =====================================
    // 5. UPDATE BILLING LABELS
    // =====================================

    function updateBillingLabels() {

        if (monthlyLabel) {

            monthlyLabel.classList.toggle(
                "active",
                !isYearly
            );

        }

        if (yearlyLabel) {

            yearlyLabel.classList.toggle(
                "active",
                isYearly
            );

        }

    }


    // =====================================
    // 6. UPDATE TOGGLE BUTTON
    // =====================================

    function updateToggle() {

        if (!billingToggle) return;

        billingToggle.classList.toggle(
            "yearly",
            isYearly
        );

        billingToggle.setAttribute(
            "aria-pressed",
            String(isYearly)
        );

        billingToggle.setAttribute(
            "aria-label",
            isYearly
                ? "Switch to monthly billing"
                : "Switch to yearly billing"
        );

    }


    // =====================================
    // 7. UPDATE CHECKOUT LINKS
    // =====================================

    function updateCheckoutLinks() {

        planButtons.forEach((button) => {

            const selectedPlan =
                button.dataset.plan;

            if (!selectedPlan) return;

            const billingType = isYearly
                ? "yearly"
                : "monthly";

            const checkoutURL = new URL(
                ACCOUNT_URL,
                window.location.origin
            );

            checkoutURL.searchParams.set(
                "plan",
                selectedPlan
            );

            checkoutURL.searchParams.set(
                "billing",
                billingType
            );

            button.href = checkoutURL.href;

        });

    }


    // =====================================
    // 8. UPDATE COMPLETE BILLING UI
    // =====================================

    function updateBillingUI() {

        updatePrices();

        updateBillingNotes();

        updateBillingLabels();

        updateToggle();

        updateCheckoutLinks();

    }


    // =====================================
    // 9. BILLING TOGGLE EVENT
    // =====================================

    if (billingToggle) {

        billingToggle.addEventListener(
            "click",
            () => {

                isYearly = !isYearly;

                updateBillingUI();

            }
        );

    }


    // =====================================
    // 10. PLAN SELECTION EVENT
    // =====================================

    planButtons.forEach((button) => {

        button.addEventListener(
            "click",
            () => {

                const selectedPlan =
                    button.dataset.plan;

                const billingType = isYearly
                    ? "yearly"
                    : "monthly";

                console.log(
                    "Selected Plan:",
                    selectedPlan
                );

                console.log(
                    "Billing Type:",
                    billingType
                );

            }
        );

    });


    // =====================================
    // 11. FAQ ACCORDION
    // =====================================

    faqItems.forEach((item) => {

        item.addEventListener(
            "toggle",
            () => {

                if (item.open) {

                    faqItems.forEach((otherItem) => {

                        if (otherItem !== item) {

                            otherItem.open = false;

                        }

                    });

                }

            }
        );

    });


    // =====================================
    // 12. INITIAL PAGE SETUP
    // =====================================

    updateBillingUI();


    // =====================================
    // 13. SUCCESS MESSAGE
    // =====================================

    console.log(
        "Netflix Membership Page Loaded Successfully!"
    );

});
