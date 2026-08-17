// CARDIFY - Shared Main JavaScript (Auth, Cart, & Navigation)

document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Auth State and UI
    initAuthUI();

    // 2. Initialize Cart State and UI
    initCartUI();

    // 3. Setup Mobile Menu
    initMobileMenu();

    // 4. Bind Category Redirection to Occasion Cards if present
    initCategoryCards();
});

// ==========================================
//        AUTHENTICATION SYSTEMS
// ==========================================

function initAuthUI() {
    const navBtnContainer = document.querySelector(".nav-btn") || document.querySelector(".nav-btn-container");
    if (!navBtnContainer) return;

    // Check if user is logged in
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (currentUser) {
        // User is logged in, show username and dropdown
        navBtnContainer.outerHTML = `
            <div class="user-profile-dropdown">
                <button class="nav-btn user-btn">Hi, ${currentUser.name} <i class="fa-solid fa-caret-down"></i></button>
                <div class="user-dropdown-menu">
                    <a href="index.html" onclick="logoutUser(event)"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</a>
                </div>
            </div>
        `;
    } else {
        // User is logged out, show Login button
        navBtnContainer.outerHTML = `
            <button class="nav-btn" onclick="window.location.href='auth.html'"><i class="fa-solid fa-user"></i> Login</button>
        `;
    }
}

function logoutUser(event) {
    if (event) event.preventDefault();
    localStorage.removeItem("currentUser");
    alert("You have been signed out successfully!");
    window.location.href = "index.html";
}

// ==========================================
//        SHOPPING CART SYSTEMS
// ==========================================
let cart = [];

function initCartUI() {
    // Load cart from localStorage
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }

    // Ensure Floating Cart Icon exists, if not, inject it
    if (!document.querySelector(".floating-cart")) {
        const floatingCartHTML = `
            <div class="floating-cart" onclick="openCartModal()">
                <i class="fa-solid fa-basket-shopping"></i>
                <span class="cart-count" id="cartCount">0</span>
            </div>
        `;
        document.body.insertAdjacentHTML("beforeend", floatingCartHTML);
    } else {
        // If it exists, bind open click
        const floatCart = document.querySelector(".floating-cart");
        floatCart.setAttribute("onclick", "openCartModal()");
    }

    // Inject Cart Modal & Success Modal if they do not exist
    if (!document.getElementById("cartModal")) {
        injectCartModals();
    }

    updateCartUI();
}

