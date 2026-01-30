// ===== AUTH.JS - Authentication Functionality =====

document.addEventListener('DOMContentLoaded', function() {
    initRoleTabs();
    initPasswordToggle();
    initLoginForm();
});

// ===== ROLE TABS =====
function initRoleTabs() {
    const roleTabs = document.querySelectorAll('.role-tab');
    
    roleTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active from all tabs
            roleTabs.forEach(t => t.classList.remove('active'));
            
            // Add active to clicked tab
            this.classList.add('active');
            
            // Store selected role
            const role = this.dataset.role;
            document.getElementById('loginForm').dataset.role = role;
        });
    });
}

// ===== PASSWORD TOGGLE =====
function initPasswordToggle() {
    const toggleBtn = document.querySelector('.toggle-password');
    const passwordInput = document.getElementById('password');
    
    if (toggleBtn && passwordInput) {
        toggleBtn.addEventListener('click', function() {
            const type = passwordInput.type === 'password' ? 'text' : 'password';
            passwordInput.type = type;
            
            // Toggle icon
            const icon = this.querySelector('i');
            icon.classList.toggle('fa-eye');
            icon.classList.toggle('fa-eye-slash');
        });
    }
}

// ===== LOGIN FORM =====
function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const role = this.dataset.role || 'employee';
            const remember = document.getElementById('remember').checked;
            
            // Validate inputs
            if (!email || !password) {
                showError('Please fill in all fields');
                return;
            }
            
            // Simulate login - Replace with actual API call
            simulateLogin(email, password, role, remember);
        });
    }
}

function simulateLogin(email, password, role, remember) {
    const submitBtn = document.querySelector('#loginForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    // Show loading state
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Demo credentials
        const validCredentials = {
            admin: { email: 'admin@company.com', password: 'admin123' },
            employee: { email: 'employee@company.com', password: 'employee123' }
        };
        
        // Check credentials (demo)
        const isValid = (role === 'admin' && email === validCredentials.admin.email && password === validCredentials.admin.password) ||
                       (role === 'employee' && email === validCredentials.employee.email && password === validCredentials.employee.password) ||
                       (email && password.length >= 6); // Allow any valid-looking credentials for demo
        
        if (isValid) {
            // Store user data
            const userData = {
                email,
                role,
                name: role === 'admin' ? 'Admin User' : 'John Doe',
                loginTime: new Date().toISOString()
            };
            
            if (remember) {
                localStorage.setItem('user', JSON.stringify(userData));
            } else {
                sessionStorage.setItem('user', JSON.stringify(userData));
            }
            
            // Show success and redirect
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Success!';
            submitBtn.style.background = 'linear-gradient(135deg, #10b981, #34d399)';
            
            setTimeout(() => {
                if (role === 'admin') {
                    window.location.href = 'admin/dashboard.html';
                } else {
                    window.location.href = 'employee/portal.html';
                }
            }, 500);
        } else {
            showError('Invalid email or password');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }, 1500);
}

function showError(message) {
    // Remove existing error
    const existingError = document.querySelector('.form-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Create error element
    const error = document.createElement('div');
    error.className = 'form-error';
    error.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    error.style.cssText = `
        background: #fee2e2;
        color: #dc2626;
        padding: 0.75rem 1rem;
        border-radius: 8px;
        font-size: 0.875rem;
        margin-bottom: 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        animation: shake 0.5s ease;
    `;
    
    // Insert before form
    const form = document.getElementById('loginForm');
    form.insertBefore(error, form.firstChild);
    
    // Add shake animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-10px); }
            75% { transform: translateX(10px); }
        }
    `;
    document.head.appendChild(style);
    
    // Remove after delay
    setTimeout(() => error.remove(), 5000);
}