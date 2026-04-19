/* ============================================
   CAMPUSEATS - CART MANAGEMENT
   Add to Cart, Remove, Update Quantity, Checkout, Queue Code
   With Authentication Integration
   ============================================ */

// Cart array to store items
let cart = [];

// Load cart from localStorage on page load
function loadCartFromStorage() {
    const storedCart = localStorage.getItem('campuseats_cart');
    if (storedCart) {
        cart = JSON.parse(storedCart);
    } else {
        cart = [];
    }
    updateCartDisplay();
    updateCartCountBadge();
}

// Save cart to localStorage
function saveCartToStorage() {
    localStorage.setItem('campuseats_cart', JSON.stringify(cart));
    updateCartCountBadge();
}

// Add item to cart
function addToCart(dishId, dishName, dishPrice, dishImage) {
    // Check ordering time restriction
    if (typeof window.isOrderingAllowed === 'function' && !window.isOrderingAllowed()) {
        if (typeof window.showOrderAlert === 'function') {
            window.showOrderAlert();
        }
        return false;
    }
    
    // Parse price (remove ₹ symbol)
    const priceValue = parseFloat(dishPrice.replace('₹', ''));
    
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.id === dishId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: dishId,
            name: dishName,
            price: priceValue,
            priceDisplay: dishPrice,
            image: dishImage,
            quantity: 1
        });
    }
    
    saveCartToStorage();
    updateCartCountBadge();
    showToast(`${dishName} added to cart!`);
    
    return true;
}

