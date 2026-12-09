const API_BASE_URL = "https://aquaconnect-backend-cy49.onrender.com";


document.addEventListener("DOMContentLoaded", () => {
    setupSearchAndFilters();
    setupStaticCardClicks();
    loadLiveSuppliers();
});

// 1. Fetch verified suppliers & products from GET /api/marketplace/products
async function loadLiveSuppliers() {
    try {
        const res = await fetch(`${API_BASE_URL}/api/marketplace/products`);
        if (!res.ok) return;

        const data = await res.json();
        const products = data.products || [];
        if (products.length === 0) return;

        // Group products by supplier_id so each verified supplier appears once
        const supplierMap = new Map();
        products.forEach((item) => {
            if (!supplierMap.has(item.supplier_id)) {
                supplierMap.set(item.supplier_id, {
                    id: item.supplier_id,
                    name: item.business_name,
                    city: item.city || "Lagos",
                    state: item.state || "Lagos State",
                    minPrice: Number(item.price),
                    products: []
                });
            }
            const sup = supplierMap.get(item.supplier_id);
            sup.products.push(item);
            if (Number(item.price) < sup.minPrice) {
                sup.minPrice = Number(item.price);
            }
        });

        const listEl = document.querySelector(".supplier-list");
        if (!listEl) return;

        const logoStyles = ["logo-dark", "logo-mid", "logo-light"];
        let idx = 0;

        listEl.innerHTML = Array.from(supplierMap.values()).map((sup) => {
            const styleClass = logoStyles[idx % logoStyles.length];
            idx++;
            const shortName = sup.name.split(" ")[0];

            return `
                <article class="card" data-supplier-id="${sup.id}" data-supplier-name="${sup.name}" data-price="${sup.minPrice}" data-rating="4.8" style="cursor:pointer;">
                    <div class="logo ${styleClass}">
                        <div class="logo-name">${shortName}</div>
                        <div class="logo-sub">WATER</div>
                    </div>
                    <div class="info">
                        <h2 class="name">${sup.name}</h2>
                        <div class="bar"></div>
                        <p class="location">${sup.city}, ${sup.state}</p>
                        <div class="deliveries">
                            <span>From ₦${sup.minPrice.toLocaleString("en-NG")}</span>
                            <a href="./selectwater.html" onclick="selectSupplierAndGo(event, '${sup.id}', '${sup.name.replace(/'/g, "\\'")}')">Select</a>
                        </div>
                    </div>
                    <div class="side">
                        <div class="truck">🚚</div>
                        <div class="rating">★ 4.8</div>
                    </div>
                </article>
            `;
        }).join("");

        setupStaticCardClicks();
    } catch (err) {
        console.warn("Using default HTML suppliers:", err);
    }
}

// 2. Save chosen supplier and navigate to selectwater.html
function selectSupplierAndGo(event, supplierId, supplierName) {
    if (event) event.preventDefault();
    localStorage.setItem("selectedSupplier", JSON.stringify({
        id: supplierId,
        name: supplierName
    }));
    window.location.href = "./selectwater.html";
}

function setupStaticCardClicks() {
    document.querySelectorAll(".supplier-list .card").forEach((card) => {
        card.addEventListener("click", (e) => {
            if (e.target.tagName === "A") return;
            const id = card.dataset.supplierId || "";
            const nameEl = card.querySelector(".name");
            const name = card.dataset.supplierName || (nameEl ? nameEl.textContent.trim() : "Aquaconnect Supplier");
            selectSupplierAndGo(null, id, name);
        });

        const link = card.querySelector(".deliveries a");
        if (link && !link.getAttribute("onclick")) {
            link.href = "./selectwater.html";
            link.addEventListener("click", (e) => {
                const id = card.dataset.supplierId || "";
                const nameEl = card.querySelector(".name");
                const name = card.dataset.supplierName || (nameEl ? nameEl.textContent.trim() : "Aquaconnect Supplier");
                selectSupplierAndGo(e, id, name);
            });
        }
    });
}

// 3. Live Search & Filter Chips
function setupSearchAndFilters() {
    const searchInput = document.getElementById("Searchinput");
    if (searchInput) {
        searchInput.addEventListener("input", () => {
            const term = searchInput.value.trim().toLowerCase();
            document.querySelectorAll(".supplier-list .card").forEach((card) => {
                const text = card.textContent.toLowerCase();
                card.style.display = text.includes(term) ? "flex" : "none";
            });
        });
    }

    const chips = document.querySelectorAll(".filters .chip");
    chips.forEach((chip) => {
        chip.addEventListener("click", () => {
            chips.forEach((c) => c.classList.remove("active"));
            chip.classList.add("active");

            const filterType = chip.textContent.trim().toLowerCase();
            const listEl = document.querySelector(".supplier-list");
            if (!listEl) return;

            const cards = Array.from(listEl.querySelectorAll(".card"));
            if (filterType.includes("price")) {
                cards.sort((a, b) => Number(a.dataset.price || 0) - Number(b.dataset.price || 0));
            } else if (filterType.includes("rating")) {
                cards.sort((a, b) => Number(b.dataset.rating || 4.5) - Number(a.dataset.rating || 4.5));
            }
            cards.forEach((card) => listEl.appendChild(card));
        });
    });
}
