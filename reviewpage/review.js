const DELIVERY_FEE = 1200;

document.addEventListener("DOMContentLoaded", () => {
    loadReviewData();
});

function loadReviewData() {
    const savedAddress = localStorage.getItem("deliveryAddress");
    if (savedAddress) {
        document.getElementById("deliveryAddressText").textContent = savedAddress;
    }

    const savedSupplier = JSON.parse(localStorage.getItem("selectedSupplier") || "null");
    if (savedSupplier && savedSupplier.name) {
        document.getElementById("supplierName").textContent = savedSupplier.name;
        document.querySelector(".supplier-badge-logo span").textContent =
            savedSupplier.name.split(" ")[0];
    }

    const savedOrder = JSON.parse(localStorage.getItem("selectedWaterOrder") || "null");

    if (savedOrder && savedOrder.length > 0) {
        const basketList = document.getElementById("basketItemsList");
        let subtotal = 0;
        let totalQty = 0;

        basketList.innerHTML = savedOrder.map(item => {
            const qty = item.quantity || item.qty || 1;
            const lineTotal = item.price * qty;
            subtotal += lineTotal;
            totalQty += qty;

            return `
                <div class="basket-item">
                    <div class="item-thumb">💧</div>
                    <div class="item-meta">
                        <h4>${qty}x ${item.name}</h4>
                        <p>Sterilized & Quality Checked</p>
                        <span class="unit-price">₦${Number(item.price).toLocaleString("en-NG")} / unit</span>
                    </div>
                    <div class="item-price">₦${lineTotal.toLocaleString("en-NG")}</div>
                </div>
            `;
        }).join("");

        const grandTotal = subtotal + DELIVERY_FEE;

        document.getElementById("subtotalLabel").textContent = `Item Subtotal (${totalQty} items)`;
        document.getElementById("itemsSubtotal").textContent = `₦${subtotal.toLocaleString("en-NG")}`;
        document.getElementById("deliveryFee").textContent = `₦${DELIVERY_FEE.toLocaleString("en-NG")}`;
        document.getElementById("totalPayable").textContent = `₦${grandTotal.toLocaleString("en-NG")}`;
    }
}
