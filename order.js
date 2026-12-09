const API_BASE_URL = "https://aquaconnect-backend-cy49.onrender.com";

document.addEventListener("DOMContentLoaded", () => {
    const checkBtn = document.querySelector(".btn");
    if (checkBtn) {
        checkBtn.classList.add("is-checked");
        checkBtn.setAttribute("aria-pressed", "true");
    }

    attachViewOrderClick();
    loadOrderStatus();
});

function attachViewOrderClick() {
    const viewBtn = document.querySelector(".order-view") || document.querySelector(".order-button button");
    if (!viewBtn) return;

    viewBtn.addEventListener("click", (e) => {
        e.preventDefault();

        const order = JSON.parse(localStorage.getItem("latestOrder") || "{}");
        const paymentMethod = localStorage.getItem("selectedPaymentMethod") || "Selected at checkout";

        const statusMap = {
            pending: "Order Confirmed (Pending Supplier)",
            confirmed: "Order Confirmed by Supplier",
            out_for_delivery: "Out for Delivery",
            delivered: "Order Delivered",
            cancelled: "Order Cancelled"
        };

        const orderNum = order.order_number || order.id || "Confirmed";
        const supplier = order.business_name || "Verified Supplier";
        const statusText = statusMap[order.status] || "Order Confirmed";
        const totalFormatted = order.total_amount
            ? `₦${Number(order.total_amount).toLocaleString("en-NG")}`
            : "";

        alert(
            `Order #: ${orderNum}\n` +
            `Supplier: ${supplier}\n` +
            `Status: ${statusText}\n` +
            (totalFormatted ? `Total: ${totalFormatted}\n` : "") +
            `Payment: ${paymentMethod}`
        );
    });
}

async function loadOrderStatus() {
    const token = localStorage.getItem("token");
    const latestOrder = JSON.parse(localStorage.getItem("latestOrder") || "null");

    if (latestOrder) {
        updateStatusHeading(latestOrder);
    }

    if (!token) return;

    try {
        const res = await fetch(`${API_BASE_URL}/api/customers/orders`, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });

        if (!res.ok) return;

        const data = await res.json();
        const orders = data.orders || [];

        if (orders.length > 0) {
            const currentOrder = (latestOrder && latestOrder.id)
                ? (orders.find(o => o.id === latestOrder.id) || orders[0])
                : orders[0];

            localStorage.setItem("latestOrder", JSON.stringify(currentOrder));
            updateStatusHeading(currentOrder);
        }
    } catch (err) {
        console.warn("Could not refresh live order status:", err);
    }
}

function updateStatusHeading(order) {
    const statusMap = {
        pending: "Order Confirmed (Pending Supplier)",
        confirmed: "Order Confirmed by Supplier",
        out_for_delivery: "Out for Delivery",
        delivered: "Order Delivered",
        cancelled: "Order Cancelled"
    };

    const readableStatus = statusMap[order.status] || "Order Confirmed";

    const statusEl = document.querySelector(".order-text p");
    if (statusEl) {
        statusEl.textContent = readableStatus;
    }
}
