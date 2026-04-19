/* ============================================
   CAMPUSEATS - ADVANCED ANIMATIONS
   Flying add-to-cart, ripple, bounce, heart animation
   ============================================ */

// ========== 1. FLYING ANIMATION FOR ADD TO CART ==========
function createFlyingAnimation(clickedButton, dishImageSrc, dishName) {
    const buttonRect = clickedButton.getBoundingClientRect();
    const cartIcon = document.querySelector('.cart-link');
    
    if (!cartIcon) return;
    
    const cartRect = cartIcon.getBoundingClientRect();
    
    const flyingElement = document.createElement('div');
    flyingElement.className = 'flying-element';
    
    flyingElement.innerHTML = `
        <img src="${dishImageSrc}" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover; box-shadow: 0 5px 15px rgba(0,0,0,0.2);">
    `;
    
    flyingElement.style.position = 'fixed';
    flyingElement.style.left = buttonRect.left + buttonRect.width / 2 - 25 + 'px';
    flyingElement.style.top = buttonRect.top + buttonRect.height / 2 - 25 + 'px';
    flyingElement.style.width = '50px';
    flyingElement.style.height = '50px';
    flyingElement.style.zIndex = '10000';
    flyingElement.style.transition = 'all 0.6s cubic-bezier(0.2, 0.9, 0.4, 1.1)';
    
    document.body.appendChild(flyingElement);
    
    setTimeout(() => {
        flyingElement.style.left = cartRect.left + cartRect.width / 2 - 25 + 'px';
        flyingElement.style.top = cartRect.top + cartRect.height / 2 - 25 + 'px';
        flyingElement.style.transform = 'scale(0.3)';
        flyingElement.style.opacity = '0.5';
    }, 10);
    
    setTimeout(() => {
        flyingElement.remove();
        animateCartBounce();
    }, 600);
}

// ========== 2. CART COUNT BOUNCE EFFECT ==========
function animateCartBounce() {
    const cartCount = document.querySelector('.cart-count');
    const cartLink = document.querySelector('.cart-link');
    
    if (cartCount) {
        cartCount.classList.add('bounce');
        setTimeout(() => {
            cartCount.classList.remove('bounce');
        }, 400);
    }
    
    if (cartLink) {
        cartLink.classList.add('pulse');
        setTimeout(() => {
            cartLink.classList.remove('pulse');
        }, 400);
    }
}

// ========== 3. BUTTON RIPPLE EFFECT ==========
function createRippleEffect(event, element) {
    const ripple = document.createElement('span');
    
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
    ripple.style.pointerEvents = 'none';
    ripple.style.transform = 'scale(0)';
    ripple.style.transition = 'transform 0.6s ease, opacity 0.6s ease';
    
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.style.transform = 'scale(1)';
        ripple.style.opacity = '0';
    }, 10);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// ========== 4. HEART FAVORITE ANIMATION ==========
function toggleFavorite(heartElement, dishId) {
    let favorites = localStorage.getItem('campuseats_favorites');
    favorites = favorites ? JSON.parse(favorites) : [];
    
    const isFavorited = favorites.includes(dishId);
    
    if (isFavorited) {
        favorites = favorites.filter(id => id !== dishId);
        heartElement.classList.remove('active');
        showToastMessage('Removed from favorites');
        if (heartElement.querySelector('i')) {
            heartElement.querySelector('i').className = 'far fa-heart';
        }
    } else {
        favorites.push(dishId);
        heartElement.classList.add('active');
        showToastMessage('Added to favorites ❤️');
        if (heartElement.querySelector('i')) {
            heartElement.querySelector('i').className = 'fas fa-heart';
            heartElement.querySelector('i').style.color = '#ff6b6b';
        }
        
        heartElement.style.animation = 'none';
        setTimeout(() => {
            heartElement.style.animation = 'heartBeat 0.4s ease';
        }, 10);
        setTimeout(() => {
            heartElement.style.animation = '';
        }, 400);
    }
    
    localStorage.setItem('campuseats_favorites', JSON.stringify(favorites));
}

