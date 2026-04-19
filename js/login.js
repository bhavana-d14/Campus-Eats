/* ============================================
   CAMPUSEATS - LOGIN PAGE JAVASCRIPT
   Validation, Password Toggle, Particles, Animations
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
    
    // ========== CREATE FLOATING PARTICLES ==========
    function createParticles() {
        const particlesContainer = document.getElementById('particles');
        if (!particlesContainer) return;
        
        const particleCount = 50;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            
            // Random size between 2px and 8px
            const size = Math.random() * 6 + 2;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            
            // Random position
            particle.style.left = Math.random() * 100 + '%';
            
            // Random animation duration between 8s and 20s
            const duration = Math.random() * 12 + 8;
            particle.style.animationDuration = duration + 's';
            
            // Random delay
            particle.style.animationDelay = Math.random() * 10 + 's';
            
            // Random opacity
            particle.style.opacity = Math.random() * 0.5 + 0.2;
            
            particlesContainer.appendChild(particle);
        }
    }
    
    createParticles();
    
    // ========== PASSWORD VISIBILITY TOGGLE ==========
    const togglePassword1 = document.getElementById('togglePassword1');
    const togglePassword2 = document.getElementById('togglePassword2');
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('confirmPassword');
    
    function togglePasswordVisibility(inputElement, toggleElement) {
        if (!inputElement || !toggleElement) return;
        
        toggleElement.addEventListener('click', function() {
            const type = inputElement.getAttribute('type') === 'password' ? 'text' : 'password';
            inputElement.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }
    
    togglePasswordVisibility(passwordInput, togglePassword1);
    togglePasswordVisibility(confirmInput, togglePassword2);
    
    // ========== FORM VALIDATION ==========
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const passwordField = document.getElementById('password');
    const confirmField = document.getElementById('confirmPassword');
    const loginBtn = document.getElementById('loginBtn');
    
    // Error message elements
    const usernameError = document.getElementById('usernameError');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const confirmError = document.getElementById('confirmError');
    
    function validateUsername() {
        const username = usernameInput.value.trim();
        if (username.length === 0) {
            usernameError.textContent = 'Username is required';
            return false;
        } else if (username.length < 3) {
            usernameError.textContent = 'Username must be at least 3 characters';
            return false;
        } else {
            usernameError.textContent = '';
            return true;
        }
    }
    
    function validateEmail() {
        const email = emailInput.value.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (email.length === 0) {
            emailError.textContent = 'Email is required';
            return false;
        } else if (!emailPattern.test(email)) {
            emailError.textContent = 'Please enter a valid email address';
            return false;
        } else {
            emailError.textContent = '';
            return true;
        }
    }
    
    function validatePassword() {
        const password = passwordField.value;
        
        if (password.length === 0) {
            passwordError.textContent = 'Password is required';
            return false;
        } else if (password.length < 6) {
            passwordError.textContent = 'Password must be at least 6 characters';
            return false;
        } else {
            passwordError.textContent = '';
            return true;
        }
    }
    
    function validateConfirmPassword() {
        const password = passwordField.value;
        const confirm = confirmField.value;
        
        if (confirm.length === 0) {
            confirmError.textContent = 'Please confirm your password';
            return false;
        } else if (password !== confirm) {
            confirmError.textContent = 'Passwords do not match';
            return false;
        } else {
            confirmError.textContent = '';
            return true;
        }
    }
    
    // Add input event listeners for real-time validation
    usernameInput.addEventListener('input', validateUsername);
    emailInput.addEventListener('input', validateEmail);
    passwordField.addEventListener('input', validatePassword);
    confirmField.addEventListener('input', validateConfirmPassword);
    
    // ========== SHAKE ANIMATION ==========
    function shakeElement(element) {
        element.classList.add('shake');
        setTimeout(() => {
            element.classList.remove('shake');
        }, 500);
    }
    
    // ========== SUCCESS ANIMATION ==========
    function showSuccessAnimation() {
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.classList.add('show');
            
            // Add success class to button
            loginBtn.classList.add('success');
            
            setTimeout(() => {
                // Redirect to menu page after 2 seconds
                window.location.href = 'menu.html';
            }, 2000);
        } else {
            // Fallback redirect
            setTimeout(() => {
                window.location.href = 'menu.html';
            }, 500);
        }
    }
    
    // ========== FORM SUBMIT HANDLER ==========
    function handleSubmit(e) {
        e.preventDefault();
        
        // Validate all fields
        const isUsernameValid = validateUsername();
        const isEmailValid = validateEmail();
        const isPasswordValid = validatePassword();
        const isConfirmValid = validateConfirmPassword();
        
        // Get the form container for shake animation
        const formContainer = document.querySelector('.login-container');
        
        if (isUsernameValid && isEmailValid && isPasswordValid && isConfirmValid) {
            // All valid - show success
            showSuccessAnimation();
        } else {
            // Invalid - shake the form
            if (formContainer) {
                shakeElement(formContainer);
            }
            
            // Focus on first invalid field
            if (!isUsernameValid) {
                usernameInput.focus();
            } else if (!isEmailValid) {
                emailInput.focus();
            } else if (!isPasswordValid) {
                passwordField.focus();
            } else if (!isConfirmValid) {
                confirmField.focus();
            }
            
            // Show error toast
            showErrorToast('Please fix the errors above');
        }
    }
    
    function showErrorToast(message) {
        // Create temporary toast
        const toast = document.createElement('div');
        toast.style.position = 'fixed';
        toast.style.bottom = '30px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%)';
        toast.style.background = '#ff6b6b';
        toast.style.color = 'white';
        toast.style.padding = '12px 24px';
        toast.style.borderRadius = '50px';
        toast.style.zIndex = '1000';
        toast.style.fontWeight = '500';
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
    
    loginForm.addEventListener('submit', handleSubmit);
    
    // ========== ADD HOVER EFFECT TO LOGIN BUTTON ==========
    loginBtn.addEventListener('mouseenter', () => {
        loginBtn.style.transform = 'translateY(-3px)';
    });
    
    loginBtn.addEventListener('mouseleave', () => {
        if (!loginBtn.classList.contains('success')) {
            loginBtn.style.transform = 'translateY(0)';
        }
    });
    
    // ========== DEMO CREDENTIALS HINT ==========
    console.log('Demo: Use any email and password (min 6 characters)');
    
    // ========== PREVENT SPACE FROM SUBMITTING FORM ACCIDENTALLY ==========
    window.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault();
            if (loginForm) {
                const submitEvent = new Event('submit');
                loginForm.dispatchEvent(submitEvent);
            }
        }
    });
});