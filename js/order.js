/* ============================================
   CAMPUSEATS - ORDER MANAGEMENT
   Time Restrictions, Menu Filtering, Cart Integration
   ============================================ */

// Add this function at the top of order.js
function handleOrderWithAnimation(btn, dishId, dishName, dishPrice, dishImage) {
    if (typeof window.addToCartWithAnimation === 'function') {
        window.addToCartWithAnimation(btn, dishId, dishName, dishPrice, dishImage);
    } else if (typeof window.addToCart === 'function') {
        window.addToCart(dishId, dishName, dishPrice, dishImage);
        // Basic button animation
        btn.innerHTML = '<span class="btn-text">Added!</span><span class="btn-icon">✅</span>';
        btn.style.background = '#2A9D8F';
        setTimeout(() => {
            btn.innerHTML = '<span class="btn-text">Add to Cart</span><span class="btn-icon">🛒</span>';
            btn.style.background = '';
        }, 1000);
    }
}

// Then replace the existing handleMenuOrderClick function with:
function handleMenuOrderClick(e) {
    e.stopPropagation();
    
    if (!isOrderingAllowed()) {
        showOrderAlert();
        return;
    }
    
    const btn = e.currentTarget;
    const dishId = parseInt(btn.getAttribute('data-id'));
    const dishName = btn.getAttribute('data-name');
    const dishPrice = btn.getAttribute('data-price');
    const dishImage = btn.getAttribute('data-image');
    
    handleOrderWithAnimation(btn, dishId, dishName, dishPrice, dishImage);
}

