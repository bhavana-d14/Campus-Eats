/* ============================================
   CAMPUSEATS - PROFILE MANAGEMENT
   View/Edit Profile, Order History, Change Password
   ============================================ */

// Load profile data
function loadProfile() {
    const user = getCurrentUser();
    
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    
    // Update avatar initials
    const initials = user.fullname.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);
    const avatarCircle = document.getElementById('avatarInitial');
    if (avatarCircle) avatarCircle.textContent = initials;
    
    // Update profile name and email in sidebar
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    if (profileName) profileName.textContent = user.fullname;
    if (profileEmail) profileEmail.textContent = user.email;
    
    // Update form fields
    const editFullname = document.getElementById('editFullname');
    const editEmail = document.getElementById('editEmail');
    const editPhone = document.getElementById('editPhone');
    const editDepartment = document.getElementById('editDepartment');
    const editHostel = document.getElementById('editHostel');
    const memberSince = document.getElementById('memberSince');
    const defaultAddress = document.getElementById('defaultAddress');
    const addressDetails = document.getElementById('addressDetails');
    
    if (editFullname) editFullname.value = user.fullname || '';
    if (editEmail) editEmail.value = user.email || '';
    if (editPhone) editPhone.value = user.phone || '';
    if (editDepartment) editDepartment.value = user.department || 'Computer Science';
    if (editHostel) editHostel.value = user.hostel || '';
    if (memberSince) memberSince.value = user.memberSince || 'New Member';
    if (defaultAddress) defaultAddress.value = user.defaultAddress || 'Main Canteen';
    if (addressDetails) addressDetails.value = user.addressDetails || '';
    
    // Load order history
    loadOrderHistory();
}

// Save profile changes
async function saveProfile(event) {
    if (event) event.preventDefault();
    
    const user = getCurrentUser();
    if (!user) return;
    
    const fullname = document.getElementById('editFullname')?.value.trim();
    const phone = document.getElementById('editPhone')?.value.trim();
    const department = document.getElementById('editDepartment')?.value;
    const hostel = document.getElementById('editHostel')?.value.trim();
    
    if (!fullname || fullname.length < 3) {
        showToast('Full name must be at least 3 characters');
        return;
    }
    
    const phonePattern = /^[0-9]{10}$/;
    if (!phone || !phonePattern.test(phone)) {
        showToast('Please enter a valid 10-digit phone number');
        return;
    }
    
    // Update user in localStorage
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    
    if (userIndex !== -1) {
        users[userIndex].fullname = fullname;
        users[userIndex].phone = phone;
        users[userIndex].department = department;
        users[userIndex].hostel = hostel;
        saveUsers(users);
        
        // Update session
        user.fullname = fullname;
        user.phone = phone;
        user.department = department;
        user.hostel = hostel;
        setCurrentUser(user);
        
        showToast('Profile updated successfully!');
        loadProfile(); // Reload to update avatar
    }
}

// Change password
async function changePassword(event) {
    if (event) event.preventDefault();
    
    const user = getCurrentUser();
    if (!user) return;
    
    const currentPassword = document.getElementById('currentPassword')?.value;
    const newPassword = document.getElementById('newPassword')?.value;
    const confirmNewPassword = document.getElementById('confirmNewPassword')?.value;
    
    if (!currentPassword || !newPassword || !confirmNewPassword) {
        showToast('Please fill all fields');
        return;
    }
    
    if (newPassword.length < 6) {
        showToast('New password must be at least 6 characters');
        return;
    }
    
    if (newPassword !== confirmNewPassword) {
        showToast('New passwords do not match');
        return;
    }
    
    // Verify current password
    const users = getUsers();
    const userData = users.find(u => u.id === user.id);
    const hashedCurrent = await hashPassword(currentPassword);
    
    if (userData.password !== hashedCurrent) {
        showToast('Current password is incorrect');
        return;
    }
    
    // Update password
    const hashedNew = await hashPassword(newPassword);
    userData.password = hashedNew;
    saveUsers(users);
    
    // Clear form
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmNewPassword').value = '';
    
    showToast('Password changed successfully!');
}

