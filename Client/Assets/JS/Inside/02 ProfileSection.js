
/* =====================================================
   NETFLIX PROFILE SECTION JAVASCRIPT

   FEATURES:
   1. Backend authentication check
   2. Active subscription check
   3. Account-specific profile storage
   4. Create up to five profiles
   5. Edit profile names and pictures
   6. Upload and compress profile images
   7. Remove profile pictures
   8. Delete profiles
   9. Manage Profiles mode
   10. Select profile and continue
   11. Backend logout
   12. Modal keyboard support
   13. Form validation
   14. Accessible interactions

   NOTE:
   Profiles are stored in browser localStorage.
   Authentication is verified by the backend.
===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", async () => {

    /* =========================================
       1. CONFIGURATION
    ========================================= */

    const API_BASE_URL =
        `http://${window.location.hostname || "localhost"}:5001/api`;

    let STORAGE_KEY = "netflixCloneProfiles";
    let ACTIVE_PROFILE_KEY = "activeNetflixProfile";

    const MAX_PROFILES = 5;
    const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

    const DEFAULT_AVATAR =
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300";

    const SIGN_IN_URL =
        "../Outer/01.%20Sign_in.html";

    const MEMBERSHIP_URL =
        "../Outer/02.%20Membership.html";

    const PREMIUM_HOME_URL =
        "0.%20HomePreniumPage.html";


    /* =========================================
       2. DOM ELEMENTS
    ========================================= */

    const profilesGrid =
        document.getElementById("profilesGrid");

    const pageTitle =
        document.getElementById("pageTitle");

    const pageSubtitle =
        document.getElementById("pageSubtitle");

    const manageButton =
        document.getElementById("manageButton");

    const doneButton =
        document.getElementById("doneButton");

    const profileModal =
        document.getElementById("profileModal");

    const modalTitle =
        document.getElementById("modalTitle");

    const modalDescription =
        document.getElementById("modalDescription");

    const profileName =
        document.getElementById("profileName");

    const profileImageInput =
        document.getElementById("profileImageInput");

    const previewImage =
        document.getElementById("previewImage");

    const saveProfileButton =
        document.getElementById("saveProfile");

    const cancelModalButton =
        document.getElementById("cancelModal");

    const closeModalButton =
        document.getElementById("closeModal");

    const deleteProfileButton =
        document.getElementById("deleteProfile");

    const removePhotoButton =
        document.getElementById("removePhoto");

    const modalError =
        document.getElementById("modalError");

    const signOutButton =
        document.getElementById("signOutBtn");


    /* =========================================
       3. CHECK REQUIRED HTML ELEMENTS
    ========================================= */

    const requiredElements = [
        profilesGrid,
        pageTitle,
        pageSubtitle,
        manageButton,
        doneButton,
        profileModal,
        modalTitle,
        modalDescription,
        profileName,
        profileImageInput,
        previewImage,
        saveProfileButton,
        cancelModalButton,
        closeModalButton,
        deleteProfileButton,
        removePhotoButton,
        modalError,
        signOutButton
    ];

    if (requiredElements.some(element => !element)) {
        console.error(
            "Profile page initialization failed. Check your HTML element IDs."
        );
        return;
    }


    /* =========================================
       4. AUTHENTICATION & SUBSCRIPTION CHECK
    ========================================= */

    let loggedInUser;

    try {

        const response = await fetch(
            `${API_BASE_URL}/auth/me`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            window.location.replace(SIGN_IN_URL);
            return;
        }

        loggedInUser = result.data;

        if (loggedInUser.subscriptionStatus !== "active") {
            window.location.replace(MEMBERSHIP_URL);
            return;
        }

        // Each account gets its own browser storage.
        STORAGE_KEY =
            `netflixCloneProfiles_${loggedInUser.id}`;

        ACTIVE_PROFILE_KEY =
            `activeNetflixProfile_${loggedInUser.id}`;

    } catch (error) {

        console.error(
            "Authentication check failed:",
            error
        );

        document.body.innerHTML = `
            <div style="
                color:white;
                text-align:center;
                margin-top:100px;
                font-family:Arial,sans-serif;
            ">
                <h2>Unable to verify your account</h2>
                <p>Please check your connection and refresh the page.</p>
            </div>
        `;

        return;
    }


    /* =========================================
       5. APPLICATION STATE
    ========================================= */

    let profiles = [];

    let selectedAvatar = DEFAULT_AVATAR;

    let editingProfileId = null;

    let isManageMode = false;

    let lastFocusedElement = null;

    let isImageProcessing = false;

    let uploadGeneration = 0;


    /* =========================================
       6. PROFILE ID GENERATOR
    ========================================= */

    function createProfileId() {

        if (
            window.crypto &&
            typeof window.crypto.randomUUID === "function"
        ) {
            return `profile-${window.crypto.randomUUID()}`;
        }

        return (
            "profile-" +
            Date.now() +
            "-" +
            Math.random().toString(16).slice(2)
        );
    }


    /* =========================================
       7. CREATE DEFAULT PROFILE
    ========================================= */

    function createDefaultProfile() {

        return {
            id: createProfileId(),
            name: "My Profile",
            avatar: DEFAULT_AVATAR
        };
    }


    /* =========================================
       8. VALIDATE PROFILE DATA
    ========================================= */

    function isValidProfile(profile) {

        return (
            profile &&
            typeof profile.id === "string" &&
            typeof profile.name === "string" &&
            typeof profile.avatar === "string" &&
            profile.name.trim().length > 0
        );
    }


    /* =========================================
       9. LOAD PROFILES
    ========================================= */

    function loadProfiles() {

        try {

            const savedProfiles =
                localStorage.getItem(STORAGE_KEY);

            if (savedProfiles) {

                const parsedProfiles =
                    JSON.parse(savedProfiles);

                if (Array.isArray(parsedProfiles)) {

                    profiles = parsedProfiles
                        .filter(isValidProfile)
                        .slice(0, MAX_PROFILES);
                }
            }

        } catch (error) {

            console.error(
                "Could not load saved profiles:",
                error
            );

            profiles = [];
        }

        // Create default profile if none exists.
        if (profiles.length === 0) {

            profiles = [createDefaultProfile()];

            saveProfiles();
        }
    }


    /* =========================================
       10. SAVE PROFILES
    ========================================= */

    function saveProfiles(nextProfiles = profiles) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(nextProfiles)
            );

            profiles = nextProfiles;

            return true;

        } catch (error) {

            console.error(
                "Profile storage failed:",
                error
            );

            showError(
                "Browser storage is full. Try a smaller image or remove an unused profile."
            );

            return false;
        }
    }


    /* =========================================
       11. SHOW ERROR
    ========================================= */

    function showError(message) {
        modalError.textContent = message;
    }


    /* =========================================
       12. CLEAR ERROR
    ========================================= */

    function clearError() {
        modalError.textContent = "";
    }


    /* =========================================
       13. OPEN PROFILE MODAL
    ========================================= */

    function openModal() {

        lastFocusedElement = document.activeElement;

        profileModal.classList.remove("hidden");

        profileModal.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.style.overflow = "hidden";

        profileName.focus();
    }


    /* =========================================
       14. CLOSE PROFILE MODAL
    ========================================= */

    function closeModal() {

        uploadGeneration++;

        profileModal.classList.add("hidden");

        profileModal.setAttribute(
            "aria-hidden",
            "true"
        );

        document.body.style.overflow = "";

        profileImageInput.value = "";
        profileName.value = "";

        editingProfileId = null;
        selectedAvatar = DEFAULT_AVATAR;

        isImageProcessing = false;

        saveProfileButton.disabled = false;

        clearError();

        if (
            lastFocusedElement &&
            typeof lastFocusedElement.focus === "function"
        ) {
            lastFocusedElement.focus();
        }
    }


    /* =========================================
       15. RENDER PROFILES
    ========================================= */

    function renderProfiles() {

        profilesGrid.replaceChildren();

        profiles.forEach(profile => {

            const card =
                document.createElement("button");

            card.type = "button";
            card.className = "profile-card";

            card.setAttribute(
                "aria-label",
                isManageMode
                    ? `Edit ${profile.name} profile`
                    : `Select ${profile.name} profile`
            );

            // Avatar container
            const avatar =
                document.createElement("div");

            avatar.className = "profile-avatar";

            // Profile image
            const image =
                document.createElement("img");

            image.src = profile.avatar || DEFAULT_AVATAR;

            image.alt =
                `${profile.name} profile picture`;

            image.loading = "lazy";

            image.addEventListener(
                "error",
                () => {
                    image.src = DEFAULT_AVATAR;
                },
                { once: true }
            );

            avatar.appendChild(image);

            // Profile name
            const name =
                document.createElement("p");

            name.className = "profile-name";
            name.textContent = profile.name;

            // Edit icon
            const editIcon =
                document.createElement("span");

            editIcon.className = "edit-icon";

            editIcon.setAttribute(
                "aria-hidden",
                "true"
            );

            editIcon.textContent = "✎";

            avatar.appendChild(editIcon);

            card.append(
                avatar,
                name
            );

            // Profile click
            card.addEventListener("click", () => {

                if (isManageMode) {
                    openEditModal(profile);
                } else {
                    selectProfile(profile);
                }
            });

            profilesGrid.appendChild(card);
        });


        /* ADD PROFILE BUTTON */

        if (profiles.length < MAX_PROFILES) {

            const addCard =
                document.createElement("button");

            addCard.type = "button";
            addCard.className = "add-profile";

            addCard.setAttribute(
                "aria-label",
                "Add a new profile"
            );

            const addAvatar =
                document.createElement("div");

            addAvatar.className = "add-avatar";
            addAvatar.textContent = "+";

            addAvatar.setAttribute(
                "aria-hidden",
                "true"
            );

            const addText =
                document.createElement("p");

            addText.textContent = "Add Profile";

            addCard.append(
                addAvatar,
                addText
            );

            addCard.addEventListener(
                "click",
                openAddModal
            );

            profilesGrid.appendChild(addCard);
        }

        profilesGrid.classList.toggle(
            "manage-mode",
            isManageMode
        );
    }


    /* =========================================
       16. SELECT PROFILE
    ========================================= */

    function selectProfile(profile) {

        try {

            sessionStorage.setItem(
                ACTIVE_PROFILE_KEY,
                profile.name
            );

            sessionStorage.setItem(
                `${ACTIVE_PROFILE_KEY}_id`,
                profile.id
            );

            window.location.href = PREMIUM_HOME_URL;

        } catch (error) {

            console.error(
                "Could not select profile:",
                error
            );

            alert(
                "Your profile could not be selected. Please try again."
            );
        }
    }


    /* =========================================
       17. ADD PROFILE MODAL
    ========================================= */

    function openAddModal() {

        if (profiles.length >= MAX_PROFILES) {

            alert(
                `You can create a maximum of ${MAX_PROFILES} profiles.`
            );

            return;
        }

        editingProfileId = null;

        selectedAvatar = DEFAULT_AVATAR;

        isImageProcessing = false;

        uploadGeneration++;

        modalTitle.textContent = "Create Profile";

        modalDescription.textContent =
            "Add a name and choose your profile picture.";

        profileName.value = "";

        previewImage.src = DEFAULT_AVATAR;

        deleteProfileButton.classList.add("hidden");

        profileImageInput.value = "";

        saveProfileButton.disabled = false;

        clearError();

        openModal();
    }


    /* =========================================
       18. EDIT PROFILE MODAL
    ========================================= */

    function openEditModal(profile) {

        editingProfileId = profile.id;

        selectedAvatar =
            profile.avatar || DEFAULT_AVATAR;

        isImageProcessing = false;

        uploadGeneration++;

        modalTitle.textContent = "Edit Profile";

        modalDescription.textContent =
            "Update your profile name and picture.";

        profileName.value = profile.name;

        previewImage.src = selectedAvatar;

        deleteProfileButton.classList.remove("hidden");

        profileImageInput.value = "";

        saveProfileButton.disabled = false;

        clearError();

        openModal();
    }


    /* =========================================
       19. COMPRESS UPLOADED IMAGE
    ========================================= */

    function compressImage(file) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = event => {

                const image = new Image();

                image.onload = () => {

                    const canvas =
                        document.createElement("canvas");

                    const maxDimension = 400;

                    let width = image.width;
                    let height = image.height;

                    if (!width || !height) {

                        reject(
                            new Error(
                                "The selected image is invalid."
                            )
                        );

                        return;
                    }

                    const scale = Math.min(
                        1,
                        maxDimension / Math.max(width, height)
                    );

                    width = Math.max(
                        1,
                        Math.round(width * scale)
                    );

                    height = Math.max(
                        1,
                        Math.round(height * scale)
                    );

                    canvas.width = width;
                    canvas.height = height;

                    const context =
                        canvas.getContext("2d");

                    if (!context) {

                        reject(
                            new Error(
                                "Image processing is not supported."
                            )
                        );

                        return;
                    }

                    context.drawImage(
                        image,
                        0,
                        0,
                        width,
                        height
                    );

                    try {

                        resolve(
                            canvas.toDataURL(
                                "image/jpeg",
                                0.78
                            )
                        );

                    } catch (error) {

                        reject(
                            new Error(
                                "Could not process this image."
                            )
                        );
                    }
                };

                image.onerror = () => {

                    reject(
                        new Error(
                            "Could not read this image."
                        )
                    );
                };

                image.src = event.target.result;
            };

            reader.onerror = () => {

                reject(
                    new Error(
                        "Image upload failed."
                    )
                );
            };

            reader.readAsDataURL(file);
        });
    }


    /* =========================================
       20. PROFILE IMAGE UPLOAD
    ========================================= */

    profileImageInput.addEventListener(
        "change",
        async () => {

            const file = profileImageInput.files[0];

            if (!file) return;

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(file.type)) {

                showError(
                    "Please select a JPG, PNG or WEBP image."
                );

                profileImageInput.value = "";

                return;
            }

            if (file.size > MAX_IMAGE_SIZE) {

                showError(
                    "Image must be smaller than 5 MB."
                );

                profileImageInput.value = "";

                return;
            }

            const currentUpload = ++uploadGeneration;

            isImageProcessing = true;

            saveProfileButton.disabled = true;

            showError("Processing image...");

            try {

                const compressedImage =
                    await compressImage(file);

                if (
                    currentUpload !== uploadGeneration ||
                    profileModal.classList.contains("hidden")
                ) {
                    return;
                }

                selectedAvatar = compressedImage;

                previewImage.src = compressedImage;

                clearError();

            } catch (error) {

                if (currentUpload === uploadGeneration) {

                    showError(
                        error.message ||
                        "Image upload failed."
                    );
                }

            } finally {

                if (currentUpload === uploadGeneration) {

                    isImageProcessing = false;

                    saveProfileButton.disabled = false;
                }
            }
        }
    );


    /* =========================================
       21. REMOVE PROFILE PHOTO
    ========================================= */

    removePhotoButton.addEventListener(
        "click",
        () => {

            uploadGeneration++;

            isImageProcessing = false;

            saveProfileButton.disabled = false;

            selectedAvatar = DEFAULT_AVATAR;

            previewImage.src = DEFAULT_AVATAR;

            profileImageInput.value = "";

            clearError();
        }
    );


    /* =========================================
       22. SAVE PROFILE
    ========================================= */

    function saveProfile() {

        if (isImageProcessing) {

            showError(
                "Please wait until image processing is complete."
            );

            return;
        }

        const name = profileName.value.trim();

        if (!name) {

            showError(
                "Please enter a profile name."
            );

            profileName.focus();

            return;
        }

        if (name.length > 20) {

            showError(
                "Profile name cannot exceed 20 characters."
            );

            profileName.focus();

            return;
        }

        const duplicate = profiles.some(profile =>

            profile.name.toLowerCase() ===
                name.toLowerCase() &&

            profile.id !== editingProfileId
        );

        if (duplicate) {

            showError(
                "This profile name already exists."
            );

            profileName.focus();

            return;
        }

        let nextProfiles;

        let oldProfile = null;


        // UPDATE EXISTING PROFILE

        if (editingProfileId) {

            oldProfile = profiles.find(
                profile => profile.id === editingProfileId
            );

            nextProfiles = profiles.map(profile =>

                profile.id === editingProfileId
                    ? {
                        ...profile,
                        name,
                        avatar: selectedAvatar
                    }
                    : profile
            );

        }

        // CREATE NEW PROFILE

        else {

            if (profiles.length >= MAX_PROFILES) {

                showError(
                    `Maximum ${MAX_PROFILES} profiles allowed.`
                );

                return;
            }

            nextProfiles = [
                ...profiles,
                {
                    id: createProfileId(),
                    name,
                    avatar: selectedAvatar
                }
            ];
        }


        // SAVE TO LOCAL STORAGE

        if (!saveProfiles(nextProfiles)) {
            return;
        }


        // SYNC ACTIVE PROFILE NAME

        if (
            editingProfileId &&
            oldProfile &&
            sessionStorage.getItem(ACTIVE_PROFILE_KEY) ===
                oldProfile.name
        ) {

            sessionStorage.setItem(
                ACTIVE_PROFILE_KEY,
                name
            );
        }


        renderProfiles();

        closeModal();
    }


    /* =========================================
       23. DELETE PROFILE
    ========================================= */

    function deleteProfile() {

        if (profiles.length <= 1) {

            showError(
                "At least one profile must remain."
            );

            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this profile?"
        );

        if (!confirmed) return;

        const deletedProfile = profiles.find(
            profile => profile.id === editingProfileId
        );

        const nextProfiles = profiles.filter(
            profile => profile.id !== editingProfileId
        );

        if (!saveProfiles(nextProfiles)) {
            return;
        }

        // Clear active profile if deleted.

        if (
            deletedProfile &&
            sessionStorage.getItem(ACTIVE_PROFILE_KEY) ===
                deletedProfile.name
        ) {

            sessionStorage.removeItem(
                ACTIVE_PROFILE_KEY
            );

            sessionStorage.removeItem(
                `${ACTIVE_PROFILE_KEY}_id`
            );
        }

        renderProfiles();

        closeModal();
    }


    /* =========================================
       24. ENABLE MANAGE MODE
    ========================================= */

    function enableManageMode() {

        isManageMode = true;

        pageTitle.textContent = "Manage Profiles";

        pageSubtitle.textContent =
            "Select a profile to edit or delete it.";

        manageButton.classList.add("hidden");

        doneButton.classList.remove("hidden");

        renderProfiles();
    }


    /* =========================================
       25. DISABLE MANAGE MODE
    ========================================= */

    function disableManageMode() {

        isManageMode = false;

        pageTitle.textContent = "Who's watching?";

        pageSubtitle.textContent =
            "Choose your profile to continue.";

        doneButton.classList.add("hidden");

        manageButton.classList.remove("hidden");

        renderProfiles();
    }


    /* =========================================
       26. MODAL OUTSIDE CLICK
    ========================================= */

    profileModal.addEventListener(
        "click",
        event => {

            if (event.target === profileModal) {
                closeModal();
            }
        }
    );


    /* =========================================
       27. ESCAPE KEY & FOCUS TRAP
    ========================================= */

    document.addEventListener(
        "keydown",
        event => {

            if (
                profileModal.classList.contains("hidden")
            ) {
                return;
            }

            if (event.key === "Escape") {

                event.preventDefault();

                closeModal();

                return;
            }

            if (event.key === "Tab") {

                const focusable =
                    profileModal.querySelectorAll(
                        'button:not([disabled]), input:not([disabled]), [href]'
                    );

                const visibleFocusable =
                    Array.from(focusable).filter(element =>
                        element.getClientRects().length > 0
                    );

                if (visibleFocusable.length === 0) {
                    return;
                }

                const first = visibleFocusable[0];

                const last =
                    visibleFocusable[visibleFocusable.length - 1];

                if (
                    event.shiftKey &&
                    document.activeElement === first
                ) {

                    event.preventDefault();

                    last.focus();

                } else if (
                    !event.shiftKey &&
                    document.activeElement === last
                ) {

                    event.preventDefault();

                    first.focus();
                }
            }
        }
    );


    /* =========================================
       28. EVENT LISTENERS
    ========================================= */

    manageButton.addEventListener(
        "click",
        enableManageMode
    );

    doneButton.addEventListener(
        "click",
        disableManageMode
    );

    saveProfileButton.addEventListener(
        "click",
        saveProfile
    );

    cancelModalButton.addEventListener(
        "click",
        closeModal
    );

    closeModalButton.addEventListener(
        "click",
        closeModal
    );

    deleteProfileButton.addEventListener(
        "click",
        deleteProfile
    );


    /* =========================================
       29. ENTER KEY TO SAVE PROFILE
    ========================================= */

    profileName.addEventListener(
        "keydown",
        event => {

            if (event.key === "Enter") {

                event.preventDefault();

                saveProfile();
            }
        }
    );


    /* =========================================
       30. CLEAR ERROR WHEN TYPING
    ========================================= */

    profileName.addEventListener(
        "input",
        clearError
    );


    /* =========================================
       31. SIGN OUT
    ========================================= */

    signOutButton.addEventListener(
        "click",
        async () => {

            const confirmed = window.confirm(
                "Are you sure you want to sign out?"
            );

            if (!confirmed) return;

            signOutButton.disabled = true;

            try {

                const response = await fetch(
                    `${API_BASE_URL}/auth/logout`,
                    {
                        method: "POST",
                        credentials: "include"
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {

                    throw new Error(
                        result.message || "Logout failed."
                    );
                }

                sessionStorage.removeItem(
                    ACTIVE_PROFILE_KEY
                );

                sessionStorage.removeItem(
                    `${ACTIVE_PROFILE_KEY}_id`
                );

                window.location.replace(SIGN_IN_URL);

            } catch (error) {

                console.error(
                    "Logout error:",
                    error
                );

                alert(
                    "Unable to sign out. Please try again."
                );

                signOutButton.disabled = false;
            }
        }
    );


    /* =========================================
       32. INITIALIZE PAGE
    ========================================= */

    loadProfiles();

    renderProfiles();

    console.info(
        "Netflix profile section initialized successfully."
    );

    console.info(
        "Logged-in account:",
        loggedInUser.identifier
    );

});
