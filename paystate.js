const payment= document.querySelectorAll("#paymentPage .payment-option");
function select(selected){
    const chosen = selected.querySelector("h3").textContent.trim();
    localStorage.setItem("Selected payment method", chosen);
payment.forEach((opt) => opt.classList.remove("selected"));
selected.classList.add("selected");
}
function finish(){
    const saved= localStorage.setItem("Selected payment method");
    if(!saved)
        return;
    window.location.href= "paystate.html";
}