// ========== 5. ADD TO CART WITH FLYING ANIMATION ==========
function addToCartWithAnimation(button, dishId, dishName, dishPrice, dishImage) {
    createFlyingAnimation(button, dishImage, dishName);
    
    if (typeof window.addToCart === 'function') {
        window.addToCart(dishId, dishName, dishPrice, dishImage);
    }
    
    const originalHTML = button.innerHTML;
    button.innerHTML = '<span class="btn-text">Added!</span><span class="btn-icon">✅</span>';
    button.style.background = '#2A9D8F';
    
    setTimeout(() => {
        button.innerHTML = originalHTML;
        button.style.background = '';
    }, 1000);
}

// ========== 6. TOAST MESSAGE ==========
function showToastMessage(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        toast.innerHTML = '<i class="fas fa-info-circle"></i><span></span>';
        document.body.appendChild(toast);
    }
    
    const span = toast.querySelector('span');
    span.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// ========== 7. PAGE TRANSITION ==========
function initPageTransition() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.4s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    document.querySelectorAll('a').forEach(link => {
        if (link.href && link.href.startsWith(window.location.origin) && 
            !link.href.includes('login') && !link.href.includes('signup') &&
            !link.href.includes('logout')) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const targetUrl = this.href;
                document.body.style.opacity = '0';
                setTimeout(() => {
                    window.location.href = targetUrl;
                }, 300);
            });
        }
    });
}

// ========== 8. STAGGERED SCROLL REVEAL ==========
function initStaggeredReveal() {
    const elements = document.querySelectorAll('.stagger-reveal, .dish-card, .category-card, .step-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('revealed');
                }, index * 50);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    elements.forEach(el => observer.observe(el));
}

// ========== 9. ADD FAVORITE HEARTS TO DISHES ==========
function addFavoriteHeartsToDishes() {
    document.querySelectorAll('.dish-card').forEach((card, index) => {
        const orderBtn = card.querySelector('.order-btn');
        const dishId = orderBtn?.getAttribute('data-id');
        
        if (dishId && !card.querySelector('.favorite-heart')) {
            const heart = document.createElement('div');
            heart.className = 'favorite-heart';
            heart.innerHTML = '<i class="far fa-heart"></i>';
            heart.style.position = 'absolute';
            heart.style.top = '15px';
            heart.style.right = '15px';
            heart.style.background = 'white';
            heart.style.borderRadius = '50%';
            heart.style.width = '35px';
            heart.style.height = '35px';
            heart.style.display = 'flex';
            heart.style.alignItems = 'center';
            heart.style.justifyContent = 'center';
            heart.style.cursor = 'pointer';
            heart.style.zIndex = '10';
            heart.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
            heart.style.transition = 'all 0.3s ease';
            
            heart.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleFavorite(heart, dishId);
            });
            
            card.style.position = 'relative';
            card.appendChild(heart);
            
            let favorites = localStorage.getItem('campuseats_favorites');
            favorites = favorites ? JSON.parse(favorites) : [];
            if (favorites.includes(dishId)) {
                heart.classList.add('active');
                heart.querySelector('i').className = 'fas fa-heart';
                heart.querySelector('i').style.color = '#ff6b6b';
            }
        }
    });
}

// ========== 10. INITIALIZE ALL ANIMATIONS ==========
document.addEventListener('DOMContentLoaded', function() {
    initPageTransition();
    initStaggeredReveal();
    
    setTimeout(() => {
        addFavoriteHeartsToDishes();
    }, 500);
    
    const observer = new MutationObserver(() => {
        addFavoriteHeartsToDishes();
    });
    
    const menuGrid = document.getElementById('menuGrid') || document.getElementById('dishesGrid');
    if (menuGrid) {
        observer.observe(menuGrid, { childList: true, subtree: true });
    }
    
    document.querySelectorAll('.btn-primary, .btn-secondary, .order-btn, .auth-btn, .checkout-btn, .filter-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            createRippleEffect(e, this);
        });
    });
});

// Export functions
window.createFlyingAnimation = createFlyingAnimation;
window.animateCartBounce = animateCartBounce;
window.createRippleEffect = createRippleEffect;
window.toggleFavorite = toggleFavorite;
window.addToCartWithAnimation = addToCartWithAnimation;
window.showToastMessage = showToastMessage;
window.addFavoriteHeartsToDishes = addFavoriteHeartsToDishes;