
function changeQty(button, amount) {

    const product = button.closest(".product");
    const quantity = product.querySelector(".qty");

    let current = Number(quantity.textContent);

    current += amount;

    if (current < 0) current = 0;

    quantity.textContent = current;

    updateTotal();
}


// CALCULATE TOTAL

function updateTotal() {

    const products = document.querySelectorAll(".product");

    let total = 0;
    let items = 0;

    products.forEach(product => {

        const price = Number(product.dataset.price);

        const qty = Number(
            product.querySelector(".qty").textContent
        );

        const subtotal = price * qty;

        product.querySelector(".subtotal").textContent =
            "₦" + subtotal.toLocaleString("en-NG");

        total += subtotal;
        items += qty;

    });

    document.getElementById("total").textContent =
        "₦" + total.toLocaleString("en-NG");

    document.getElementById("items").textContent = items;
}


// MOVE TO PAYMENT SCREEN

function goToPayment() {

    document.getElementById("waterPage")
        .classList.remove("active");

    document.getElementById("paymentPage")
        .classList.add("active");

    window.scrollTo(0, 0);
}


// GO BACK TO WATER SCREEN

function goBack() {

    document.getElementById("paymentPage")
        .classList.remove("active");

    document.getElementById("waterPage")
        .classList.add("active");

}


// SELECT PAYMENT METHOD

let selectedMethod = "";

function selectPayment(option) {

    document.querySelectorAll(".payment-option")
        .forEach(item => item.classList.remove("selected"));

    option.classList.add("selected");

    selectedMethod = option.querySelector("h3").textContent;

}


// NEXT BUTTON

function finishPayment() {

    if (!selectedMethod) {
        alert("Please select a payment method.");
        return;
    }

    alert("You selected: " + selectedMethod);
}