// Update cart display on cart page
function updateCartDisplay() {
    const cartContainer = document.getElementById('cartItemsContainer');
    const cartSummary = document.getElementById('cartSummary');
    const emptyMessage = document.getElementById('emptyCartMessage');
    
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        if (cartContainer) cartContainer.style.display = 'none';
        if (cartSummary) cartSummary.style.display = 'none';
        if (emptyMessage) emptyMessage.style.display = 'block';
        return;
    }
    
    if (cartContainer) cartContainer.style.display = 'block';
    if (cartSummary) cartSummary.style.display = 'block';
    if (emptyMessage) emptyMessage.style.display = 'none';
    
    // Render cart items
    cartContainer.innerHTML = '';
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image || 'https://via.placeholder.com/80x80?text=' + item.name}" alt="${item.name}" class="cart-item-image" onerror="this.src='https://via.placeholder.com/80x80?text=Food'">
            <div class="cart-item-details">
                <div class="cart-item-name">${escapeHtml(item.name)}</div>
                <div class="cart-item-price">${item.priceDisplay}</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn minus" data-index="${index}">-</button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn plus" data-index="${index}">+</button>
                </div>
            </div>
            <div class="cart-item-total">₹${itemTotal}</div>
            <button class="remove-item" data-index="${index}"><i class="fas fa-trash"></i></button>
        `;
        cartContainer.appendChild(cartItem);
    });
    
    // Add event listeners for quantity buttons and remove buttons
    document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
        btn.removeEventListener('click', handleMinusClick);
        btn.addEventListener('click', handleMinusClick);
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
        btn.removeEventListener('click', handlePlusClick);
        btn.addEventListener('click', handlePlusClick);
    });
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.removeEventListener('click', handleRemoveClick);
        btn.addEventListener('click', handleRemoveClick);
    });
    
    // Update summary
    updateCartSummary();
}

// Event handlers for cart actions
function handleMinusClick(e) {
    const btn = e.currentTarget;
    const index = parseInt(btn.getAttribute('data-index'));
    updateQuantity(index, -1);
}

function handlePlusClick(e) {
    const btn = e.currentTarget;
    const index = parseInt(btn.getAttribute('data-index'));
    updateQuantity(index, 1);
}

function handleRemoveClick(e) {
    const btn = e.currentTarget;
    const index = parseInt(btn.getAttribute('data-index'));
    removeFromCart(index);
}

// Escape HTML to prevent XSS
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Update quantity of an item
function updateQuantity(index, change) {
    if (cart[index]) {
        const newQuantity = cart[index].quantity + change;
        
        if (newQuantity <= 0) {
            removeFromCart(index);
        } else {
            cart[index].quantity = newQuantity;
            saveCartToStorage();
            updateCartDisplay();
        }
    }
}

// Remove item from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCartToStorage();
    updateCartDisplay();
    showToast('Item removed from cart');
}

// Clear entire cart
function clearCart() {
    if (confirm('Are you sure you want to clear your entire cart?')) {
        cart = [];
        saveCartToStorage();
        updateCartDisplay();
        showToast('Cart cleared');
    }
}

// Update cart summary (subtotal, total)
function updateCartSummary() {
    const cartSummary = document.getElementById('cartSummary');
    if (!cartSummary) return;
    
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    const deliveryFee = subtotal > 0 ? 20 : 0;
    const total = subtotal + deliveryFee;
    
    cartSummary.innerHTML = `
        <h3>Order Summary</h3>
        <div class="summary-row">
            <span>Subtotal</span>
            <span>₹${subtotal}</span>
        </div>
        <div class="summary-row">
            <span>Delivery Fee</span>
            <span>₹${deliveryFee}</span>
        </div>
        <div class="summary-row total">
            <span>Total</span>
            <span>₹${total}</span>
        </div>
        <button class="checkout-btn" onclick="openCheckoutModal()">Proceed to Checkout</button>
        <button class="clear-cart-btn" onclick="clearCart()">Clear Cart</button>
    `;
}

// Update cart count badge on navbar
function updateCartCountBadge() {
    const badges = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    badges.forEach(badge => {
        badge.textContent = totalItems;
        if (totalItems === 0) {
            badge.style.display = 'none';
        } else {
            badge.style.display = 'inline-block';
        }
    });
}

// Show toast notification
function showToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        toast.innerHTML = '<i class="fas fa-check-circle"></i><span></span>';
        document.body.appendChild(toast);
    }
    
    const span = toast.querySelector('span');
    const icon = toast.querySelector('i');
    icon.className = 'fas fa-check-circle';
    span.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// ========== AUTHENTICATION CHECK ==========
function checkAuthAndProceed() {
    if (typeof window.isLoggedIn === 'function' && !window.isLoggedIn()) {
        showToast('Please login to proceed to checkout');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return false;
    }
    return true;
}

// ========== CHECKOUT MODAL ==========
function openCheckoutModal() {
    // Check authentication first
    if (typeof window.isLoggedIn === 'function' && !window.isLoggedIn()) {
        showToast('Please login to proceed to checkout');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }
    
    // Check ordering time
    if (typeof window.isOrderingAllowed === 'function' && !window.isOrderingAllowed()) {
        if (typeof window.showOrderAlert === 'function') {
            window.showOrderAlert();
        }
        return;
    }
    
    if (cart.length === 0) {
        showToast('Your cart is empty!');
        return;
    }
    
    // Calculate total
    let subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + 20;
    
    const modal = document.getElementById('checkoutModal');
    const modalTotal = document.getElementById('modalTotalAmount');
    if (modalTotal) modalTotal.textContent = `₹${total}`;
    
    // Pre-fill delivery location from user profile if available
    if (typeof window.getCurrentUser === 'function') {
        const user = window.getCurrentUser();
        const deliverySelect = document.getElementById('deliveryLocation');
        if (deliverySelect && user && user.defaultAddress) {
            deliverySelect.value = user.defaultAddress;
        }
        
        // Pre-fill special instructions with address details
        const specialInstructions = document.getElementById('specialInstructions');
        if (specialInstructions && user && user.addressDetails) {
            specialInstructions.placeholder = `Delivery: ${user.addressDetails} (Optional)`;
        }
    }
    
    if (modal) modal.classList.add('show');
}

function closeCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    if (modal) modal.classList.remove('show');
}

// Generate unique queue code
function generateQueueCode() {
    const now = new Date();
    const date = now.getDate().toString().padStart(2, '0');
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    
    return `#CAMP${date}${month}${hours}${minutes}${seconds}${random}`;
}

