/* =========================================
   NETFLIX-STYLE HOME PAGE JAVASCRIPT

   FEATURES:

   1. Live movie search
   2. Search form/button support
   3. No-results message
   4. Automatic hero slider
   5. Pause slider on hover/focus
   6. Reduced-motion support
   7. Pause while browser tab is hidden
   8. Header/footer language selector sync

========================================= */


(() => {

    "use strict";


    /* =====================================
       INITIALIZE PAGE
    ===================================== */

    function initializePage() {

        initMovieSearch();

        initHeroSlider();

        initLanguageSelectors();

    }


    // Supports normal deferred script loading
    // and dynamic script loading.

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



    /* =====================================
       1. MOVIE SEARCH
    ===================================== */

    function initMovieSearch() {

        const form = document.getElementById(
            "movie-search-form"
        );


        const input = document.getElementById(
            "movie-search"
        );


        const status = document.getElementById(
            "search-status"
        );


        const sections = document.querySelectorAll(
            ".trendingNow, .myList"
        );


        const cards = Array.from(
            document.querySelectorAll(".movie-card")
        );


        // Check required elements.

        if (
            !form ||
            !input ||
            !status ||
            cards.length === 0
        ) {

            return;

        }



        /* =================================
           NORMALIZE SEARCH TEXT
        ================================= */

        const normalize = (value) => {

            return String(value)

                .toLocaleLowerCase()

                .trim()

                .replace(/\s+/g, " ");

        };



        /* =================================
           RUN SEARCH
        ================================= */

        function runSearch() {

            const query = normalize(input.value);

            let visibleCount = 0;


            cards.forEach((card) => {

                const image = card.querySelector("img");


                const title =
                    image?.getAttribute("alt") || "";


                const extraText =
                    card.getAttribute("data-search") || "";


                const searchableText = normalize(

                    `${title} ${extraText} ${card.textContent || ""}`

                );


                // Check matching title.

                const matches =
                    query === "" ||
                    searchableText.includes(query);


                // Hide unmatched card.

                card.hidden = !matches;


                if (matches) {

                    visibleCount++;

                }

            });



            /* =================================
               HIDE EMPTY SECTIONS
            ================================= */

            sections.forEach((section) => {

                const sectionCards = Array.from(

                    section.querySelectorAll(".movie-card")

                );


                const hasVisibleCard = sectionCards.some(

                    (card) => !card.hidden

                );


                section.hidden =
                    query !== "" && !hasVisibleCard;

            });



            /* =================================
               DISPLAY SEARCH RESULTS
            ================================= */

            if (query === "") {

                status.textContent = "";

            }

            else if (visibleCount === 0) {

                status.textContent =

                    `No titles found for "${input.value.trim()}". Try another search.`;

            }

            else {

                status.textContent =

                    `${visibleCount} title${visibleCount === 1 ? "" : "s"} found.`;

            }

        }



        /* =================================
           SEARCH BUTTON + ENTER KEY
        ================================= */

        form.addEventListener("submit", (event) => {

            event.preventDefault();

            runSearch();

        });



        /* =================================
           LIVE SEARCH
        ================================= */

        input.addEventListener("input", () => {

            runSearch();

        });



        /* =================================
           CLEAR SEARCH ON NAVIGATION
        ================================= */

        document.querySelectorAll(

            ".navigation-list a"

        ).forEach((link) => {

            link.addEventListener("click", () => {

                if (input.value !== "") {

                    input.value = "";

                    runSearch();

                }

            });

        });

    }



    /* =====================================
       2. AUTOMATIC HERO SLIDER
    ===================================== */

    function initHeroSlider() {

        const slider = document.querySelector(
            ".wowSlider"
        );


        const images = Array.from(

            document.querySelectorAll(".slider-image")

        );


        if (!slider || images.length === 0) {

            return;

        }



        /* =================================
           SLIDER SETTINGS
        ================================= */

        const intervalMs = 5000;


        const motionPreference = window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        );


        let currentIndex = images.findIndex((image) => {

            return image.classList.contains("active");

        });


        let timerId = null;

        let isHovered = false;

        let hasFocus = false;



        if (currentIndex < 0) {

            currentIndex = 0;

        }



        /* =================================
           DISPLAY SLIDE
        ================================= */

        function renderSlide(index) {

            images.forEach((image, imageIndex) => {

                const isActive = imageIndex === index;


                image.classList.toggle(
                    "active",
                    isActive
                );


                image.setAttribute(
                    "aria-hidden",
                    String(!isActive)
                );

            });


            currentIndex = index;

        }



        /* =================================
           SHOW NEXT SLIDE
        ================================= */

        function showNextSlide() {

            const nextIndex =

                (currentIndex + 1) % images.length;


            renderSlide(nextIndex);

        }



        /* =================================
           STOP SLIDER
        ================================= */

        function stopSlider() {

            if (timerId !== null) {

                window.clearInterval(timerId);

                timerId = null;

            }

        }



        /* =================================
           START SLIDER
        ================================= */

        function startSlider() {

            if (

                timerId !== null ||

                images.length < 2 ||

                motionPreference.matches ||

                document.hidden ||

                isHovered ||

                hasFocus

            ) {

                return;

            }


            timerId = window.setInterval(

                showNextSlide,

                intervalMs

            );

        }



        /* =================================
           INITIALIZE FIRST SLIDE
        ================================= */

        renderSlide(currentIndex);



        // No automatic timer for one image.

        if (images.length < 2) {

            return;

        }



        /* =================================
           PAUSE ON HOVER
        ================================= */

        slider.addEventListener("mouseenter", () => {

            isHovered = true;

            stopSlider();

        });



        /* =================================
           RESUME AFTER HOVER
        ================================= */

        slider.addEventListener("mouseleave", () => {

            isHovered = false;

            startSlider();

        });



        /* =================================
           PAUSE ON KEYBOARD FOCUS
        ================================= */

        slider.addEventListener("focusin", () => {

            hasFocus = true;

            stopSlider();

        });



        /* =================================
           RESUME AFTER FOCUS LEAVES
        ================================= */

        slider.addEventListener("focusout", () => {

            window.setTimeout(() => {

                hasFocus = slider.contains(
                    document.activeElement
                );


                if (!hasFocus) {

                    startSlider();

                }

            }, 0);

        });



        /* =================================
           BROWSER TAB VISIBILITY
        ================================= */

        document.addEventListener(
            "visibilitychange",
            () => {

                if (document.hidden) {

                    stopSlider();

                }

                else {

                    startSlider();

                }

            }
        );



        /* =================================
           REDUCED MOTION SUPPORT
        ================================= */

        const handleMotionChange = () => {

            if (motionPreference.matches) {

                stopSlider();

            }

            else {

                startSlider();

            }

        };



        if (
            typeof motionPreference.addEventListener ===
            "function"
        ) {

            motionPreference.addEventListener(

                "change",

                handleMotionChange

            );

        }

        else if (
            typeof motionPreference.addListener ===
            "function"
        ) {

            // Compatibility with older Safari.

            motionPreference.addListener(

                handleMotionChange

            );

        }



        /* =================================
           CLEANUP WHEN PAGE UNLOADS
        ================================= */

        window.addEventListener(

            "pagehide",

            stopSlider,

            {
                once: true
            }

        );



        /* =================================
           START AUTOMATIC SLIDER
        ================================= */

        startSlider();

    }



    /* =====================================
       3. LANGUAGE SELECTOR SYNCHRONIZATION

       IMPORTANT:

       This synchronizes the header and footer
       dropdown selections.

       It does not translate website content.
       Actual translation requires separate
       English and Hindi text for the page.
    ===================================== */

    function initLanguageSelectors() {

        const headerSelect = document.getElementById(
            "header-language"
        );


        const footerSelect = document.getElementById(
            "footer-language-select"
        );


        if (!headerSelect || !footerSelect) {

            return;

        }



        /* =================================
           HEADER LANGUAGE CHANGE
        ================================= */

        headerSelect.addEventListener("change", () => {

            footerSelect.value = headerSelect.value;

        });



        /* =================================
           FOOTER LANGUAGE CHANGE
        ================================= */

        footerSelect.addEventListener("change", () => {

            headerSelect.value = footerSelect.value;

        });

    }


})();