document.addEventListener('DOMContentLoaded', function() {
    
    // ========== ORDER TIME RESTRICTION ==========
    function isOrderingAllowed() {
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        
        const startHour = 8;
        const startMinute = 0;
        const endHour = 22;
        const endMinute = 0;
        
        const currentTotalMinutes = currentHour * 60 + currentMinute;
        const startTotalMinutes = startHour * 60 + startMinute;
        const endTotalMinutes = endHour * 60 + endMinute;
        
        return currentTotalMinutes >= startTotalMinutes && currentTotalMinutes < endTotalMinutes;
    }
    
    function getCurrentTimeStatus() {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedHour = hours % 12 || 12;
        const formattedMinutes = minutes.toString().padStart(2, '0');
        
        return {
            allowed: isOrderingAllowed(),
            timeString: `${formattedHour}:${formattedMinutes} ${ampm}`,
            hours: hours,
            minutes: minutes
        };
    }
    
    function showOrderAlert() {
        let alertModal = document.getElementById('orderAlert');
        
        if (!alertModal) {
            alertModal = document.createElement('div');
            alertModal.id = 'orderAlert';
            alertModal.className = 'order-alert';
            alertModal.innerHTML = `
                <div class="alert-content">
                    <i class="fas fa-clock"></i>
                    <h3>Ordering Currently Closed</h3>
                    <p id="alertMessage">Food orders are accepted only between 8:00 AM and 10:00 PM</p>
                    <button onclick="closeAlert()">OK</button>
                </div>
            `;
            document.body.appendChild(alertModal);
        }
        
        const status = getCurrentTimeStatus();
        const messageElem = document.getElementById('alertMessage');
        if (messageElem) {
            messageElem.innerHTML = `Food orders are accepted only between 8:00 AM and 10:00 PM.<br><br>Current time: ${status.timeString}<br>Please try again during operating hours.`;
        }
        
        alertModal.classList.add('show');
    }
    
    window.closeAlert = function() {
        const alertModal = document.getElementById('orderAlert');
        if (alertModal) {
            alertModal.classList.remove('show');
        }
    };
    
    function updateOrderButtonsState() {
        const allowed = isOrderingAllowed();
        const orderBtns = document.querySelectorAll('.order-btn');
        
        orderBtns.forEach(btn => {
            if (!allowed) {
                btn.disabled = true;
                btn.classList.add('disabled');
                btn.title = 'Orders available only between 8 AM - 10 PM';
            } else {
                btn.disabled = false;
                btn.classList.remove('disabled');
                btn.title = 'Click to order';
            }
        });
    }
    
    // ========== MENU DATA (YOUR EXISTING ITEMS - UNCHANGED) ==========
    const menuItems = [
        { id: 1, name: 'Maharaja Dosa', price: '₹89', rating: 4.8, category: 'Breakfast', type: 'veg', image: 'images/dosa.jpg' },
        { id: 2, name: 'Idli Sambhar', price: '₹69', rating: 4.7, category: 'Breakfast', type: 'veg', image: 'images/idli.jpg' },
        { id: 3, name: 'Set Dosa', price: '₹59', rating: 4.6, category: 'Breakfast', type: 'veg', image: 'images/set dosa.jpg' },
        { id: 4, name: 'Chicken Biryani', price: '₹199', rating: 4.9, category: 'Lunch', type: 'nonveg', image: 'images/biryani.jpg' },
        { id: 5, name: 'Veg Biryani', price: '₹149', rating: 4.7, category: 'Lunch', type: 'veg', image: 'images/veg biryani.jpg' },
        { id: 6, name: 'Paneer Butter Masala', price: '₹179', rating: 4.8, category: 'Lunch', type: 'veg', image: 'images/paneer.jpg' },
        { id: 7, name: 'Butter Chicken', price: '₹229', rating: 4.9, category: 'Lunch', type: 'nonveg', image: 'images/butter chicken.jpg' },
        { id: 8, name: 'Crispy Samosa', price: '₹49', rating: 4.5, category: 'Snacks', type: 'veg', image: 'images/samosa.jpg' },
        { id: 9, name: 'Veg Noodles', price: '₹129', rating: 4.6, category: 'Snacks', type: 'veg', image: 'images/noodles.jpg' },
        { id: 10, name: 'Campus Burger', price: '₹99', rating: 4.6, category: 'Snacks', type: 'veg', image: 'images/burger.jpg' },
        { id: 11, name: 'Margherita Pizza', price: '₹249', rating: 4.7, category: 'Dinner', type: 'veg', image: 'images/pizza.jpg' },
        { id: 12, name: 'Chicken Pizza', price: '₹299', rating: 4.8, category: 'Dinner', type: 'nonveg', image: 'images/chicken pizza.jpg' },
        { id: 13, name: 'Hot Cutting Chai', price: '₹20', rating: 4.9, category: 'Beverages', type: 'beverages', image: 'images/chai.jpg' },
        { id: 14, name: 'Cold Coffee', price: '₹79', rating: 4.7, category: 'Beverages', type: 'beverages', image: 'images/cold coffee.jpg' },
        { id: 15, name: 'Fresh Lime Soda', price: '₹49', rating: 4.5, category: 'Beverages', type: 'beverages', image: 'images/lime soda.jpg' },
        { id: 16, name: 'Gulab Jamun', price: '₹69', rating: 4.8, category: 'Desserts', type: 'veg', image: 'images/sweet.jpg' },
        { id: 17, name: 'Ice Cream', price: '₹59', rating: 4.7, category: 'Desserts', type: 'veg', image: 'images/ice cream.jpg' }
    ];
    
    function populateMenuGrid(filter = 'all') {
        const menuGrid = document.getElementById('menuGrid');
        if (!menuGrid) return;
        
        let filteredItems = menuItems;
        
        if (filter === 'veg') {
            filteredItems = menuItems.filter(item => item.type === 'veg');
        } else if (filter === 'nonveg') {
            filteredItems = menuItems.filter(item => item.type === 'nonveg');
        } else if (filter === 'beverages') {
            filteredItems = menuItems.filter(item => item.type === 'beverages');
        }
        
        menuGrid.innerHTML = '';
        
        filteredItems.forEach(item => {
            const card = document.createElement('div');
            card.className = 'dish-card scroll-reveal';
            card.setAttribute('data-type', item.type);
            card.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="dish-image" onerror="this.src='https://via.placeholder.com/300x200?text=${item.name}'">
                <div class="dish-info">
                    <h3 class="dish-name">${item.name}</h3>
                    <div class="dish-rating">${'★'.repeat(Math.floor(item.rating))} ${item.rating}</div>
                    <div class="dish-price">${item.price}</div>
                    <button class="order-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-image="${item.image}">
                        Add to Cart 🛒
                    </button>
                </div>
            `;
            menuGrid.appendChild(card);
        });
        
        attachMenuOrderListeners();
        updateOrderButtonsState();
        
        // Scroll reveal observer
        const newCards = document.querySelectorAll('.scroll-reveal');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        
        newCards.forEach(card => observer.observe(card));
    }
    
    function attachMenuOrderListeners() {
        const orderBtns = document.querySelectorAll('.order-btn');
        orderBtns.forEach(btn => {
            btn.removeEventListener('click', handleMenuOrderClick);
            btn.addEventListener('click', handleMenuOrderClick);
        });
    }
    
    function handleMenuOrderClick(e) {
        e.stopPropagation();
        
        if (!isOrderingAllowed()) {
            showOrderAlert();
            return;
        }
        
        const btn = e.currentTarget;
        const dishId = parseInt(btn.getAttribute('data-id'));
        const dishName = btn.getAttribute('data-name');
        const dishPrice = btn.getAttribute('data-price');
        const dishImage = btn.getAttribute('data-image');
        
        // Call global addToCart function from cart.js
        if (typeof window.addToCart === 'function') {
            window.addToCart(dishId, dishName, dishPrice, dishImage);
        } else {
            console.error('addToCart function not found');
            showToast(`${dishName} added!`);
        }
        
        // Button animation
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
        }, 200);
    }
    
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
        span.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    }
    
    function setupFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                const filter = this.getAttribute('data-filter');
                populateMenuGrid(filter);
            });
        });
    }
    
    function checkTimeAndWarn() {
        const allowed = isOrderingAllowed();
        const status = getCurrentTimeStatus();
        
        if (!allowed && window.location.pathname.includes('menu.html')) {
            const menuSection = document.querySelector('.menu-section');
            if (menuSection && !document.getElementById('timeWarning')) {
                const warning = document.createElement('div');
                warning.id = 'timeWarning';
                warning.style.background = '#ff6b6b';
                warning.style.color = 'white';
                warning.style.padding = '12px';
                warning.style.textAlign = 'center';
                warning.style.borderRadius = '10px';
                warning.style.margin = '20px auto';
                warning.style.maxWidth = '600px';
                warning.innerHTML = `⚠️ Currently closed (${status.timeString}). Orders accepted 8:00 AM - 10:00 PM`;
                menuSection.insertBefore(warning, menuSection.firstChild);
            }
        }
    }
    
    // Initialize menu page
    if (document.getElementById('menuGrid')) {
        populateMenuGrid('all');
        setupFilters();
        checkTimeAndWarn();
    }
    
    // Update cart badge on all pages
    if (typeof window.updateCartCountBadge === 'function') {
        window.updateCartCountBadge();
    }
    
    // Update button states periodically
    setInterval(() => {
        updateOrderButtonsState();
        if (typeof window.updateCartCountBadge === 'function') {
            window.updateCartCountBadge();
        }
        
        const status = getCurrentTimeStatus();
        const timeWarning = document.getElementById('timeWarning');
        
        if (timeWarning && !status.allowed) {
            timeWarning.innerHTML = `⚠️ Currently closed (${status.timeString}). Orders accepted 8:00 AM - 10:00 PM`;
            timeWarning.style.display = 'block';
        } else if (timeWarning && status.allowed) {
            timeWarning.style.display = 'none';
        }
    }, 60000);
    
    // Export functions
    window.isOrderingAllowed = isOrderingAllowed;
    window.showOrderAlert = showOrderAlert;
    window.getCurrentTimeStatus = getCurrentTimeStatus;
    
    console.log('Order Management System Loaded. Operating Hours: 8:00 AM - 10:00 PM');
});