// Save address
function saveAddress(event) {
    if (event) event.preventDefault();
    
    const user = getCurrentUser();
    if (!user) return;
    
    const defaultAddress = document.getElementById('defaultAddress')?.value;
    const addressDetails = document.getElementById('addressDetails')?.value;
    
    // Update user in localStorage
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    
    if (userIndex !== -1) {
        users[userIndex].defaultAddress = defaultAddress;
        users[userIndex].addressDetails = addressDetails;
        saveUsers(users);
        
        // Update session
        user.defaultAddress = defaultAddress;
        user.addressDetails = addressDetails;
        setCurrentUser(user);
        
        showToast('Address saved successfully!');
    }
}

// Load order history
function loadOrderHistory() {
    const orderContainer = document.getElementById('orderHistoryList');
    if (!orderContainer) return;
    
    // Get orders from localStorage
    const orders = JSON.parse(localStorage.getItem('campuseats_orders') || '[]');
    const user = getCurrentUser();
    
    // Filter orders for current user (by email)
    // In a real app, you'd have user ID in orders. For demo, we'll show all orders
    // since the current implementation doesn't associate orders with users
    const userOrders = orders; // For demo, show all orders
    
    if (userOrders.length === 0) {
        orderContainer.innerHTML = `
            <div class="empty-orders">
                <i class="fas fa-shopping-bag"></i>
                <p>No orders yet</p>
                <p style="font-size: 0.85rem;">Start ordering from the menu!</p>
            </div>
        `;
        return;
    }
    
    orderContainer.innerHTML = '';
    
    userOrders.slice(0, 10).forEach(order => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-history-item';
        
        const itemCount = order.items ? order.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
        const itemList = order.items ? order.items.map(item => `${item.quantity}x ${item.name}`).join(', ') : '';
        
        orderItem.innerHTML = `
            <div class="order-header">
                <span class="order-code">${order.orderId}</span>
                <span class="order-status ${getStatusClass(order.status)}">${order.status || 'Preparing'}</span>
            </div>
            <div class="order-details">
                <strong>Date:</strong> ${order.date || new Date().toLocaleDateString()} | 
                <strong>Time:</strong> ${order.time || ''}
            </div>
            <div class="order-details">
                <strong>Items:</strong> ${itemList.substring(0, 100)}${itemList.length > 100 ? '...' : ''}
            </div>
            <div class="order-details">
                <strong>Delivery:</strong> ${order.deliveryLocation || 'Main Canteen'}
            </div>
            <div class="order-total">
                Total: ₹${order.total || 0}
            </div>
        `;
        orderContainer.appendChild(orderItem);
    });
}

function getStatusClass(status) {
    switch(status) {
        case 'Preparing': return 'preparing';
        case 'Delivered': return 'delivered';
        case 'Completed': return 'completed';
        default: return 'preparing';
    }
}

// Tab switching
function setupProfileTabs() {
    const menuBtns = document.querySelectorAll('.profile-menu-btn');
    const tabs = document.querySelectorAll('.profile-tab');
    
    menuBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Update active button
            menuBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update active tab
            tabs.forEach(tab => tab.classList.remove('active'));
            const activeTab = document.getElementById(`${tabId}Tab`);
            if (activeTab) activeTab.classList.add('active');
        });
    });
}

// Initialize profile page
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (!isLoggedIn() && window.location.pathname.includes('profile.html')) {
        window.location.href = 'login.html';
        return;
    }
    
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
    
    // Load profile data
    loadProfile();
    
    // Setup tabs
    setupProfileTabs();
    
    // Setup form submissions
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', saveProfile);
    }
    
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', changePassword);
    }
    
    const addressForm = document.getElementById('addressForm');
    if (addressForm) {
        addressForm.addEventListener('submit', saveAddress);
    }
    
    // Update cart badge
    if (typeof window.updateCartCountBadge === 'function') {
        window.updateCartCountBadge();
    }
});

// Make functions global
window.saveProfile = saveProfile;
window.changePassword = changePassword;
window.saveAddress = saveAddress;