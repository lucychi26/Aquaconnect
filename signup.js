const API_BASE_URL = "https://aquaconnect-backend-cy49.onrender.com";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signup") || document.querySelector("form");
  const $ = (id) => document.getElementById(id);

  const fields = {
    name: $("name"),
    email: $("email"),
    phone: $("phone"),
    password: $("password"),
    confirm: $("confirm")
  };

  const strengthBar = document.querySelector(".strength");

  const rules = {
    name: (v) => (v.length >= 2 ? "" : "Enter your full name."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter a valid email address."),
    phone: (v) => {
      const d = v.replace(/\D/g, "").replace(/^0/, "");
      return /^[789]\d{9}$/.test(d) ? "" : "Enter a valid 10-digit Nigerian number.";
    },
    password: (v) => (v.length >= 8 ? "" : "Use at least 8 characters."),
    confirm: (v) => (v && v === fields.password.value ? "" : "Passwords do not match."),
  };

  function setState(name, msg) {
    if (!fields[name]) return;
    const wrap = fields[name].closest(".field");
    if (!wrap) return;
    wrap.classList.toggle("invalid", !!msg);
    wrap.classList.toggle("valid", !msg && fields[name].value !== "");
    const errEl = wrap.querySelector(".error");
    if (errEl) errEl.textContent = msg;
  }

  function validate(name) {
    if (!fields[name]) return true;
    const msg = rules[name](fields[name].value.trim());
    setState(name, msg);
    return !msg;
  }

  function scorePassword(v) {
    let s = 0;
    if (v.length >= 8) s++;
    if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
    if (/\d/.test(v)) s++;
    if (/[^A-Za-z0-9]/.test(v)) s++;
    return v ? Math.max(s, 1) : 0;
  }

  Object.keys(fields).forEach((name) => {
    if (!fields[name]) return;
    fields[name].addEventListener("blur", () => validate(name));
    fields[name].addEventListener("input", () => {
      const wrap = fields[name].closest(".field");
      if (wrap && wrap.classList.contains("invalid")) validate(name);
      if (name === "password") {
        if (strengthBar) strengthBar.dataset.level = scorePassword(fields.password.value);
        if (fields.confirm && fields.confirm.value) validate("confirm");
      }
    });
  });

  if (fields.phone) {
    fields.phone.addEventListener("input", () => {
      fields.phone.value = fields.phone.value.replace(/[^\d]/g, "");
    });
  }

  document.querySelectorAll(".eye").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = $(btn.dataset.target);
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.classList.toggle("shown", show);
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
  });

  async function handleSignupSubmit(e) {
    if (e) e.preventDefault();

    const status = $("status") || document.createElement("p");
    const ok = Object.keys(fields).map(validate).every(Boolean);

    if (!ok) {
      status.className = "bad";
      status.textContent = "Please fix the highlighted fields.";
      return;
    }

    const fullName = fields.name ? fields.name.value.trim() : "AquaConnect User";
    const email = fields.email.value.trim();
    const cleanPhone = fields.phone.value.replace(/\D/g, "").replace(/^0/, "");
    const formattedPhone = `+234${cleanPhone}`;
    const password = fields.password.value;

    const btn = form.querySelector(".primary") || form.querySelector('button[type="submit"]') || form.querySelector("button:not(.eye)");
    const originalBtnText = btn ? btn.textContent : "CREATE ACCOUNT";

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Creating Account...";
    }
    status.className = "";
    status.textContent = "Creating your account…";

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email: email,
          phone: formattedPhone,
          password: password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        status.className = "bad";
        status.textContent = data.message || "Registration failed.";
        alert(data.message || "Registration failed. Please check your details.");
        if (btn) {
          btn.disabled = false;
          btn.textContent = originalBtnText;
        }
        return;
      }

      // Save email so verify.html knows which email to verify
      localStorage.setItem("pendingVerifyEmail", email);

      status.className = "ok";
      status.textContent = data.message || "Account created! Redirecting to verification...";

      window.location.href = "./verify.html";
    } catch (err) {
      console.error("Registration error:", err);
      alert("Network error connecting to backend. Please wait a few seconds and try again.");
      if (btn) {
        btn.disabled = false;
        btn.textContent = originalBtnText;
      }
    }
  }

  if (form) {
    form.addEventListener("submit", handleSignupSubmit);
    const submitBtn = form.querySelector(".primary") || form.querySelector('button[type="submit"]');
    if (submitBtn && submitBtn.type !== "submit") {
      submitBtn.addEventListener("click", handleSignupSubmit);
    }
  }

  document.querySelectorAll(".soc").forEach((b) =>
    b.addEventListener("click", () => {
      alert(`${b.textContent.trim()} sign-in is not connected in this version.`);
    })
  );
});