function injectCartModals() {
    const cartModalHTML = `
    <!-- Checkout/Cart Modal -->
    <div class="modal fade" id="cartModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content" style="background:#18181b; border: 1px solid rgba(197, 56, 133, 0.3); color:#fff;">
          <div class="modal-header" style="border-bottom: 1px solid #27272a;">
            <h5 class="modal-title" style="color: #ff6db5; font-weight:700;"><i class="fa-solid fa-cart-shopping"></i> Shopping Cart</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            
            <div class="step-indicator" style="background: #27272a; padding: 12px; border-radius: 12px; margin-bottom: 25px;">
              <span class="step-dot active" id="dot1" style="color: #ff6db5;">1. Cart Items</span>
              <span class="step-dot" id="dot2" style="color: #999;">2. Shipping Info</span>
              <span class="step-dot" id="dot3" style="color: #999;">3. Payment Option</span>
            </div>

            <!-- STEP 1: Cart Items -->
            <div id="checkoutStep1">
              <div id="cartItemsContainer"></div>
              <hr style="background-color:#27272a; border-color:#27272a;">
              <div class="d-flex justify-content-between mb-3">
                <h5>Total Amount:</h5>
                <h5 style="color: #ff6db5; font-weight:700;" id="cartTotalDisplay">RS. 0</h5>
              </div>
              <button class="buy-btn w-100 py-2 mt-2" onclick="goToStep(2)" style="background:#c53885; border-radius:30px; height:48px;">Proceed to Shipping Details</button>
            </div>

            <!-- STEP 2: Shipping Form -->
            <div id="checkoutStep2" style="display: none;">
              <h5 class="mb-3" style="color: #ff6db5;">Shipping Address Form</h5>
              <form id="shippingForm" onsubmit="event.preventDefault(); goToStep(3);">
                <div class="mb-3">
                  <label class="form-label" style="color:#aaa; font-size:14px;">Full Name</label>
                  <input type="text" class="form-control bg-dark border-secondary text-white" id="uName" required placeholder="Enter full name">
                </div>
                <div class="mb-3">
                  <label class="form-label" style="color:#aaa; font-size:14px;">Email Address</label>
                  <input type="email" class="form-control bg-dark border-secondary text-white" id="uEmail" required placeholder="name@example.com">
                </div>
                <div class="mb-3">
                  <label class="form-label" style="color:#aaa; font-size:14px;">Contact Number</label>
                  <input type="tel" class="form-control bg-dark border-secondary text-white" id="uContact" required placeholder="e.g. 03XXXXXXXXX">
                </div>
                <div class="mb-3">
                  <label class="form-label" style="color:#aaa; font-size:14px;">Delivery Address</label>
                  <textarea class="form-control bg-dark border-secondary text-white" id="uAddress" rows="2" required placeholder="Complete address"></textarea>
                </div>
                <div class="d-flex gap-2">
                  <button type="button" class="btn btn-secondary w-50" onclick="goToStep(1)" style="border-radius:30px; height:48px;">Back</button>
                  <button type="submit" class="buy-btn w-50" style="background:#c53885; border-radius:30px; height:48px;">Next: Payment Details</button>
                </div>
              </form>
            </div>

            <!-- STEP 3: Payment Options -->
            <div id="checkoutStep3" style="display: none;">
              <h5 class="mb-3" style="color: #ff6db5;">Choose Payment Option</h5>
              <form id="paymentForm" onsubmit="event.preventDefault(); confirmFinalOrder();">
                
                <label class="payment-option w-100" style="border: 1px solid #3f3f46; border-radius: 12px; padding: 15px; margin-bottom: 12px; cursor: pointer; display: flex; align-items: center; gap: 15px; background:#18181b;">
                  <input type="radio" name="paymentType" value="Cash on Delivery" checked style="accent-color:#c53885;">
                  <div>
                    <strong class="d-block text-white"><i class="fa-solid fa-hand-holding-dollar" style="color:#ff6db5;"></i> Cash On Delivery (COD)</strong>
                    <small style="color:#a1a1aa;">Pay with cash when the card is delivered.</small>
                  </div>
                </label>

                <label class="payment-option w-100" style="border: 1px solid #3f3f46; border-radius: 12px; padding: 15px; margin-bottom: 12px; cursor: pointer; display: flex; align-items: center; gap: 15px; background:#18181b;">
                  <input type="radio" name="paymentType" value="EasyPaisa" style="accent-color:#c53885;">
                  <div>
                    <strong class="d-block text-white"><i class="fa-solid fa-mobile-screen" style="color:#ff6db5;"></i> EasyPaisa Wallet</strong>
                    <small style="color:#a1a1aa;">Transfer instantly using your mobile account.</small>
                  </div>
                </label>

                <label class="payment-option w-100" style="border: 1px solid #3f3f46; border-radius: 12px; padding: 15px; margin-bottom: 12px; cursor: pointer; display: flex; align-items: center; gap: 15px; background:#18181b;">
                  <input type="radio" name="paymentType" value="JazzCash" style="accent-color:#c53885;">
                  <div>
                    <strong class="d-block text-white"><i class="fa-solid fa-money-bill-wave" style="color:#ff6db5;"></i> JazzCash Account</strong>
                    <small style="color:#a1a1aa;">Pay securely from your registered active app.</small>
                  </div>
                </label>

                <label class="payment-option w-100" style="border: 1px solid #3f3f46; border-radius: 12px; padding: 15px; margin-bottom: 12px; cursor: pointer; display: flex; align-items: center; gap: 15px; background:#18181b;">
                  <input type="radio" name="paymentType" value="Credit Card" style="accent-color:#c53885;">
                  <div>
                    <strong class="d-block text-white"><i class="fa-solid fa-credit-card" style="color:#ff6db5;"></i> Credit / Debit Card</strong>
                    <small style="color:#a1a1aa;">Supports Visa, MasterCard, and UnionPay.</small>
                  </div>
                </label>

                <div class="d-flex gap-2 mt-4">
                  <button type="button" class="btn btn-secondary w-50" onclick="goToStep(2)" style="border-radius:30px; height:48px;">Back</button>
                  <button type="submit" class="buy-btn w-50" style="background:#c53885; border-radius:30px; height:48px;">Confirm & Place Order</button>
                </div>
              </form>
            </div>

          </div>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div class="modal fade" id="confirmModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content text-center p-4" style="background:#18181b; border: 1px solid rgba(197, 56, 133, 0.3); color:#fff; border-radius:20px;">
          <h3 style="color:#ff6db5; font-weight:700;"><i class="fa-solid fa-circle-check"></i> Order Confirmed!</h3>
          <p id="successMessage" class="my-3" style="color:#ccc;"></p>
          <button class="btn btn-secondary mt-2 w-100" data-bs-dismiss="modal" style="height:45px; border-radius:30px; background:#c53885; border:none;">Excellent, OK</button>
        </div>
      </div>
    </div>
    `;
    document.body.insertAdjacentHTML("beforeend", cartModalHTML);
}

function openCartModal() {
    const modalEl = document.getElementById("cartModal");
    const cartModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    cartModal.show();
}

function addToCart(title, price, img) {
    const item = { title, price, img };
    cart.push(item);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartUI();
    
    // Auto show modal
    openCartModal();
}

