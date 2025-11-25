document.addEventListener("DOMContentLoaded", () => {
    // =============================
    //  CONFIG
    // =============================
  const API_BASE = "http://localhost/BARANGAY_MANAGEMENT_SYSTEM/backend/api/auth/";


    // =============================
    //  ELEMENTS
    // =============================
    const loginTabs = document.querySelectorAll(".login-tab");
    const residentLoginForm = document.getElementById("resident-login-form");
    const residentSignupForm = document.getElementById("resident-signup-form");
    const switchToSignup = document.getElementById("switch-to-signup");
    const switchToResidentLogin = document.getElementById("switch-to-resident-login");

    const adminLoginBtn = document.getElementById("admin-login-btn");
    const adminLoginModal = document.getElementById("admin-login-modal");
    const adminLoginSubmit = document.getElementById("admin-login-submit");
    const adminLoginCancel = document.getElementById("admin-login-cancel");

    // =============================
    //  UTILITY FUNCTIONS
    // =============================

    // POST request wrapper
    async function apiPost(endpoint, data) {
        try {
            const res = await fetch(API_BASE + endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            return await res.json();
        } catch (err) {
            console.error("API Error:", err);
            return { status: "error", message: "Server connection failed." };
        }
    }

    function showError(id, message) {
        const el = document.getElementById(id);
        el.textContent = message;
        el.style.display = "block";
    }

    function hideAllMessages() {
        [
            "resident-login-error-message",
            "resident-signup-error-message",
            "resident-signup-success-message",
            "admin-login-error-message"
        ].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
        });
    }

    // =============================
    //  FORM SWITCHING
    // =============================
    function switchForm(type) {
        hideAllMessages();

        loginTabs.forEach(tab => {
            tab.classList.remove("active");
            if (tab.getAttribute("data-type") === type) {
                tab.classList.add("active");
            }
        });

        residentLoginForm.style.display = type === "resident-login" ? "block" : "none";
        residentSignupForm.style.display = type === "resident-signup" ? "block" : "none";
    }

    loginTabs.forEach(tab => {
        tab.addEventListener("click", () => switchForm(tab.dataset.type));
    });

    switchToSignup.addEventListener("click", e => {
        e.preventDefault();
        switchForm("resident-signup");
    });

    switchToResidentLogin.addEventListener("click", e => {
        e.preventDefault();
        switchForm("resident-login");
    });

    // =============================
    //  ADMIN LOGIN
    // =============================
    adminLoginBtn.addEventListener("click", () => {
        adminLoginModal.style.display = "block";
        hideAllMessages();
    });

    adminLoginCancel.addEventListener("click", () => {
        adminLoginModal.style.display = "none";
        document.getElementById("admin-email").value = "";
        document.getElementById("admin-password").value = "";
    });

    adminLoginSubmit.addEventListener("click", async () => {
        const email = document.getElementById("admin-email").value;
        const password = document.getElementById("admin-password").value;

        const data = await apiPost("login.php", { email, password });

        if (data.status === "success" && data.user_type === "admin") {
           sessionStorage.setItem("fullname", data.fullname);
sessionStorage.setItem("user_type", "admin");
sessionStorage.setItem("user_id", data.user_id);
sessionStorage.setItem("auth_token", data.auth_token);
window.location.href = "admin.html";

        } else {
            showError("admin-login-error-message", "Invalid admin login.");
        }
    });

    // =============================
    //  RESIDENT LOGIN
    // =============================
    residentLoginForm.addEventListener("submit", async e => {
        e.preventDefault();

        const email = document.getElementById("resident-login-email").value.trim();
        const password = document.getElementById("resident-login-password").value.trim();

        console.log("Sending login request to:", API_BASE + "login.php");

        const data = await apiPost("login.php", { email, password });

        if (data.status === "success") {
            sessionStorage.setItem("isLoggedIn", "true");
            sessionStorage.setItem("fullname", data.fullname);
            sessionStorage.setItem("user_type", data.user_type);
            sessionStorage.setItem("user_id", data.user_id);
            sessionStorage.setItem('auth_token', data.auth_token);

            window.location.href = "homepage.html";
        } else {
            showError("resident-login-error-message", data.message);
        }
    });

    // =============================
    //  RESIDENT SIGNUP
    // =============================
    residentSignupForm.addEventListener("submit", async e => {
        e.preventDefault();

        const formData = {
            firstname: document.getElementById("signup-firstname").value.trim(),
            lastname: document.getElementById("signup-lastname").value.trim(),
            email: document.getElementById("signup-email").value.trim(),
            phone: document.getElementById("signup-phone").value.trim(),
            address: document.getElementById("signup-address").value.trim(),
            barangay: document.getElementById("signup-barangay").value,
            password: document.getElementById("signup-password").value,
            confirmPassword: document.getElementById("signup-confirm-password").value,
            agreeTerms: document.getElementById("agree-terms").checked
        };

        if (!formData.firstname || !formData.lastname || !formData.email || 
            !formData.phone || !formData.address || !formData.barangay ||
            !formData.password || !formData.confirmPassword) {
            showError("resident-signup-error-message", "Please fill in all fields.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            showError("resident-signup-error-message", "Passwords do not match.");
            return;
        }

        const data = await apiPost("register.php", formData);

        if (data.status === "success") {
            document.getElementById("resident-signup-success-message").style.display = "block";

            setTimeout(() => {
                switchForm("resident-login");
                document.getElementById("resident-login-email").value = formData.email;
            }, 1500);
        } else {
            showError("resident-signup-error-message", data.message);
        }
    });

    // =============================
    //  PASSWORD VISIBILITY TOGGLE
    // =============================
    document.querySelectorAll(".toggle-password").forEach(btn => {
        btn.addEventListener("click", () => {
            const input = document.getElementById(btn.dataset.target);
            const type = input.type === "password" ? "text" : "password";
            input.type = type;
            btn.innerHTML = type === "password"
                ? '<i class="fas fa-eye"></i>'
                : '<i class="fas fa-eye-slash"></i>';
        });
    });
});
