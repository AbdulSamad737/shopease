// =====================================================================
// SHARED PRODUCT DATA — reads from admin_products in localStorage
// =====================================================================

// Default specs for known products (used when showing popup)
const PRODUCT_SPECS = {
    "Laptop": {
        image: "laptop.png",
        specs: {
            "Brand": "TechPro",
            "Processor": "Intel Core i5 12th Gen",
            "RAM": "8 GB DDR5",
            "Storage": "512 GB SSD",
            "Display": "15.6 inch Full HD IPS",
            "Battery": "Up to 8 hours",
            "OS": "Windows 11",
            "Weight": "1.8 kg"
        }
    },
    "Smartphone": {
        image: "smartphone.png",
        specs: {
            "Brand": "PhoneMax",
            "Processor": "Snapdragon 7 Gen 1",
            "RAM": "6 GB",
            "Storage": "128 GB",
            "Display": "6.5 inch AMOLED, 120Hz",
            "Battery": "5000 mAh",
            "Camera": "50 MP + 8 MP + 2 MP",
            "OS": "Android 14"
        }
    },
    "Headphones": {
        image: "headphones.png",
        specs: {
            "Brand": "SoundWave",
            "Type": "Over-Ear Wireless",
            "Driver Size": "40mm",
            "Connectivity": "Bluetooth 5.3",
            "Battery": "Up to 30 hours",
            "Noise Cancelling": "Active (ANC)",
            "Weight": "250 g",
            "Charging": "USB-C, Fast Charge"
        }
    },
    "Keyboard": {
        image: "keyboard.png",
        specs: {
            "Brand": "KeyCraft",
            "Type": "Mechanical",
            "Switch": "Blue Switch",
            "Connectivity": "USB / Bluetooth",
            "Backlight": "RGB",
            "Layout": "Full Size (104 keys)",
            "Weight": "850 g"
        }
    },
    "Mouse": {
        image: "mouse.png",
        specs: {
            "Brand": "ClickPro",
            "Type": "Wireless Ergonomic",
            "DPI": "Up to 16000",
            "Buttons": "6 Programmable",
            "Battery": "Up to 70 hours",
            "Connectivity": "2.4 GHz / Bluetooth",
            "Weight": "95 g"
        }
    },
    "Monitor": {
        image: "monitor.png",
        specs: {
            "Brand": "ViewMax",
            "Size": "27 inch",
            "Resolution": "2560 x 1440 (QHD)",
            "Panel": "IPS",
            "Refresh Rate": "165 Hz",
            "Response Time": "1ms",
            "Ports": "HDMI, DisplayPort, USB-C"
        }
    }
};

// Generate an image filename from the product name
function getProductImage(product) {
    // Check if we have a known spec entry
    if (PRODUCT_SPECS[product.name]) {
        return PRODUCT_SPECS[product.name].image;
    }
    // Fallback: generate from product name
    return product.name.toLowerCase().replace(/\s+/g, "") + ".png";
}

// Get specs for a product
function getProductSpecs(product) {
    if (PRODUCT_SPECS[product.name]) {
        return PRODUCT_SPECS[product.name].specs;
    }
    // Fallback generic specs
    return {
        "Name": product.name,
        "Price": "₹" + product.price.toLocaleString("en-IN"),
        "Category": product.category || "General",
        "In Stock": product.stock > 0 ? "Yes (" + product.stock + " units)" : "Out of Stock"
    };
}

// Load products from shared localStorage (same key admin uses)
function loadProducts() {
    const stored = localStorage.getItem("admin_products");
    if (stored) return JSON.parse(stored);

    // If admin hasn't initialized yet, set defaults
    const defaults = [
        { id: 101, name: "Laptop", price: 55000, stock: 20, category: "Electronics" },
        { id: 102, name: "Smartphone", price: 25000, stock: 35, category: "Electronics" },
        { id: 103, name: "Headphones", price: 2999, stock: 50, category: "Accessories" },
        { id: 104, name: "Keyboard", price: 1499, stock: 40, category: "Accessories" },
        { id: 105, name: "Mouse", price: 799, stock: 60, category: "Accessories" },
        { id: 106, name: "Monitor", price: 18000, stock: 15, category: "Electronics" }
    ];
    localStorage.setItem("admin_products", JSON.stringify(defaults));
    return defaults;
}

let products = loadProducts();

// ===== Cart =====
let cart = JSON.parse(localStorage.getItem("shopease_cart")) || [];

function saveCart() {
    localStorage.setItem("shopease_cart", JSON.stringify(cart));
}

function updateCartBadge() {
    const badge = document.getElementById("cartBadge");
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? "inline-block" : "none";
    }
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const image = getProductImage(product);

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id: product.id, name: product.name, price: product.price, image: image, qty: 1 });
    }

    saveCart();
    updateCartBadge();
    showAddedFeedback(productId);
}

function showAddedFeedback(productId) {
    const btn = document.querySelector(`.card[data-id="${productId}"] .add-cart-btn`);
    if (btn) {
        const original = btn.textContent;
        btn.textContent = "✓ Added!";
        btn.style.background = "#2ecc71";
        setTimeout(() => {
            btn.textContent = original;
            btn.style.background = "#27ae60";
        }, 1000);
    }
}

