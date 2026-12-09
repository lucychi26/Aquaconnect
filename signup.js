let primary= document.querySelector(".primary");
primary.addEventListener("click", (e) => {
    e.preventDefault();
    window.location.href = "verify.html";
})
const form = document.getElementById("signup");
const $ = (id) => document.getElementById(id);
const fields = { email: $("email"), phone: $("phone"), password: $("password"), confirm: $("confirm") };
const strengthBar = document.querySelector(".strength");

const rules = {
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter a valid email address."),
  phone: (v) => {
    const d = v.replace(/\D/g, "").replace(/^0/, "");
    return /^[789]\d{9}$/.test(d) ? "" : "Enter a valid 10-digit Nigerian number.";
  },
  password: (v) => (v.length >= 8 ? "" : "Use at least 8 characters."),
  confirm: (v) => (v && v === fields.password.value ? "" : "Passwords do not match."),
};

function setState(name, msg) {
  const wrap = fields[name].closest(".field");
  wrap.classList.toggle("invalid", !!msg);
  wrap.classList.toggle("valid", !msg && fields[name].value !== "");
  wrap.querySelector(".error").textContent = msg;
}

function validate(name) {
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
  fields[name].addEventListener("blur", () => validate(name));
  fields[name].addEventListener("input", () => {
    if (fields[name].closest(".field").classList.contains("invalid")) validate(name);
    if (name === "password") {
      strengthBar.dataset.level = scorePassword(fields.password.value);
      if (fields.confirm.value) validate("confirm");
    }
  });
});

fields.phone.addEventListener("input", () => {
  fields.phone.value = fields.phone.value.replace(/[^\d]/g, "");
});

document.querySelectorAll(".eye").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = $(btn.dataset.target);
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.classList.toggle("shown", show);
    btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const status = $("status");
  const ok = Object.keys(fields).map(validate).every(Boolean);
  if (!ok) {
    status.className = "bad";
    status.textContent = "Please fix the highlighted fields.";
    return;
  }
  const btn = form.querySelector(".primary");
  btn.disabled = true;
  status.className = "";
  status.textContent = "Creating your account…";
  // Demo only: replace with a real API call.
  await new Promise((r) => setTimeout(r, 1200));
  btn.disabled = false;
  status.className = "ok";
  status.textContent = "Account created. Welcome to Aquaconnect!";
  form.reset();
  strengthBar.dataset.level = 0;
  document.querySelectorAll(".field").forEach((f) => f.classList.remove("valid", "invalid"));
});

document.querySelectorAll(".soc").forEach((b) =>
  b.addEventListener("click", () => {
    const s = $("status");
    s.className = "";
    s.textContent = `${b.textContent.trim()} sign-in is not connected in this demo.`;
  })
);
