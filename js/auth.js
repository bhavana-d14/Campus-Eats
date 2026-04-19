/* ============================================
   CAMPUSEATS - AUTHENTICATION SYSTEM
   Sign Up, Login, Password Hashing (SHA-256), Session Management
   ============================================ */

// Simple SHA-256 hash function (using SubtleCrypto API)
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

// Get users from localStorage
function getUsers() {
    const users = localStorage.getItem('campuseats_users');
    return users ? JSON.parse(users) : [];
}

// Save users to localStorage
function saveUsers(users) {
    localStorage.setItem('campuseats_users', JSON.stringify(users));
}

// Get current logged in user
function getCurrentUser() {
    const session = localStorage.getItem('campuseats_session');
    return session ? JSON.parse(session) : null;
}

// Set current user session
function setCurrentUser(user) {
    localStorage.setItem('campuseats_session', JSON.stringify(user));
}

// Clear current user session (logout)
function clearCurrentUser() {
    localStorage.removeItem('campuseats_session');
}

// Check if user is logged in
function isLoggedIn() {
    return getCurrentUser() !== null;
}

// Redirect to login if not logged in
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// ========== SIGN UP FUNCTION ==========
async function signUp(event) {
    if (event) event.preventDefault();
    
    // Get form values
    const fullname = document.getElementById('fullname')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const phone = document.getElementById('phone')?.value.trim();
    const password = document.getElementById('password')?.value;
    const confirmPassword = document.getElementById('confirmPassword')?.value;
    const department = document.getElementById('department')?.value;
    const hostel = document.getElementById('hostel')?.value.trim();
    
    // Validation
    let isValid = true;
    
    if (!fullname || fullname.length < 3) {
        showError('nameError', 'Full name must be at least 3 characters');
        isValid = false;
    } else {
        clearError('nameError');
    }
    
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailPattern.test(email)) {
        showError('emailError', 'Please enter a valid email address');
        isValid = false;
    } else {
        clearError('emailError');
    }
    
    const phonePattern = /^[0-9]{10}$/;
    if (!phone || !phonePattern.test(phone)) {
        showError('phoneError', 'Please enter a valid 10-digit phone number');
        isValid = false;
    } else {
        clearError('phoneError');
    }
    
    if (!password || password.length < 6) {
        showError('passwordError', 'Password must be at least 6 characters');
        isValid = false;
    } else {
        clearError('passwordError');
    }
    
    if (password !== confirmPassword) {
        showError('confirmError', 'Passwords do not match');
        isValid = false;
    } else {
        clearError('confirmError');
    }
    
    if (!isValid) return;
    
    // Check if email already exists
    const users = getUsers();
    if (users.find(u => u.email === email)) {
        showError('emailError', 'Email already registered. Please login.');
        return;
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password);
    
    // Create new user
    const newUser = {
        id: Date.now().toString(),
        fullname: fullname,
        email: email,
        phone: phone,
        password: hashedPassword,
        department: department,
        hostel: hostel || 'Not specified',
        memberSince: new Date().toLocaleDateString(),
        defaultAddress: 'Main Canteen',
        addressDetails: '',
        orders: []
    };
    
    users.push(newUser);
    saveUsers(users);
    
    // Show success modal
    showSuccessModal('Account Created Successfully!', 'Redirecting to login...');
    
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 2000);
}

// ========== LOGIN FUNCTION ==========
async function login(event) {
    if (event) event.preventDefault();
    
    const email = document.getElementById('email')?.value.trim();
    const password = document.getElementById('password')?.value;
    const rememberMe = document.getElementById('rememberMe')?.checked;
    
    // Validation
    let isValid = true;
    
    if (!email) {
        showError('emailError', 'Email is required');
        isValid = false;
    } else {
        clearError('emailError');
    }
    
    if (!password) {
        showError('passwordError', 'Password is required');
        isValid = false;
    } else {
        clearError('passwordError');
    }
    
    if (!isValid) return;
    
    // Find user
    const users = getUsers();
    const user = users.find(u => u.email === email);
    
    if (!user) {
        showError('emailError', 'Email not found. Please sign up.');
        return;
    }
    
    // Verify password
    const hashedInput = await hashPassword(password);
    
    if (user.password !== hashedInput) {
        showError('passwordError', 'Incorrect password');
        return;
    }
    
    // Create session (exclude password)
    const sessionUser = {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        phone: user.phone,
        department: user.department,
        hostel: user.hostel,
        memberSince: user.memberSince,
        defaultAddress: user.defaultAddress,
        addressDetails: user.addressDetails || ''
    };
    
    setCurrentUser(sessionUser);
    
    // Store in sessionStorage if remember me is checked
    if (rememberMe) {
        localStorage.setItem('campuseats_remember', 'true');
    } else {
        localStorage.removeItem('campuseats_remember');
    }
    
    showSuccessModal('Login Successful!', 'Redirecting to menu...');
    
    setTimeout(() => {
        window.location.href = 'menu.html';
    }, 1500);
}

