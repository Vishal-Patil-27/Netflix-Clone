
/* =========================================
   NETFLIX-STYLE HOME PAGE JAVASCRIPT

   FEATURES:

   1. Single-open FAQ accordion
   2. Mouse-drag trending poster slider
   3. Shift + mouse-wheel horizontal scrolling
   4. Keyboard scrolling for poster rail
   5. Email form validation and feedback
   6. Header/footer language selector sync

   IMPORTANT:
   Email validation is front-end only.
   A backend/API is required to create a membership.
========================================= */

(() => {

    "use strict";


    /* =========================================
       INITIALIZE PAGE
    ========================================= */

    function initializePage() {

        initFaqAccordion();

        initPosterSlider();

        initEmailForms();

        initLanguageSelectors();

        console.info(
            "Netflix homepage frontend initialized successfully."
        );

    }


    // Supports normal deferred script loading
    // and scripts loaded after DOMContentLoaded.

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializePage,
            {
                once: true
            }
        );

    }

    else {

        initializePage();

    }



    /* =========================================
       1. FAQ ACCORDION

       Only one FAQ item can remain open.
    ========================================= */

    function initFaqAccordion() {

        const faqItems = Array.from(

            document.querySelectorAll(".faq-item")

        );


        if (faqItems.length === 0) return;


        faqItems.forEach((item) => {

            item.addEventListener("toggle", () => {

                if (!item.open) return;


                faqItems.forEach((otherItem) => {

                    if (
                        otherItem !== item &&
                        otherItem.open
                    ) {

                        otherItem.open = false;

                    }

                });

            });

        });

    }



    /* =========================================
       2. TRENDING POSTER SLIDER

       Mouse dragging is enabled for desktop.
       Touch devices retain native scrolling.
    ========================================= */

    function initPosterSlider() {

        const posterList = document.querySelector(
            ".poster-list"
        );


        if (!posterList) return;


        let isDragging = false;

        let activePointerId = null;

        let startX = 0;

        let scrollStart = 0;



        /* =====================================
           MOUSE DRAG START
        ===================================== */

        posterList.addEventListener(
            "pointerdown",
            (event) => {

                // Mouse drag only.
                // Touch and pen retain native scrolling.

                if (
                    event.pointerType !== "mouse" ||
                    event.button !== 0
                ) {

                    return;

                }


                isDragging = true;

                activePointerId = event.pointerId;

                startX = event.clientX;

                scrollStart = posterList.scrollLeft;


                posterList.classList.add("is-dragging");


                // Prevent text selection and image dragging.

                event.preventDefault();


                try {

                    posterList.setPointerCapture(
                        event.pointerId
                    );

                }

                catch (error) {

                    // Pointer capture may be unavailable
                    // in older browsers.

                }

            }

        );



        /* =====================================
           MOUSE DRAG MOVEMENT
        ===================================== */

        posterList.addEventListener(
            "pointermove",
            (event) => {

                if (
                    !isDragging ||
                    event.pointerId !== activePointerId
                ) {

                    return;

                }


                const distance = event.clientX - startX;


                posterList.scrollLeft =
                    scrollStart - distance;

            }

        );



        /* =====================================
           STOP DRAGGING
        ===================================== */

        function stopDragging(event) {

            if (

                activePointerId !== null &&

                event &&

                event.pointerId !== undefined &&

                event.pointerId !== activePointerId

            ) {

                return;

            }


            isDragging = false;

            activePointerId = null;

            posterList.classList.remove("is-dragging");

        }



        /* =====================================
           POINTER EVENTS
        ===================================== */

        posterList.addEventListener(
            "pointerup",
            stopDragging
        );


        posterList.addEventListener(
            "pointercancel",
            stopDragging
        );


        posterList.addEventListener(
            "lostpointercapture",
            stopDragging
        );



        /* =====================================
           SHIFT + MOUSE WHEEL SCROLLING
        ===================================== */

        posterList.addEventListener(
            "wheel",
            (event) => {

                if (!event.shiftKey) return;


                event.preventDefault();


                posterList.scrollLeft +=
                    event.deltaY || event.deltaX;

            },
            {
                passive: false
            }
        );



        /* =====================================
           KEYBOARD HORIZONTAL SCROLLING
        ===================================== */

        posterList.addEventListener(
            "keydown",
            (event) => {

                const scrollAmount = Math.max(

                    180,

                    Math.round(
                        posterList.clientWidth * 0.65
                    )

                );


                const prefersReducedMotion =
                    window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches;


                const behavior = prefersReducedMotion
                    ? "auto"
                    : "smooth";


                if (event.key === "ArrowRight") {

                    event.preventDefault();

                    posterList.scrollBy({

                        left: scrollAmount,

                        behavior

                    });

                }

                else if (event.key === "ArrowLeft") {

                    event.preventDefault();

                    posterList.scrollBy({

                        left: -scrollAmount,

                        behavior

                    });

                }

                else if (event.key === "Home") {

                    event.preventDefault();

                    posterList.scrollTo({

                        left: 0,

                        behavior

                    });

                }

                else if (event.key === "End") {

                    event.preventDefault();

                    posterList.scrollTo({

                        left: posterList.scrollWidth,

                        behavior

                    });

                }

            }

        );



        /* =====================================
           STOP DRAG WHEN WINDOW LOSES FOCUS
        ===================================== */

        window.addEventListener("blur", () => {

            stopDragging();

        });

    }



    /* =========================================
       3. EMAIL FORM VALIDATION

       This validates email format only.

       It does not send or store the email.
    ========================================= */

    function initEmailForms() {

        const emailForms = document.querySelectorAll(
            ".email-form"
        );


        emailForms.forEach((form, index) => {


            const emailInput = form.querySelector(
                'input[type="email"]'
            );


            if (!emailInput) return;



            /* =====================================
               CREATE FEEDBACK MESSAGE
            ===================================== */

            const feedback = document.createElement("p");


            feedback.className = "form-feedback";


            feedback.id =
                `email-form-feedback-${index + 1}`;


            feedback.setAttribute(
                "role",
                "status"
            );


            feedback.setAttribute(
                "aria-live",
                "polite"
            );


            form.insertAdjacentElement(
                "afterend",
                feedback
            );


            emailInput.setAttribute(
                "aria-describedby",
                feedback.id
            );



            /* =====================================
               CLEAR FEEDBACK
            ===================================== */

            function clearFeedback() {

                feedback.textContent = "";


                feedback.classList.remove(
                    "error",
                    "success"
                );


                emailInput.removeAttribute(
                    "aria-invalid"
                );

            }



            /* =====================================
               CLEAR WHEN USER TYPES
            ===================================== */

            emailInput.addEventListener(
                "input",
                clearFeedback
            );



            /* =====================================
               EMAIL FORM SUBMISSION
            ===================================== */

            form.addEventListener(
                "submit",
                (event) => {

                    event.preventDefault();


                    clearFeedback();


                    const email = emailInput.value.trim();



                    /* =================================
                       EMPTY EMAIL
                    ================================= */

                    if (email === "") {

                        feedback.textContent =
                            "Please enter your email address.";


                        feedback.classList.add("error");


                        emailInput.setAttribute(
                            "aria-invalid",
                            "true"
                        );


                        emailInput.focus();


                        return;

                    }



                    /* =================================
                       REMOVE EXTRA SPACES
                    ================================= */

                    emailInput.value = email;



                    /* =================================
                       INVALID EMAIL
                    ================================= */

                    if (!emailInput.checkValidity()) {

                        feedback.textContent =
                            "Please enter a valid email address.";


                        feedback.classList.add("error");


                        emailInput.setAttribute(
                            "aria-invalid",
                            "true"
                        );


                        emailInput.focus();


                        return;

                    }



                    /* =================================
                       VALID EMAIL

                       Frontend-only confirmation.
                       Backend integration is still needed.
                    ================================= */

                    feedback.textContent =

                        "Email format is valid. Connect a backend to create or restart a membership.";


                    feedback.classList.add("success");


                    emailInput.removeAttribute(
                        "aria-invalid"
                    );

                }

            );

        });

    }



    /* =========================================
       4. SYNCHRONIZE LANGUAGE SELECTORS

       This synchronizes the two dropdowns only.

       It does not translate page content.
    ========================================= */

    function initLanguageSelectors() {

        const headerLanguage = document.getElementById(
            "header-language"
        );


        const footerLanguage = document.getElementById(
            "footer-language-select"
        );


        if (
            !headerLanguage ||
            !footerLanguage
        ) {

            return;

        }



        /* =====================================
           INITIAL LANGUAGE SYNCHRONIZATION
        ===================================== */

        footerLanguage.value = headerLanguage.value;



        /* =====================================
           HEADER LANGUAGE CHANGE
        ===================================== */

        headerLanguage.addEventListener(
            "change",
            () => {

                footerLanguage.value =
                    headerLanguage.value;

            }

        );



        /* =====================================
           FOOTER LANGUAGE CHANGE
        ===================================== */

        footerLanguage.addEventListener(
            "change",
            () => {

                headerLanguage.value =
                    footerLanguage.value;

            }

        );

    }


})();
