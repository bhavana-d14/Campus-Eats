/* ============================================
   CAMPUSEATS - MAIN JAVASCRIPT
   Navigation, Carousel, Scroll Animations, Categories
   ============================================ */

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    
    // ========== MOBILE NAVIGATION TOGGLE ==========
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            // Change icon
            const icon = hamburger.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
    
    // Close mobile menu when clicking on a link
    const navItems = document.querySelectorAll('.nav-links a');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (navLinks) {
                navLinks.classList.remove('active');
                const icon = hamburger?.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        });
    });
    
    // ========== NAVBAR SCROLL EFFECT ==========
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // ========== FEATURED DISHES POPULATION ==========
    const dishesGrid = document.getElementById('dishesGrid');
    
    const featuredDishes = [
        { name: 'Masala Dosa', price: '₹89', rating: 4.8, image: 'images/dosa.jpg', type: 'veg' },
        { name: 'Chicken Biryani', price: '₹199', rating: 4.9, image: 'images/biryani.jpg', type: 'nonveg' },
        { name: 'Veg Noodles', price: '₹129', rating: 4.6, image: 'images/noodles.jpg', type: 'veg' },
        { name: 'Margherita Pizza', price: '₹249', rating: 4.7, image: 'images/pizza.jpg', type: 'veg' },
        { name: 'Crispy Samosa', price: '₹49', rating: 4.5, image: 'images/samosa.jpg', type: 'veg' },
        { name: 'Paneer Butter Masala', price: '₹179', rating: 4.8, image: 'images/paneer.jpg', type: 'veg' },
        { name: 'Campus Burger', price: '₹99', rating: 4.6, image: 'images/burger.jpg', type: 'veg' },
        { name: 'Hot Cutting Chai', price: '₹20', rating: 4.9, image: 'images/chai.jpg', type: 'beverages' }
    ];
    
    function populateFeaturedDishes() {
        if (!dishesGrid) return;
        
        dishesGrid.innerHTML = '';
        featuredDishes.forEach(dish => {
            const card = document.createElement('div');
            card.className = 'dish-card scroll-reveal';
            card.innerHTML = `
                <img src="${dish.image}" alt="${dish.name}" class="dish-image" onerror="this.src='https://via.placeholder.com/300x200?text=${dish.name}'">
                <div class="dish-info">
                    <h3 class="dish-name">${dish.name}</h3>
                    <div class="dish-rating">${'★'.repeat(Math.floor(dish.rating))} ${dish.rating}</div>
                    <div class="dish-price">${dish.price}</div>
                    <button class="order-btn" data-dish="${dish.name}" data-price="${dish.price}">Order Now</button>
                </div>
            `;
            dishesGrid.appendChild(card);
        });
        
        // Re-attach order button listeners
        attachOrderListeners();
    }
    
    function attachOrderListeners() {
        const orderBtns = document.querySelectorAll('.order-btn');
        orderBtns.forEach(btn => {
            btn.removeEventListener('click', handleOrderClick);
            btn.addEventListener('click', handleOrderClick);
        });
    }
    
    function handleOrderClick(e) {
        e.stopPropagation();
        const btn = e.currentTarget;
        const dishName = btn.getAttribute('data-dish');
        const dishPrice = btn.getAttribute('data-price');
        
        // Check if order time is allowed (function from order.js)
        if (typeof window.isOrderingAllowed === 'function') {
            if (!window.isOrderingAllowed()) {
                if (typeof window.showOrderAlert === 'function') {
                    window.showOrderAlert();
                }
                return;
            }
        }
        
        // Show toast notification
        showToast(`Added ${dishName} to cart!`);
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
    
    // ========== TESTIMONIAL CAROUSEL ==========
    let currentSlide = 0;
    const slides = document.getElementById('carouselSlides');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dotsContainer = document.getElementById('carouselDots');
    let slideInterval;
    
    function updateCarousel() {
        if (!slides) return;
        const slideWidth = slides.children[0]?.offsetWidth || 0;
        slides.style.transform = `translateX(-${currentSlide * slideWidth}px)`;
        
        // Update dots
        const dots = document.querySelectorAll('.dot');
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentSlide);
        });
    }
    
    function createDots() {
        if (!dotsContainer || !slides) return;
        const slideCount = slides.children.length;
        dotsContainer.innerHTML = '';
        
        for (let i = 0; i < slideCount; i++) {
            const dot = document.createElement('div');
            dot.className = `dot ${i === currentSlide ? 'active' : ''}`;
            dot.addEventListener('click', () => {
                currentSlide = i;
                updateCarousel();
                resetInterval();
            });
            dotsContainer.appendChild(dot);
        }
    }
    
    function nextSlide() {
        if (!slides) return;
        const slideCount = slides.children.length;
        currentSlide = (currentSlide + 1) % slideCount;
        updateCarousel();
    }
    
    function prevSlide() {
        if (!slides) return;
        const slideCount = slides.children.length;
        currentSlide = (currentSlide - 1 + slideCount) % slideCount;
        updateCarousel();
    }
    
    function startAutoSlide() {
        slideInterval = setInterval(nextSlide, 5000);
    }
    
    function resetInterval() {
        clearInterval(slideInterval);
        startAutoSlide();
    }
    
    if (prevBtn && nextBtn && slides) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetInterval();
        });
        
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetInterval();
        });
        
        // Handle window resize
        window.addEventListener('resize', () => {
            updateCarousel();
        });
        
        createDots();
        startAutoSlide();
        
        // Update carousel on resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(updateCarousel, 100);
        });
    }
    
    // ========== INTERSECTION OBSERVER FOR SCROLL ANIMATIONS ==========
    const scrollElements = document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    
    scrollElements.forEach(el => observer.observe(el));
    
    // Add animation classes to sections
    const sectionsToAnimate = document.querySelectorAll('.featured-dishes, .categories, .how-it-works, .campus-delivery, .testimonials');
    sectionsToAnimate.forEach((section, index) => {
        section.classList.add('scroll-reveal');
        observer.observe(section);
    });
    
    // Animate category cards individually
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach((card, index) => {
        card.classList.add('scroll-reveal');
        observer.observe(card);
    });
    
    // Animate step cards
    const stepCards = document.querySelectorAll('.step-card');
    stepCards.forEach((card, index) => {
        card.classList.add('scroll-reveal');
        observer.observe(card);
    });
    
    // ========== SMOOTH SCROLLING ==========
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // ========== PARALLAX EFFECT ==========
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            heroSection.style.backgroundPositionY = scrolled * 0.5 + 'px';
        });
    }
    
    // ========== FLOATING ELEMENTS ANIMATION ==========
    const floatingElements = document.querySelectorAll('.floating-element');
    floatingElements.forEach((el, index) => {
        el.style.animation = `float ${6 + index * 2}s ease-in-out infinite`;
        el.style.animationDelay = `${index * 2}s`;
    });
    
    // ========== ADD SCROLL REVEAL TO DISH CARDS ==========
    const dishCards = document.querySelectorAll('.dish-card');
    dishCards.forEach(card => {
        card.classList.add('scroll-reveal');
        observer.observe(card);
    });
    
    // ========== HOVER GLOW EFFECT FOR BUTTONS ==========
    const allButtons = document.querySelectorAll('.btn-primary, .btn-secondary, .order-btn');
    allButtons.forEach(btn => {
        btn.classList.add('glow');
    });
    
    // Initialize
    populateFeaturedDishes();
    
    console.log('CampusEats - Website Loaded Successfully!');
});

// ========== UTILITY FUNCTIONS ==========
function showNotification(message, type = 'success') {
    const toast = document.getElementById('toast') || (() => {
        const newToast = document.createElement('div');
        newToast.id = 'toast';
        newToast.className = 'toast';
        newToast.innerHTML = '<i class="fas fa-check-circle"></i><span></span>';
        document.body.appendChild(newToast);
        return newToast;
    })();
    
    const icon = toast.querySelector('i');
    const span = toast.querySelector('span');
    
    if (type === 'error') {
        icon.className = 'fas fa-exclamation-circle';
    } else {
        icon.className = 'fas fa-check-circle';
    }
    
    span.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Export for use in other files
window.showNotification = showNotification;