// ========== LOGOUT FUNCTION (UPDATED - Clears cart) ==========
function logout() {
    // Clear cart from localStorage
    localStorage.removeItem('campuseats_cart');
    
    // Clear session
    clearCurrentUser();
    localStorage.removeItem('campuseats_remember');
    
    // Show toast message
    showToastMessage('Logged out successfully! Cart has been cleared.');
    
    // Redirect to home page after 1 second
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// ========== FORGOT PASSWORD ==========
function forgotPassword() {
    const modal = document.getElementById('forgotModal');
    if (modal) modal.classList.add('show');
}

function resetPassword() {
    const email = document.getElementById('resetEmail')?.value.trim();
    
    if (!email) {
        showToastMessage('Please enter your email');
        return;
    }
    
    const users = getUsers();
    const user = users.find(u => u.email === email);
    
    if (!user) {
        showToastMessage('Email not found');
        return;
    }
    
    // Generate random temp password
    const tempPassword = Math.random().toString(36).slice(-8);
    
    showToastMessage(`Temporary password sent to ${email} (Demo: ${tempPassword})`);
    
    // In real app, you'd send email. Here we'll just update the password
    setTimeout(async () => {
        const hashedTemp = await hashPassword(tempPassword);
        user.password = hashedTemp;
        saveUsers(users);
    }, 100);
    
    closeModal('forgotModal');
}

// ========== HELPER FUNCTIONS ==========
function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.style.opacity = '1';
    }
}

function clearError(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = '';
    }
}

function showSuccessModal(title, message) {
    const modal = document.getElementById('successModal');
    if (modal) {
        const h3 = modal.querySelector('h3');
        const p = modal.querySelector('p');
        if (h3) h3.textContent = title;
        if (p) p.textContent = message;
        modal.classList.add('show');
        
        setTimeout(() => {
            modal.classList.remove('show');
        }, 2000);
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('show');
}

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
    const icon = toast.querySelector('i');
    icon.className = 'fas fa-info-circle';
    span.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// ========== PARTICLES BACKGROUND ==========
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;
    
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        const size = Math.random() * 6 + 2;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = Math.random() * 100 + '%';
        const duration = Math.random() * 12 + 8;
        particle.style.animationDuration = duration + 's';
        particle.style.animationDelay = Math.random() * 10 + 's';
        particle.style.opacity = Math.random() * 0.5 + 0.2;
        
        particlesContainer.appendChild(particle);
    }
}

// ========== PASSWORD TOGGLE ==========
function setupPasswordToggle() {
    const toggleIcons = document.querySelectorAll('.toggle-password');
    toggleIcons.forEach(icon => {
        icon.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            if (input) {
                const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
                input.setAttribute('type', type);
                this.classList.toggle('fa-eye');
                this.classList.toggle('fa-eye-slash');
            }
        });
    });
}

// ========== INITIALIZE ==========
document.addEventListener('DOMContentLoaded', function() {
    // Hide loader
    const loader = document.getElementById('loader');
    if (loader) {
        setTimeout(() => {
            loader.classList.add('fade-out');
            setTimeout(() => {
                loader.style.display = 'none';
            }, 500);
        }, 500);
    }
    
    // Create particles
    createParticles();
    
    // Setup password toggle
    setupPasswordToggle();
    
    // Setup form submissions
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', signUp);
    }
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', login);
    }
    
    // Setup forgot password
    const forgotLink = document.getElementById('forgotPassword');
    if (forgotLink) {
        forgotLink.addEventListener('click', function(e) {
            e.preventDefault();
            forgotPassword();
        });
    }
    
    // Check if already logged in and redirect from login/signup pages
    if (isLoggedIn() && (window.location.pathname.includes('login.html') || window.location.pathname.includes('signup.html'))) {
        window.location.href = 'menu.html';
    }
});

// Make functions global
window.signUp = signUp;
window.login = login;
window.logout = logout;
window.forgotPassword = forgotPassword;
window.resetPassword = resetPassword;
window.isLoggedIn = isLoggedIn;
window.getCurrentUser = getCurrentUser;
window.requireAuth = requireAuth;