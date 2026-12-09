const API_BASE_URL = "https://aquaconnect-backend-cy49.onrender.com";

const otpInputs = document.querySelectorAll(".ot");
const verify = document.querySelector(".login-1");
const primary = document.querySelector(".login-2");
const otpError = document.querySelector(".otp-error");
const resend = document.querySelector(".para-2");
const timer = document.querySelector(".para-1 span");
const change = document.querySelector(".new-otp");
let countdown = null;

// Show the user's registered email on the verify screen if available
const pendingEmail = localStorage.getItem("pendingVerifyEmail") || "";
const subtitleEl = document.querySelector(".verify-sub, p");
if (pendingEmail && subtitleEl && subtitleEl.textContent.includes("+234")) {
    subtitleEl.textContent = `Enter the 6-digit code sent to ${pendingEmail}`;
}

function start(seconds = 60) {
    clearInterval(countdown);
    let rem = seconds;
    resend.disabled = true;
    const update = () => {
        const mins = String(Math.floor(rem / 60)).padStart(2, "0");
        const secs = String(rem % 60).padStart(2, "0");
        timer.textContent = `${mins}:${secs}`;
    };
    update();
    countdown = setInterval(() => {
        rem -= 1;
        if (rem <= 0) {
            timer.textContent = "00:00";
            change.textContent = "You can now request a new code";
            clearInterval(countdown);
            resend.disabled = false;
            return;
        }
        update();
    }, 1000);
}

// Start 60-second cooldown on load
start(60);

// Resend verification code via POST /api/auth/resend-verification
resend.addEventListener("click", async () => {
    const email = localStorage.getItem("pendingVerifyEmail");
    if (!email) {
        otpError.textContent = "No email found. Please sign up again.";
        return;
    }

    resend.disabled = true;
    otpError.textContent = "";
    change.textContent = "Sending new code...";

    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/resend-verification`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email })
        });
        const data = await res.json();

        if (!res.ok) {
            otpError.textContent = data.message || "Unable to resend code.";
            resend.disabled = false;
            change.textContent = "";
            return;
        }

        change.textContent = data.message || "A new verification code has been sent to your email.";
        start(60);
    } catch (err) {
        console.error("Resend error:", err);
        otpError.textContent = "Network error while resending code.";
        resend.disabled = false;
    }
});

// Auto-advance and backspace support for 6-digit inputs
otpInputs.forEach((input, index) => {
    input.addEventListener("input", () => {
        if (input.value.length === 1 && index < otpInputs.length - 1) {
            otpInputs[index + 1].focus();
        }
    });

    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (index < otpInputs.length - 1) {
                otpInputs[index + 1].focus();
            } else {
                verify.focus();
            }
        }
        if (e.key === "Backspace" && input.value === "" && index > 0) {
            e.preventDefault();
            otpInputs[index - 1].focus();
        }
    });
});

const letter = (code) =>
    [...code].some((ch) => (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z"));

// Verify email via POST /api/auth/verify-email
verify.addEventListener("click", async (e) => {
    e.preventDefault();
    const code = Array.from(otpInputs).map((input) => input.value.trim()).join("");

    if (code.length !== 6) {
        otpError.textContent = "Please enter all 6 digits";
        change.textContent = "";
        return;
    }

    if (letter(code)) {
        otpError.textContent = "OTP code must contain numbers";
        change.textContent = "";
        return;
    }

    const email = localStorage.getItem("pendingVerifyEmail");
    if (!email) {
        otpError.textContent = "Missing email address. Please sign up again.";
        return;
    }

    otpError.textContent = "";
    change.textContent = "Verifying code...";
    verify.disabled = true;

    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/verify-email`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, code })
        });

        const data = await res.json();

        if (!res.ok) {
            otpError.textContent = data.message || "Invalid or expired verification code.";
            change.textContent = "";
            verify.disabled = false;
            return;
        }

        localStorage.removeItem("pendingVerifyEmail");
        change.textContent = data.message || "Email verified! Redirecting to login...";

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1000);
    } catch (err) {
        console.error("Verify error:", err);
        otpError.textContent = "Network error. Please try again.";
        change.textContent = "";
        verify.disabled = false;
    }
});

primary.addEventListener("click", (e) => {
    e.preventDefault();
    window.location.href = "signup.html";
});
