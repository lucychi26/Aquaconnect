const API_BASE_URL = "https://aquaconnect-backend-cy49.onrender.com";


const form = document.querySelector(".info-cols");
const mail = document.querySelector(".email-text");
const password = document.querySelector(".password-text");
const emailError = document.querySelector(".email-error");
const passError = document.querySelector(".pass-error");
const overallError = document.querySelector(".overall-error");
const log = document.querySelector(".login");

function isValidEmail(value) {
    const cleaned = value.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned);
}

mail.addEventListener("keydown", (e) => {
    const mailVal = mail.value.trim();
    if (e.key === "Enter") {
        e.preventDefault();
        if (!isValidEmail(mailVal)) {
            emailError.textContent = "Please enter a valid email address";
        } else {
            emailError.textContent = "";
            password.focus();
        }
    }
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const mailVal = mail.value.trim();
    const passVal = password.value.trim();
    const passValid = passVal.length >= 8;

    emailError.textContent = "";
    passError.textContent = "";
    overallError.textContent = "";

    if (mailVal === "" || passVal === "") {
        overallError.textContent = "Please fill in both fields";
        return;
    }

    if (!isValidEmail(mailVal)) {
        emailError.textContent = "Please enter a valid email address";
        return;
    }

    if (!passValid) {
        passError.textContent = "Password must be at least 8 characters";
        return;
    }

    if (log) {
        log.disabled = true;
        log.textContent = "Logging in...";
    }
    overallError.textContent = "Signing in...";

    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: mailVal,
                password: passVal
            })
        });

        const data = await res.json();

        // If user hasn't verified their email yet, send them to verify.html
        if (res.status === 403 && data.message && data.message.toLowerCase().includes("verified")) {
            localStorage.setItem("pendingVerifyEmail", mailVal);
            overallError.textContent = data.message + " Redirecting to verification...";
            setTimeout(() => {
                window.location.href = "verify.html";
            }, 1200);
            return;
        }

        if (!res.ok) {
            overallError.textContent = data.message || "Invalid email or password.";
            if (log) {
                log.disabled = false;
                log.textContent = "Log-in";
            }
            return;
        }

        // Save JWT token and user profile so all pages (location, selectwater, review) can use them
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        overallError.textContent = "Login successful! Welcome!";

        setTimeout(() => {
            window.location.href = "location.html";
        }, 800);
    } catch (err) {
        console.error("Login error:", err);
        overallError.textContent = "Network error. Please check your connection and try again.";
        if (log) {
            log.disabled = false;
            log.textContent = "Log-in";
        }
    }
});
