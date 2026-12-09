const btn= document.querySelector(".btn");
btn.addEventListener("click", () => {
    const isChecked = btn.classList.toggle("is-checked");
    btn.setAttribute("aria-pressed", String(isChecked));
})