// ===== Render Product Cards Dynamically =====
function renderProductCards() {
    const container = document.getElementById("productsContainer");
    if (!container) return;

    // Only show products that are in stock
    const inStockProducts = products.filter(p => p.stock > 0);

    if (inStockProducts.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#999; font-size:18px; padding:40px;">No products available at the moment.</p>';
        return;
    }

    container.innerHTML = inStockProducts.map(p => {
        const image = getProductImage(p);
        return `
            <div class="card" data-id="${p.id}">
                <img src="${image}" alt="${p.name}">
                <h3>${p.name}</h3>
                <p class="price">₹${p.price.toLocaleString("en-IN")}</p>
                <button class="add-cart-btn">Add to Cart</button>
            </div>`;
    }).join("");

    // Attach event listeners to newly created cards
    attachCardListeners();
}

function attachCardListeners() {
    // Card click → open popup (but not if clicking the Add to Cart button)
    document.querySelectorAll(".card[data-id]").forEach(card => {
        card.addEventListener("click", function (e) {
            if (e.target.classList.contains("add-cart-btn")) return;
            const id = parseInt(this.getAttribute("data-id"));
            showProductPopup(id);
        });
    });

    // Add to Cart buttons
    document.querySelectorAll(".add-cart-btn").forEach(btn => {
        btn.addEventListener("click", function (e) {
            e.stopPropagation();
            const id = parseInt(this.closest(".card").getAttribute("data-id"));
            addToCart(id);
        });
    });
}

// ===== Product Popup Modal =====
function showProductPopup(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById("productModal");
    const modalBody = document.getElementById("modalBody");
    const image = getProductImage(product);
    const specs = getProductSpecs(product);

    let specsHTML = "";
    for (const [key, value] of Object.entries(specs)) {
        specsHTML += `
            <tr>
                <td style="padding:10px 15px; font-weight:bold; color:#2c3e50; border-bottom:1px solid #eee;">${key}</td>
                <td style="padding:10px 15px; color:#555; border-bottom:1px solid #eee;">${value}</td>
            </tr>`;
    }

    modalBody.innerHTML = `
        <div style="display:flex; gap:30px; flex-wrap:wrap; align-items:flex-start;">
            <div style="flex:1; min-width:200px; text-align:center;">
                <img src="${image}" alt="${product.name}" 
                     style="width:200px; height:200px; object-fit:cover; border-radius:10px; border:1px solid #eee;">
            </div>
            <div style="flex:2; min-width:250px;">
                <h2 style="color:#2c3e50; margin-bottom:5px;">${product.name}</h2>
                <p style="font-size:24px; color:#27ae60; font-weight:bold; margin-bottom:20px;">₹${product.price.toLocaleString("en-IN")}</p>
                
                <h3 style="color:#2c3e50; margin-bottom:10px; font-size:16px;">Specifications</h3>
                <table style="width:100%; border-collapse:collapse;">
                    ${specsHTML}
                </table>

                <button onclick="addToCart(${product.id}); closeModal();" 
                        style="margin-top:20px; padding:12px 30px; background:#27ae60; color:white; border:none; border-radius:5px; font-size:16px; cursor:pointer;">
                    Add to Cart
                </button>
            </div>
        </div>`;

    modal.style.display = "flex";
}

function closeModal() {
    document.getElementById("productModal").style.display = "none";
}

// ===== Initialize on Page Load =====
document.addEventListener("DOMContentLoaded", function () {
    // Render product cards dynamically from shared data
    renderProductCards();

    updateCartBadge();

    // ===== Auth-aware Navigation =====
    const currentUser = JSON.parse(localStorage.getItem("shopease_currentUser"));
    const loginBtn = document.getElementById("loginBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const userGreeting = document.getElementById("userGreeting");

    if (currentUser) {
        // User is logged in
        if (loginBtn) loginBtn.style.display = "none";
        if (userGreeting) {
            userGreeting.textContent = "Hi, " + currentUser.fullName.split(" ")[0];
            userGreeting.style.display = "inline";
        }
        if (logoutBtn) {
            logoutBtn.style.display = "inline";
            logoutBtn.addEventListener("click", function (e) {
                e.preventDefault();
                localStorage.removeItem("shopease_currentUser");
                window.location.reload();
            });
        }
    } else {
        // User is not logged in
        if (loginBtn) {
            loginBtn.addEventListener("click", function (e) {
                e.preventDefault();
                window.location.href = "login.html";
            });
        }
        if (logoutBtn) logoutBtn.style.display = "none";
        if (userGreeting) userGreeting.style.display = "none";
    }

    // Close modal on overlay click
    const modal = document.getElementById("productModal");
    if (modal) {
        modal.addEventListener("click", function (e) {
            if (e.target === modal) closeModal();
        });
    }

    // Close modal on Escape key
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeModal();
    });

    // Navigate to Admin page
    const adminBtn = document.getElementById("adminBtn");
    if (adminBtn) {
        adminBtn.addEventListener("click", function (e) {
            e.preventDefault();
            window.location.href = "admin.html";
        });
    }

    // Navigate to Cart / Checkout page
    const cartBtn = document.getElementById("cartBtn");
    if (cartBtn) {
        cartBtn.addEventListener("click", function (e) {
            e.preventDefault();
            window.location.href = "checkout.html";
        });
    }
});