// Place order
async function placeOrder(event) {
    if (event) event.preventDefault();
    
    // Re-check authentication
    if (typeof window.isLoggedIn === 'function' && !window.isLoggedIn()) {
        closeCheckoutModal();
        showToast('Please login to place order');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }
    
    const deliveryLocation = document.getElementById('deliveryLocation')?.value;
    const paymentMethod = document.getElementById('paymentMethod')?.value;
    const specialInstructions = document.getElementById('specialInstructions')?.value;
    
    if (!deliveryLocation || !paymentMethod) {
        showToast('Please fill all required fields');
        return;
    }
    
    // Check ordering time one more time
    if (typeof window.isOrderingAllowed === 'function' && !window.isOrderingAllowed()) {
        closeCheckoutModal();
        if (typeof window.showOrderAlert === 'function') {
            window.showOrderAlert();
        }
        return;
    }
    
    // Calculate order details
    let subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + 20;
    const queueCode = generateQueueCode();
    const orderTime = new Date().toLocaleTimeString();
    const orderDate = new Date().toLocaleDateString();
    
    // Get current user info
    let userName = 'Guest';
    let userEmail = 'guest@example.com';
    if (typeof window.getCurrentUser === 'function') {
        const user = window.getCurrentUser();
        if (user) {
            userName = user.fullname || 'User';
            userEmail = user.email || 'user@example.com';
        }
    }
    
    // Create order object for storage
    const orderDetails = {
        orderId: queueCode,
        date: orderDate,
        time: orderTime,
        customerName: userName,
        customerEmail: userEmail,
        items: [...cart],
        subtotal: subtotal,
        deliveryFee: 20,
        total: total,
        deliveryLocation: deliveryLocation,
        paymentMethod: paymentMethod,
        specialInstructions: specialInstructions,
        status: 'Preparing',
        timestamp: Date.now()
    };
    
    // Store order in localStorage for order history
    const existingOrders = localStorage.getItem('campuseats_orders');
    let orders = existingOrders ? JSON.parse(existingOrders) : [];
    orders.unshift(orderDetails);
    localStorage.setItem('campuseats_orders', JSON.stringify(orders));
    
    // Also store user-specific order reference
    const userOrdersKey = `campuseats_orders_${userEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
    let userOrders = localStorage.getItem(userOrdersKey);
    let userOrdersList = userOrders ? JSON.parse(userOrders) : [];
    userOrdersList.unshift(orderDetails);
    localStorage.setItem(userOrdersKey, JSON.stringify(userOrdersList));
    
    // Clear the cart
    cart = [];
    saveCartToStorage();
    updateCartDisplay();
    updateCartCountBadge();
    
    // Close checkout modal
    closeCheckoutModal();
    
    // Show success modal with queue code
    showSuccessOrderModal(queueCode, total, deliveryLocation);
}

function showSuccessOrderModal(queueCode, total, deliveryLocation) {
    const modal = document.getElementById('successOrderModal');
    const queueCodeElem = document.getElementById('queueCode');
    const orderSummaryElem = document.getElementById('orderSummaryText');
    
    if (queueCodeElem) queueCodeElem.textContent = queueCode;
    if (orderSummaryElem) {
        orderSummaryElem.innerHTML = `Your order of ₹${total} will be delivered to <strong>${escapeHtml(deliveryLocation)}</strong> within 15-20 minutes.`;
    }
    
    if (modal) modal.classList.add('show');
}

function closeSuccessModalAndRedirect() {
    const modal = document.getElementById('successOrderModal');
    if (modal) modal.classList.remove('show');
    window.location.href = 'menu.html';
}

// Update all cart badges (for when dark mode changes or page updates)
function updateAllCartBadges() {
    const storedCart = localStorage.getItem('campuseats_cart');
    const cartData = storedCart ? JSON.parse(storedCart) : [];
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);
    
    const badges = document.querySelectorAll('.cart-count');
    badges.forEach(badge => {
        badge.textContent = totalItems;
        if (totalItems === 0) {
            badge.style.display = 'none';
        } else {
            badge.style.display = 'inline-block';
        }
    });
}

// ========== EXPORT FUNCTIONS FOR GLOBAL USE ==========
window.addToCart = addToCart;
window.updateCartCountBadge = updateAllCartBadges;
window.openCheckoutModal = openCheckoutModal;
window.closeCheckoutModal = closeCheckoutModal;
window.placeOrder = placeOrder;
window.closeSuccessModalAndRedirect = closeSuccessModalAndRedirect;
window.clearCart = clearCart;
window.checkAuthAndProceed = checkAuthAndProceed;

// ========== INITIALIZE ==========
document.addEventListener('DOMContentLoaded', function() {
    loadCartFromStorage();
    
    // Setup checkout form submit
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.removeEventListener('submit', placeOrder);
        checkoutForm.addEventListener('submit', placeOrder);
    }
    
    // Close modal when clicking outside
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('show');
            }
        });
    });
    
    // Update cart badge periodically (for when cart changes in another tab)
    setInterval(() => {
        updateAllCartBadges();
    }, 2000);
});

console.log('Cart Management System Loaded with Authentication Support');