function directAddToCart(btn) {
    // Utility for buttons inside cards with attributes
    let card = btn.closest(".card");
    if (!card) {
        // Maybe gallery card
        card = btn.closest(".card-item");
        if (card) {
            const title = card.querySelector("h3").innerText + " Card";
            const price = 500;
            const img = card.querySelector("img").getAttribute("src");
            addToCart(title, price, img);
            return;
        }
    }
    if (card) {
        const title = card.getAttribute("data-title") || card.querySelector(".card-title").innerText;
        const price = parseInt(card.getAttribute("data-price") || card.querySelector(".card-price").innerText.replace(/[^0-9]/g, ''));
        const img = card.getAttribute("data-img") || card.querySelector("img").getAttribute("src");
        addToCart(title, price, img);
    }
}

function updateCartUI() {
    const countEl = document.getElementById("cartCount");
    if (countEl) countEl.innerText = cart.length;

    const container = document.getElementById("cartItemsContainer");
    if (!container) return;

    container.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = `<p class="text-muted text-center my-4">Your cart is currently empty!</p>`;
        document.getElementById("cartTotalDisplay").innerText = "RS. 0";
        return;
    }

    cart.forEach((item, i) => {
        total += item.price;
        container.innerHTML += `
          <div class="d-flex align-items-center justify-content-between border-bottom border-secondary py-3">
            <img src="${item.img}" style="width:55px; height:55px; object-fit:cover; border-radius:8px; border: 1px solid #333;">
            <div class="flex-grow-1 ms-3 text-start">
              <h6 class="mb-0 text-white">${item.title}</h6>
              <small style="color: #ff6db5; font-weight:600;">RS. ${item.price}</small>
            </div>
            <button class="btn btn-sm text-danger" onclick="removeFromCart(${i})"><i class="fa-solid fa-trash"></i></button>
          </div>
        `;
    });
    document.getElementById("cartTotalDisplay").innerText = "RS. " + total;
}

function removeFromCart(i) {
    cart.splice(i, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartUI();
}

function goToStep(stepNum) {
    if (stepNum === 2 && cart.length === 0) {
        alert("Please add items to your shopping cart first!");
        return;
    }
    
    document.getElementById("checkoutStep1").style.display = "none";
    document.getElementById("checkoutStep2").style.display = "none";
    document.getElementById("checkoutStep3").style.display = "none";
    
    document.getElementById("dot1").classList.remove("active");
    document.getElementById("dot2").classList.remove("active");
    document.getElementById("dot3").classList.remove("active");
    
    document.getElementById("dot1").style.color = "#999";
    document.getElementById("dot2").style.color = "#999";
    document.getElementById("dot3").style.color = "#999";

    document.getElementById("checkoutStep" + stepNum).style.display = "block";
    const activeDot = document.getElementById("dot" + stepNum);
    activeDot.classList.add("active");
    activeDot.style.color = "#ff6db5";
    
    // Autofill shipping address if user is logged in
    if (stepNum === 2) {
        const currentUser = JSON.parse(localStorage.getItem("currentUser"));
        if (currentUser) {
            document.getElementById("uName").value = currentUser.name || "";
            document.getElementById("uEmail").value = currentUser.email || "";
        }
    }
}

function confirmFinalOrder() {
    const name = document.getElementById("uName").value;
    const paymentMethod = document.querySelector('input[name="paymentType"]:checked').value;
    
    // Hide Cart Modal
    const cartModalElement = document.getElementById('cartModal');
    const cartModal = bootstrap.Modal.getInstance(cartModalElement);
    if (cartModal) cartModal.hide();

    // Show confirmation modal
    document.getElementById("successMessage").innerHTML = `
        Dear <strong>${name}</strong>, your order for <strong>${cart.length} card(s)</strong> has been placed successfully.<br><br>
        <strong>Payment Method:</strong> ${paymentMethod}<br>
        We will process the delivery immediately!
    `;

    // Clear cart
    cart = [];
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartUI();

    // Reset Forms
    document.getElementById("shippingForm").reset();
    goToStep(1); 

    // Show Confirmation Modal
    const confirmModalElement = document.getElementById('confirmModal');
    const confirmModal = new bootstrap.Modal(confirmModalElement);
    confirmModal.show();
}

// ==========================================
//        NAVIGATION & MOBILE MENUS
// ==========================================

function initMobileMenu() {
    const menuBtn = document.getElementById("menuBtn");
    const navMenu = document.querySelector(".nav-menu");

    if (menuBtn && navMenu) {
        menuBtn.addEventListener("click", () => {
            navMenu.classList.toggle("active");
        });
    }
}

function initCategoryCards() {
    const categories = ['birthday.html', 'anniversary.html', 'wedding.html', 'friendship.html', 'eid.html', 'special.html'];
    categories.forEach(id => {
        // Find category cards by ID or class or structure
        const els = document.querySelectorAll(`.category-card`);
        els.forEach(el => {
            // If the element innerHTML contains the name, check and bind redirection
            const heading = el.querySelector("h5");
            if (heading) {
                const name = heading.innerText.toLowerCase();
                if (id.startsWith(name)) {
                    el.onclick = () => { window.location.href = id; };
                }
            }
        });
    });
}
