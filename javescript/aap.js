const API_BASE_URL = "https://aquaconnect-backend-cy49.onrender.com";

function getAuthHeaders() {
    const token = localStorage.getItem("token");
    return {
        "Content-Type": "application/json",
        ...(token ? { "Authorization": `Bearer ${token}` } : {})
    };
}

document.addEventListener("DOMContentLoaded", () => {
    if (window.location.hash === "#payment") {
        document.getElementById("waterPage").classList.remove("active");
        document.getElementById("paymentPage").classList.add("active");
        const header = document.getElementById("mainHeader");
        if (header) header.style.display = "none";
    }

    loadCustomerAddress();
    loadMarketplaceProducts();
});

async function loadCustomerAddress() {
    const locationEl = document.getElementById("selectedLocationText");
    const savedAddressText = localStorage.getItem("deliveryAddress");
    if (savedAddressText && locationEl) {
        locationEl.textContent = savedAddressText;
    }

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
        const res = await fetch(`${API_BASE_URL}/api/customers/addresses`, {
            headers: getAuthHeaders()
        });

        if (res.ok) {
            const data = await res.json();
            const addresses = data.addresses || [];
            if (addresses.length > 0) {
                const defaultAddr = addresses.find(a => a.is_default) || addresses[0];
                const formatted = `${defaultAddr.address_line}, ${defaultAddr.city}`;
                if (locationEl) locationEl.textContent = formatted;

                localStorage.setItem("deliveryAddress", formatted);
                localStorage.setItem("deliveryAddressId", defaultAddr.id);
            }
        }
    } catch (err) {
        console.warn("Could not load customer addresses:", err);
    }
}

async function loadMarketplaceProducts() {
    try {
        const res = await fetch(`${API_BASE_URL}/api/marketplace/products`);
        if (!res.ok) return;

        const data = await res.json();
        const products = data.products || [];
        if (products.length === 0) return;

        const fallbackProduct = products[0];
        const productCards = document.querySelectorAll(".product");

        productCards.forEach((card, index) => {
            card.style.display = "";
            const qtyEl = card.querySelector(".qty");
            if (qtyEl) qtyEl.textContent = "0";

            const item = products[index];
            if (item) {
                card.dataset.productId = item.product_id || item.id;
                card.dataset.supplierId = item.supplier_id;
                card.dataset.supplierName = item.business_name;
                card.dataset.price = Number(item.price);

                card.querySelector("h3").textContent = item.product_name;
                if (item.product_description || item.description) {
                    card.querySelector("p").textContent = item.product_description || item.description;
                }
                card.querySelector(".price").textContent =
                    `₦${Number(item.price).toLocaleString("en-NG")} / ${item.unit || item.unit_label || "unit"}`;
            } else if (fallbackProduct) {
                card.dataset.productId = fallbackProduct.product_id || fallbackProduct.id;
                card.dataset.supplierId = fallbackProduct.supplier_id;
                card.dataset.supplierName = fallbackProduct.business_name;
            }
        });

        updateTotal();
    } catch (err) {
        console.warn("Using default HTML products:", err);
    }
}


function changeQty(button, amount) {
    const product = button.closest(".product");
    const quantity = product.querySelector(".qty");

    let current = Number(quantity.textContent) + amount;
    if (current < 0) current = 0;

    quantity.textContent = current;
    updateTotal();
}

function updateTotal() {
    let total = 0;
    let items = 0;

    document.querySelectorAll(".product").forEach(product => {
        if (product.style.display === "none") return;

        const price = Number(product.dataset.price);
        const qty = Number(product.querySelector(".qty").textContent);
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

function goToReview() {
    const selectedItems = [];
    const supplierIds = new Set();

    document.querySelectorAll(".product").forEach(product => {
        if (product.style.display === "none") return;

        const qty = Number(product.querySelector(".qty").textContent);
        if (qty > 0) {
            const supplierId = product.dataset.supplierId || "";
            if (supplierId) supplierIds.add(supplierId);

            selectedItems.push({
                supplier_product_id: product.dataset.productId || "",
                name: product.querySelector("h3").textContent,
                quantity: qty,
                price: Number(product.dataset.price),
                supplier_id: supplierId,
                supplier_name: product.dataset.supplierName || "Verified Supplier"
            });
        }
    });

    if (selectedItems.length === 0) {
        alert("Please select at least 1 water item.");
        return;
    }

    if (selectedItems.some(item => !item.supplier_product_id)) {
        alert("Please wait 2 seconds for live supplier products to finish loading, then select your items.");
        return;
    }

    if (supplierIds.size > 1) {
        alert("Please select items from only one supplier per order.");
        return;
    }

    localStorage.setItem("selectedWaterOrder", JSON.stringify(selectedItems));
    localStorage.setItem("selectedSupplier", JSON.stringify({
        id: selectedItems[0].supplier_id,
        name: selectedItems[0].supplier_name
    }));

    window.location.href = "./reviewpage/review.html";
}

let selectedMethod = "";

function selectPayment(option) {
    document.querySelectorAll(".payment-option")
        .forEach(item => item.classList.remove("selected"));

    option.classList.add("selected");
    selectedMethod = option.querySelector("h3").textContent;
}

async function finishPayment() {
    if (!selectedMethod) {
        alert("Please select a payment method.");
        return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
        alert("Please log in first to place your order.");
        window.location.href = "./login.html";
        return;
    }

    const addressId = localStorage.getItem("deliveryAddressId");
    const savedOrder = JSON.parse(localStorage.getItem("selectedWaterOrder") || "[]");

    if (!addressId) {
        alert("Please set a delivery address before placing your order.");
        window.location.href = "./location.html";
        return;
    }

    const validItems = savedOrder
        .filter(item => item.supplier_product_id && Number(item.quantity) > 0)
        .map(item => ({
            supplier_product_id: item.supplier_product_id,
            quantity: Number(item.quantity)
        }));

    if (validItems.length === 0) {
        alert("No valid order items found. Please select your water items again.");
        window.location.href = "./selectwater.html";
        return;
    }

    const payload = {
        address_id: addressId,
        items: validItems
    };

    const nextBtn = document.querySelector("#paymentPage .primary-btn");
    nextBtn.textContent = "Placing Order...";
    nextBtn.disabled = true;

    try {
        const res = await fetch(`${API_BASE_URL}/api/customers/orders`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (res.status === 401) {
            alert("Your session has expired. Please log in again.");
            window.location.href = "./login.html";
            return;
        }

        if (!res.ok) {
            alert(data.message || "Could not place order.");
            return;
        }

        // Save the newly created order & payment method so order.html can display live status
        localStorage.setItem("latestOrder", JSON.stringify(data.order || {}));
        localStorage.setItem("selectedPaymentMethod", selectedMethod);
        localStorage.removeItem("selectedWaterOrder");

        // Redirect to the Order Status confirmation page
        window.location.href = "./order.html";
    } catch (err) {
        console.error("Order submission error:", err);
        alert("Network error while placing your order. Please try again.");
    } finally {
        nextBtn.textContent = "Place Order";
        nextBtn.disabled = false;
    }
}
