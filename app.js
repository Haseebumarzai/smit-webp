// Shared JavaScript for Sarfaraz Mehendi E-Commerce (Multi-Page Cart Sync)

// Mobile Navigation Toggle
const mobileToggleBtn = document.getElementById('mobile-toggle-btn');
const mobileNav = document.getElementById('mobile-nav');

if (mobileToggleBtn && mobileNav) {
    mobileToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        mobileNav.classList.toggle('active');
        const icon = mobileToggleBtn.querySelector('i');
        if (icon.classList.contains('fa-bars')) {
            icon.classList.replace('fa-bars', 'fa-xmark');
        } else {
            icon.classList.replace('fa-xmark', 'fa-bars');
        }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!mobileNav.contains(e.target) && e.target !== mobileToggleBtn) {
            mobileNav.classList.remove('active');
            const icon = mobileToggleBtn.querySelector('i');
            if (icon) icon.classList.replace('fa-xmark', 'fa-bars');
        }
    });
}

// Storage / Stain Guide Tab Switching
const btnPre = document.getElementById('btn-pre');
const btnPost = document.getElementById('btn-post');
const preHenna = document.getElementById('pre-henna');
const postHenna = document.getElementById('post-henna');

if (btnPre && btnPost && preHenna && postHenna) {
    btnPre.addEventListener('click', () => {
        btnPre.classList.add('active');
        btnPost.classList.remove('active');
        preHenna.classList.remove('hidden');
        postHenna.classList.add('hidden');
    });

    btnPost.addEventListener('click', () => {
        btnPost.classList.add('active');
        btnPre.classList.remove('active');
        postHenna.classList.remove('hidden');
        preHenna.classList.add('hidden');
    });
}

// Shopping Cart Drawer Management
const cartBtn = document.getElementById('cart-btn');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');

function openCart() {
    if (cartDrawer && cartOverlay) {
        cartDrawer.classList.add('active');
        cartOverlay.classList.add('active');
    }
}

function closeCart() {
    if (cartDrawer && cartOverlay) {
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
    }
}

if (cartBtn) cartBtn.addEventListener('click', openCart);
if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

// Cart State Logic & Sync
let cart = JSON.parse(localStorage.getItem('sarfaraz_cart')) || [];

const cartCountDisplay = document.getElementById('cart-count');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartSubtotalDisplay = document.getElementById('cart-subtotal');

function saveCart() {
    localStorage.setItem('sarfaraz_cart', JSON.stringify(cart));
}

function renderCart() {
    let totalItems = 0;
    let subtotal = 0;

    // Sum totals regardless of whether container exists on current page
    cart.forEach(item => {
        totalItems += item.qty;
        subtotal += item.price * item.qty;
    });

    // Update Header Bag Count
    if (cartCountDisplay) {
        cartCountDisplay.textContent = totalItems;
    }

    if (!cartItemsContainer || !cartSubtotalDisplay) return;

    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-message">Your shopping bag is empty.</p>';
        cartSubtotalDisplay.textContent = 'Rs. 0';
        saveCart();
        return;
    }

    cart.forEach(item => {
        const cartItemHTML = `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <p class="cart-item-price">Rs. ${item.price.toLocaleString()}</p>
                    <div class="cart-item-qty">
                        <button onclick="updateQty(${item.id}, -1)">-</button>
                        <span>${item.qty}</span>
                        <button onclick="updateQty(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-item-btn" onclick="removeFromCart(${item.id})">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
        `;
        cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
    });

    cartSubtotalDisplay.textContent = `Rs. ${subtotal.toLocaleString()}`;
    saveCart();
}

window.updateQty = function(id, delta) {
    const item = cart.find(p => p.id === id);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            cart = cart.filter(p => p.id !== id);
        }
        renderCart();
    }
};

window.removeFromCart = function(id) {
    cart = cart.filter(p => p.id !== id);
    renderCart();
};

window.addToCart = function(id, name, price, img) {
    const existing = cart.find(p => p.id === id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id, name, price, img, qty: 1 });
    }
    renderCart();
    openCart();
};

// Bind product card Add-to-Bag buttons dynamically (handles dynamically filterable products as well)
function bindQuickAddButtons() {
    document.querySelectorAll('.product-card').forEach(card => {
        const addBtn = card.querySelector('.quick-add-btn');
        if (addBtn && !addBtn.getAttribute('data-bound')) {
            addBtn.setAttribute('data-bound', 'true');
            addBtn.addEventListener('click', () => {
                const id = parseInt(card.getAttribute('data-id'), 10);
                const name = card.getAttribute('data-name');
                const price = parseInt(card.getAttribute('data-price'), 10);
                const img = card.querySelector('img').src;
                addToCart(id, name, price, img);
            });
        }
    });
}

// Checkout via WhatsApp
const checkoutBtn = document.getElementById('checkout-btn');
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }

        let orderList = '';
        let grandTotal = 0;
        cart.forEach((item, index) => {
            const lineTotal = item.price * item.qty;
            grandTotal += lineTotal;
            orderList += `${index + 1}. ${item.name} (Qty: ${item.qty}) - Rs. ${lineTotal.toLocaleString()}\n`;
        });

        const waMessage = `Salam Sarfaraz Mehendi Products, I would like to place an order:\n\n${orderList}\nSubtotal: Rs. ${grandTotal.toLocaleString()}\n\nPlease verify availability and dispatch details.`;
        const encodedText = encodeURIComponent(waMessage);

        window.open(`https://wa.me/923001234567?text=${encodedText}`, '_blank');
    });
}

// Shop Page Filtering & Search logic (only runs when on shop page)
const filterBtns = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('search-input');

if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.getAttribute('data-filter');

            document.querySelectorAll('.product-card').forEach(card => {
                const cardCat = card.getAttribute('data-category');
                if (category === 'all' || cardCat === category) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

if (searchInput) {
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase().trim();
        document.querySelectorAll('.product-card').forEach(card => {
            const title = card.querySelector('.product-title').textContent.toLowerCase();
            if (title.includes(query)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

// Bulk Inquiry Form submission
const directForm = document.getElementById('direct-order-form');
if (directForm) {
    directForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('order-name').value;
        const phone = document.getElementById('order-phone').value;
        const details = document.getElementById('order-details').value;

        const msg = `Salam Sarfaraz Mehendi, I am looking for a wholesale/bulk inquiry:\n- Name: ${name}\n- Contact: ${phone}\n- Requirements: ${details}`;
        const encoded = encodeURIComponent(msg);

        window.open(`https://wa.me/923001234567?text=${encoded}`, '_blank');
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    bindQuickAddButtons();
    renderCart();
});

// Fallback in case DOMContentLoaded fired before script load
bindQuickAddButtons();
renderCart();
