/* ============================================
   CAMPUSEATS - DARK MODE TOGGLE
   Smooth dark/light theme switching
   ============================================ */

// Check for saved theme preference
function initDarkMode() {
    const savedTheme = localStorage.getItem('campuseats_theme');
    const darkModeToggle = document.getElementById('darkModeToggle');
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if (darkModeToggle) {
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    } else {
        document.body.classList.remove('dark-mode');
        if (darkModeToggle) {
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    }
}

// Toggle dark mode
function toggleDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    
    document.body.classList.toggle('dark-mode');
    
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('campuseats_theme', 'dark');
        if (darkModeToggle) {
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
        showDarkModeToast('Dark mode enabled 🌙');
    } else {
        localStorage.setItem('campuseats_theme', 'light');
        if (darkModeToggle) {
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
        showDarkModeToast('Light mode enabled ☀️');
    }
}

// Show toast for theme change
function showDarkModeToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        toast.innerHTML = '<i class="fas fa-info-circle"></i><span></span>';
        document.body.appendChild(toast);
    }
    
    const icon = toast.querySelector('i');
    icon.className = 'fas fa-info-circle';
    const span = toast.querySelector('span');
    span.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 1500);
}

// Initialize dark mode on page load
document.addEventListener('DOMContentLoaded', function() {
    initDarkMode();
});

// Make functions global
window.toggleDarkMode = toggleDarkMode;
window.initDarkMode = initDarkMode;