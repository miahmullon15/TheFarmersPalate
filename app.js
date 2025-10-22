// ==========================================
// CONFIGURATION - UPDATE THESE VALUES
// ==========================================
const CONFIG = {
    SUPABASE_URL: 'https://fdkcbjcmwmrhkzdrrcrd.supabase.co', 
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZka2NiamNtd21yaGt6ZHJyY3JkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA5MjkwMjksImV4cCI6MjA3NjUwNTAyOX0.KzG950lVsWmXok0BXoPstPc9qTvNAb65EXbKJcqKyL0',
    PROJECT_ID: 'fdkcbjcmwmrhkzdrrcrd' 
};

// ==========================================
// STATE MANAGEMENT
// ==========================================
const state = {
    user: null,
    accessToken: null,
    products: [],
    currentView: 'home',
    currentProduct: null,
    filters: {
        search: '',
        category: '',
        minPrice: '',
        maxPrice: ''
    },
    stockData: {}
};

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    // Load stock data from localStorage
    loadStockData();
    
    // Check if user is logged in
    const savedUser = localStorage.getItem('farmerspalate_user');
    const savedToken = localStorage.getItem('farmerspalate_token');
    
    if (savedUser && savedToken) {
        state.user = JSON.parse(savedUser);
        state.accessToken = savedToken;
    }
    
    // Initialize router
    const hash = window.location.hash.slice(1) || 'home';
    navigateTo(hash);
    
    // Handle hash changes
    window.addEventListener('hashchange', () => {
        const view = window.location.hash.slice(1) || 'home';
        navigateTo(view);
    });
}

// ==========================================
// ROUTER
// ==========================================
function navigateTo(view) {
    state.currentView = view;
    renderNavbar();
    
    const mainContent = document.getElementById('main-content');
    
    // Scroll to top
    window.scrollTo(0, 0);
    
    switch (view) {
        case 'home':
        case 'products':
            renderProductList();
            break;
        case 'login':
            if (state.user) {
                navigateTo('home');
            } else {
                renderLogin();
            }
            break;
        case 'register':
            if (state.user) {
                navigateTo('home');
            } else {
                renderRegister();
            }
            break;
        case 'dashboard':
            if (!state.user) {
                navigateTo('login');
            } else if (state.user.role === 'admin') {
                renderAdminDashboard();
            } else {
                renderUserDashboard();
            }
            break;
        case 'add-product':
            if (!state.user) {
                navigateTo('login');
            } else {
                renderAddProduct();
            }
            break;
        case 'profile':
            if (!state.user) {
                navigateTo('login');
            } else {
                renderProfile();
            }
            break;
        case 'about':
            renderAbout();
            break;
        default:
            if (view.startsWith('product/')) {
                const productId = view.split('/')[1];
                renderProductDetails(productId);
            } else {
                renderProductList();
            }
    }
}

// ==========================================
// NAVBAR
// ==========================================
function renderNavbar() {
    const navbar = document.getElementById('navbar');
    
    navbar.innerHTML = `
        <div class="nav-container">
            <div class="nav-brand" onclick="navigateTo('home')">
                <i class="fas fa-leaf"></i>
                <span>The Farmer's Palate</span>
            </div>
            <div class="nav-menu">
                <a class="nav-link ${state.currentView === 'home' || state.currentView === 'products' ? 'active' : ''}" href="#home">
                    <i class="fas fa-store"></i> Products
                </a>
                <a class="nav-link ${state.currentView === 'about' ? 'active' : ''}" href="#about">
                    <i class="fas fa-info-circle"></i> About
                </a>
                ${state.user ? `
                    <a class="nav-link ${state.currentView === 'dashboard' ? 'active' : ''}" href="#dashboard">
                        <i class="fas fa-chart-line"></i> ${state.user.role === 'admin' ? 'Admin' : 'My'} Dashboard
                    </a>
                    <a class="nav-link ${state.currentView === 'add-product' ? 'active' : ''}" href="#add-product">
                        <i class="fas fa-plus"></i> Add Product
                    </a>
                    <a class="nav-link ${state.currentView === 'profile' ? 'active' : ''}" href="#profile">
                        <i class="fas fa-user"></i> Profile
                    </a>
                    <button class="nav-link" onclick="logout()">
                        <i class="fas fa-sign-out-alt"></i> Logout
                    </button>
                ` : `
                    <a class="nav-link ${state.currentView === 'login' ? 'active' : ''}" href="#login">
                        <i class="fas fa-sign-in-alt"></i> Login
                    </a>
                    <a class="nav-link ${state.currentView === 'register' ? 'active' : ''}" href="#register">
                        <i class="fas fa-user-plus"></i> Register
                    </a>
                `}
            </div>
        </div>
    `;
}

// ==========================================
// AUTHENTICATION
// ==========================================
function renderLogin() {
    const mainContent = document.getElementById('main-content');
    
    mainContent.innerHTML = `
        <div class="auth-container">
            <div class="auth-card">
                <h1 class="auth-title">Welcome Back</h1>
                <form id="login-form">
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" id="email" class="form-input" required placeholder="Enter your email">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Password</label>
                        <input type="password" id="password" class="form-input" required placeholder="Enter your password">
                    </div>
                    <button type="submit" class="btn btn-primary w-full">
                        <i class="fas fa-sign-in-alt"></i> Login
                    </button>
                </form>
                <p class="text-center mt-3">
                    Don't have an account? <a href="#register" style="color: var(--primary-color); font-weight: 500;">Register here</a>
                </p>
            </div>
        </div>
    `;
    
    document.getElementById('login-form').addEventListener('submit', handleLogin);
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
    
    try {
        const response = await fetch(`https://${CONFIG.PROJECT_ID}.supabase.co/auth/v1/token?grant_type=password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': CONFIG.SUPABASE_ANON_KEY
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok && data.access_token) {
            // Fetch user role
            const userResponse = await fetch(
                `https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/users?user_id=eq.${data.user.id}`,
                {
                    headers: {
                        'apikey': CONFIG.SUPABASE_ANON_KEY,
                        'Authorization': `Bearer ${data.access_token}`
                    }
                }
            );
            
            const userData = await userResponse.json();
            if (userData && userData.length > 0) {
                data.user.role = userData[0].role;
                data.user.name = userData[0].name;
            } else {
                data.user.role = 'user';
                data.user.name = data.user.email.split('@')[0];
            }
            
            state.user = data.user;
            state.accessToken = data.access_token;
            
            localStorage.setItem('farmerspalate_user', JSON.stringify(state.user));
            localStorage.setItem('farmerspalate_token', state.accessToken);
            
            showToast('Login successful! Welcome back.', 'success');
            navigateTo('home');
        } else {
            showToast(data.error_description || data.msg || 'Invalid email or password', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
        }
    } catch (error) {
        showToast('An error occurred during login. Please try again.', 'error');
        console.error('Login error:', error);
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
    }
}

function renderRegister() {
    const mainContent = document.getElementById('main-content');
    
    mainContent.innerHTML = `
        <div class="auth-container">
            <div class="auth-card">
                <h1 class="auth-title">Create Account</h1>
                <form id="register-form">
                    <div class="form-group">
                        <label class="form-label">Full Name</label>
                        <input type="text" id="name" class="form-input" required placeholder="Enter your full name">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" id="email" class="form-input" required placeholder="Enter your email">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Password</label>
                        <input type="password" id="password" class="form-input" required minlength="6" placeholder="At least 6 characters">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Role</label>
                        <select id="role" class="form-select" required>
                            <option value="user">User (Buy products)</option>
                            <option value="admin">Admin (Manage platform)</option>
                        </select>
                    </div>
                    <button type="submit" class="btn btn-primary w-full">
                        <i class="fas fa-user-plus"></i> Register
                    </button>
                </form>
                <p class="text-center mt-3">
                    Already have an account? <a href="#login" style="color: var(--primary-color); font-weight: 500;">Login here</a>
                </p>
            </div>
        </div>
    `;
    
    document.getElementById('register-form').addEventListener('submit', handleRegister);
}

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
    
    try {
        const response = await fetch(`https://${CONFIG.PROJECT_ID}.supabase.co/auth/v1/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': CONFIG.SUPABASE_ANON_KEY
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok && data.user) {
            // Create user profile
            await fetch(`https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${data.access_token || CONFIG.SUPABASE_ANON_KEY}`,
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify({
                    user_id: data.user.id,
                    email,
                    name,
                    role
                })
            });
            
            showToast('Registration successful! Please login with your credentials.', 'success');
            navigateTo('login');
        } else {
            showToast(data.error_description || data.msg || 'Registration failed', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-user-plus"></i> Register';
        }
    } catch (error) {
        showToast('An error occurred during registration. Please try again.', 'error');
        console.error('Registration error:', error);
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-user-plus"></i> Register';
    }
}

function logout() {
    state.user = null;
    state.accessToken = null;
    localStorage.removeItem('farmerspalate_user');
    localStorage.removeItem('farmerspalate_token');
    showToast('Logged out successfully', 'success');
    navigateTo('home');
}

// ==========================================
// PRODUCT LIST
// ==========================================
async function renderProductList() {
    const mainContent = document.getElementById('main-content');
    
    mainContent.innerHTML = `
        <div class="container">
            <div class="filters-container">
                <h2 class="mb-2">Browse Fresh Products</h2>
                <p style="color: var(--gray-600); margin-bottom: 1rem;">Discover locally-sourced products from farmers in your community</p>
                <div class="filters-row">
                    <div class="form-group" style="margin-bottom: 0;">
                        <input type="text" id="search-input" class="form-input" placeholder="🔍 Search products...">
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <select id="category-select" class="form-select">
                            <option value="">All Categories</option>
                            <option value="Vegetables">🥬 Vegetables</option>
                            <option value="Fruits">🍎 Fruits</option>
                            <option value="Dairy">🥛 Dairy</option>
                            <option value="Meat">🥩 Meat</option>
                            <option value="Grains">🌾 Grains</option>
                            <option value="Other">📦 Other</option>
                        </select>
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <input type="number" id="min-price" class="form-input" placeholder="Min Price ($)">
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <input type="number" id="max-price" class="form-input" placeholder="Max Price ($)">
                    </div>
                </div>
            </div>
            <div id="products-container" class="products-grid">
                <div class="loading-container" style="grid-column: 1 / -1;">
                    <div class="spinner"></div>
                </div>
            </div>
        </div>
    `;
    
    // Add event listeners for filters
    document.getElementById('search-input').addEventListener('input', (e) => {
        state.filters.search = e.target.value;
        loadProducts();
    });
    
    document.getElementById('category-select').addEventListener('change', (e) => {
        state.filters.category = e.target.value;
        loadProducts();
    });
    
    document.getElementById('min-price').addEventListener('input', (e) => {
        state.filters.minPrice = e.target.value;
        loadProducts();
    });
    
    document.getElementById('max-price').addEventListener('input', (e) => {
        state.filters.maxPrice = e.target.value;
        loadProducts();
    });
    
    await loadProducts();
}

async function loadProducts() {
    try {
        let url = `https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/products?select=*`;
        
        const response = await fetch(url, {
            headers: {
                'apikey': CONFIG.SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${state.accessToken || CONFIG.SUPABASE_ANON_KEY}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }
        
        let products = await response.json();
        
        // Apply stock data from localStorage
        products = products.map(product => ({
            ...product,
            ...getStockData(product.id)
        }));
        
        // Apply filters
        if (state.filters.search) {
            const search = state.filters.search.toLowerCase();
            products = products.filter(p => 
                p.title.toLowerCase().includes(search) || 
                (p.description && p.description.toLowerCase().includes(search))
            );
        }
        
        if (state.filters.category) {
            products = products.filter(p => p.category === state.filters.category);
        }
        
        if (state.filters.minPrice) {
            products = products.filter(p => p.price >= parseFloat(state.filters.minPrice));
        }
        
        if (state.filters.maxPrice) {
            products = products.filter(p => p.price <= parseFloat(state.filters.maxPrice));
        }
        
        state.products = products;
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        const container = document.getElementById('products-container');
        if (container) {
            container.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Failed to load products. Please check your configuration.</p>
                </div>
            `;
        }
    }
}

function displayProducts(products) {
    const container = document.getElementById('products-container');
    
    if (!container) return;
    
    if (products.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <i class="fas fa-box-open"></i>
                <p>No products found</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = products.map(product => `
        <div class="product-card" onclick="navigateTo('product/${product.id}')">
            <img src="${product.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=300&fit=crop'}" 
                 alt="${product.title}" 
                 class="product-image"
                 onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=300&fit=crop'">
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-description">${product.description || ''}</p>
                <p class="product-price">$${parseFloat(product.price).toFixed(2)}</p>
                <div class="product-meta">
                    <span><i class="fas fa-layer-group"></i> ${product.category}</span>
                    <span class="${product.stock > 0 ? '' : 'badge badge-danger'}">${product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span>
                </div>
                <div class="product-meta">
                    <span><i class="fas fa-heart"></i> ${product.favorites || 0}</span>
                    <span><i class="fas fa-shopping-cart"></i> ${product.sold || 0} sold</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ==========================================
// PRODUCT DETAILS
// ==========================================
async function renderProductDetails(productId) {
    const mainContent = document.getElementById('main-content');
    
    mainContent.innerHTML = `
        <div class="container product-details-container">
            <div class="loading-container">
                <div class="spinner"></div>
            </div>
        </div>
    `;
    
    try {
        const response = await fetch(
            `https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/products?id=eq.${productId}`,
            {
                headers: {
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${state.accessToken || CONFIG.SUPABASE_ANON_KEY}`
                }
            }
        );
        
        const products = await response.json();
        if (!products || products.length === 0) {
            showToast('Product not found', 'error');
            navigateTo('home');
            return;
        }
        
        let product = products[0];
        product = { ...product, ...getStockData(product.id) };
        state.currentProduct = product;
        
        mainContent.innerHTML = `
            <div class="container product-details-container">
                <button class="btn btn-outline mb-3" onclick="navigateTo('home')">
                    <i class="fas fa-arrow-left"></i> Back to Products
                </button>
                <div class="product-details-grid">
                    <div>
                        <img src="${product.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop'}" 
                             alt="${product.title}" 
                             class="product-details-image"
                             onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop'">
                    </div>
                    <div>
                        <h1 class="mb-2">${product.title}</h1>
                        <p class="product-price mb-2">$${parseFloat(product.price).toFixed(2)}</p>
                        <div class="flex gap-2 mb-3">
                            <span class="badge badge-primary">${product.category}</span>
                            <span class="badge ${product.stock > 0 ? 'badge-success' : 'badge-danger'}">
                                ${product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                            </span>
                        </div>
                        <p class="mb-3" style="color: var(--gray-700); line-height: 1.6;">${product.description || ''}</p>
                        <div class="mb-3" style="padding: 1rem; background: var(--gray-50); border-radius: 0.375rem;">
                            <p style="margin-bottom: 0.5rem;"><strong><i class="fas fa-user"></i> Seller:</strong> ${product.seller_name || 'Unknown'}</p>
                            <p style="margin-bottom: 0;"><strong><i class="fas fa-map-marker-alt"></i> Location:</strong> ${product.location || 'Not specified'}</p>
                        </div>
                        <div class="flex gap-3 mb-3" style="color: var(--gray-600);">
                            <span><i class="fas fa-heart"></i> ${product.favorites || 0} favorites</span>
                            <span><i class="fas fa-shopping-cart"></i> ${product.sold || 0} sold</span>
                        </div>
                        ${state.user && product.stock > 0 ? `
                            <div class="form-group">
                                <label class="form-label">Quantity</label>
                                <input type="number" id="quantity-input" class="form-input" 
                                       value="1" min="1" max="${product.stock}">
                            </div>
                            <button class="btn btn-primary w-full" onclick="proceedToCheckout()">
                                <i class="fas fa-shopping-cart"></i> Buy Now
                            </button>
                        ` : product.stock === 0 ? `
                            <div class="alert alert-warning">
                                <i class="fas fa-exclamation-triangle"></i> This product is currently out of stock
                            </div>
                        ` : `
                            <div class="alert alert-info">
                                <i class="fas fa-info-circle"></i> Please <a href="#login" style="color: var(--primary-color); font-weight: 500;">login</a> to purchase this product
                            </div>
                        `}
                        ${state.user && state.user.id === product.seller_id ? `
                            <button class="btn btn-outline w-full mt-2" onclick="editProduct('${product.id}')">
                                <i class="fas fa-edit"></i> Edit Product
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading product:', error);
        showToast('Failed to load product', 'error');
        navigateTo('home');
    }
}

function proceedToCheckout() {
    const quantityInput = document.getElementById('quantity-input');
    if (!quantityInput) return;
    
    const quantity = parseInt(quantityInput.value);
    const product = state.currentProduct;
    
    if (!product) {
        showToast('Product not found', 'error');
        return;
    }
    
    if (quantity < 1) {
        showToast('Please enter a valid quantity', 'error');
        return;
    }
    
    if (quantity > product.stock) {
        showToast('Not enough stock available', 'error');
        return;
    }
    
    renderCheckout(product, quantity);
}

// ==========================================
// CHECKOUT
// ==========================================
function renderCheckout(product, quantity) {
    const mainContent = document.getElementById('main-content');
    const totalPrice = product.price * quantity;
    
    mainContent.innerHTML = `
        <div class="container checkout-container">
            <button class="btn btn-outline mb-3" onclick="navigateTo('product/${product.id}')">
                <i class="fas fa-arrow-left"></i> Back to Product
            </button>
            
            <div class="card">
                <div class="card-header" style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: white;">
                    <h1 style="margin: 0; font-size: 2rem;">Checkout</h1>
                    <p style="margin: 0.5rem 0 0; opacity: 0.9;">Complete your purchase</p>
                </div>
                
                <div class="card-body">
                    <div class="checkout-grid">
                        <div>
                            <h2 class="mb-3">Order Summary</h2>
                            <div class="card" style="background: var(--gray-50);">
                                <div class="card-body">
                                    <div class="flex gap-2 mb-3">
                                        <img src="${product.image}" alt="${product.title}" 
                                             style="width: 80px; height: 80px; object-fit: cover; border-radius: 0.375rem;">
                                        <div style="flex: 1;">
                                            <h3 style="margin-bottom: 0.25rem;">${product.title}</h3>
                                            <p style="color: var(--gray-600); font-size: 0.875rem; margin: 0;">
                                                Seller: ${product.seller_name}
                                            </p>
                                            <p style="color: var(--gray-600); font-size: 0.875rem; margin: 0.25rem 0 0;">
                                                $${product.price.toFixed(2)} × ${quantity}
                                            </p>
                                        </div>
                                    </div>
                                    <div style="border-top: 1px solid var(--gray-300); padding-top: 1rem;">
                                        <div class="flex justify-between mb-1">
                                            <span style="color: var(--gray-600);">Subtotal:</span>
                                            <span>$${totalPrice.toFixed(2)}</span>
                                        </div>
                                        <div class="flex justify-between mb-2">
                                            <span style="color: var(--gray-600);">Processing Fee:</span>
                                            <span>$0.00</span>
                                        </div>
                                        <div class="flex justify-between" style="border-top: 1px solid var(--gray-300); padding-top: 0.5rem;">
                                            <span style="font-weight: 600;">Total:</span>
                                            <span style="font-size: 1.5rem; color: var(--primary-color); font-weight: bold;">
                                                $${totalPrice.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="alert alert-warning mt-3">
                                <strong><i class="fas fa-info-circle"></i> Pickup Information:</strong> Please claim your order at the store location after 7 working days. 
                                Bring your order confirmation when picking up.
                            </div>
                        </div>
                        
                        <div>
                            <h2 class="mb-3">Payment Method</h2>
                            <div class="form-group">
                                <div style="border: 2px solid var(--gray-300); border-radius: 0.5rem; padding: 1rem; margin-bottom: 1rem; cursor: pointer; transition: all 0.2s;" 
                                     id="payment-cash-card" onclick="selectPaymentMethod('cash')">
                                    <label class="form-label" style="cursor: pointer; margin: 0;">
                                        <input type="radio" name="payment" value="cash" id="payment-cash" 
                                               style="margin-right: 0.5rem;" checked>
                                        <i class="fas fa-wallet"></i> Cash on Pickup
                                    </label>
                                    <p style="color: var(--gray-600); font-size: 0.875rem; margin: 0.5rem 0 0 1.5rem;">
                                        Pay with cash when you pick up your order. Please bring exact change if possible.
                                    </p>
                                </div>
                                
                                <div style="border: 2px solid var(--gray-300); border-radius: 0.5rem; padding: 1rem; cursor: pointer; transition: all 0.2s;" 
                                     id="payment-online-card" onclick="selectPaymentMethod('online')">
                                    <label class="form-label" style="cursor: pointer; margin: 0;">
                                        <input type="radio" name="payment" value="online" id="payment-online" 
                                               style="margin-right: 0.5rem;">
                                        <i class="fas fa-credit-card"></i> Pay Online
                                    </label>
                                    <p style="color: var(--gray-600); font-size: 0.875rem; margin: 0.5rem 0 0 1.5rem;">
                                        Pay securely online using QR code. Instant confirmation after payment.
                                    </p>
                                </div>
                            </div>
                            
                            <div id="qr-container" class="hidden mb-3"></div>
                            
                            <button class="btn btn-primary w-full" id="complete-order-btn" onclick="processPayment('${product.id}', ${quantity}, ${totalPrice})">
                                <i class="fas fa-check"></i> Complete Order
                            </button>
                            
                            <p class="text-center mt-2" style="font-size: 0.75rem; color: var(--gray-500);">
                                By completing this purchase, you agree to our terms and conditions
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Style the selected payment method card
    selectPaymentMethod('cash');
}

function selectPaymentMethod(method) {
    const cashCard = document.getElementById('payment-cash-card');
    const onlineCard = document.getElementById('payment-online-card');
    const cashRadio = document.getElementById('payment-cash');
    const onlineRadio = document.getElementById('payment-online');
    const qrContainer = document.getElementById('qr-container');
    const completeBtn = document.getElementById('complete-order-btn');
    
    if (method === 'cash') {
        cashRadio.checked = true;
        cashCard.style.borderColor = 'var(--primary-color)';
        cashCard.style.backgroundColor = 'rgba(37, 99, 235, 0.05)';
        onlineCard.style.borderColor = 'var(--gray-300)';
        onlineCard.style.backgroundColor = 'transparent';
        qrContainer.classList.add('hidden');
        completeBtn.innerHTML = '<i class="fas fa-check"></i> Complete Order';
    } else {
        onlineRadio.checked = true;
        onlineCard.style.borderColor = 'var(--primary-color)';
        onlineCard.style.backgroundColor = 'rgba(37, 99, 235, 0.05)';
        cashCard.style.borderColor = 'var(--gray-300)';
        cashCard.style.backgroundColor = 'transparent';
        showQRCode();
        completeBtn.innerHTML = '<i class="fas fa-qrcode"></i> Confirm Payment';
    }
}

function showQRCode() {
    const container = document.getElementById('qr-container');
    if (!container) return;
    
    container.classList.remove('hidden');
    
    const product = state.currentProduct;
    const uniqueId = `TFP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const paymentData = JSON.stringify({
        merchantId: 'FARMERS_PALATE_001',
        orderId: uniqueId,
        amount: (product.price * parseInt(document.getElementById('quantity-input')?.value || 1)).toFixed(2),
        currency: 'USD',
        productName: product.title,
        timestamp: new Date().toISOString()
    });
    
    container.innerHTML = `
        <div class="text-center">
            <h3 class="mb-2"><i class="fas fa-qrcode"></i> Scan to Pay</h3>
            <div id="qrcode" class="qr-code-container"></div>
            <p class="mt-2" style="font-size: 0.875rem; color: var(--gray-600);">
                Scan this QR code with your banking app
            </p>
            <button class="btn btn-secondary w-full mt-2" onclick="simulateQRScan()">
                <i class="fas fa-check-circle"></i> Simulate QR Scan (Demo)
            </button>
        </div>
    `;
    
    // Generate QR code
    if (typeof QRCode !== 'undefined') {
        new QRCode(document.getElementById('qrcode'), {
            text: paymentData,
            width: 200,
            height: 200,
            colorDark: '#000000',
            colorLight: '#ffffff',
        });
    }
}

function simulateQRScan() {
    showToast('QR Code scanned successfully! Processing payment...', 'success');
    setTimeout(() => {
        const btn = document.getElementById('complete-order-btn');
        if (btn) btn.click();
    }, 1000);
}

async function processPayment(productId, quantity, totalPrice) {
    const btn = document.getElementById('complete-order-btn');
    if (!btn) return;
    
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    
    try {
        const response = await fetch(
            `https://${CONFIG.PROJECT_ID}.supabase.co/functions/v1/make-server-0ee4fe7d/orders`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${state.accessToken}`
                },
                body: JSON.stringify({
                    productId,
                    quantity
                })
            }
        );
        
        if (response.ok) {
            // Update localStorage stock
            decreaseStock(productId, quantity);
            
            showToast('Purchase successful! Your order has been confirmed. Please claim your order at the store location after 7 working days.', 'success');
            setTimeout(() => navigateTo('dashboard'), 2000);
        } else {
            const data = await response.json();
            showToast(data.error || 'Purchase failed. Please try again.', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-check"></i> Complete Order';
        }
    } catch (error) {
        console.error('Payment error:', error);
        showToast('An error occurred during payment. Please try again.', 'error');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-check"></i> Complete Order';
    }
}

// ==========================================
// DASHBOARDS
// ==========================================
async function renderUserDashboard() {
    const mainContent = document.getElementById('main-content');
    
    mainContent.innerHTML = `
        <div class="container">
            <h1 class="mb-4"><i class="fas fa-chart-line"></i> My Dashboard</h1>
            <div class="loading-container">
                <div class="spinner"></div>
            </div>
        </div>
    `;
    
    try {
        // Fetch user's products
        const productsResponse = await fetch(
            `https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/products?seller_id=eq.${state.user.id}`,
            {
                headers: {
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${state.accessToken}`
                }
            }
        );
        let products = await productsResponse.json();
        products = products.map(p => ({ ...p, ...getStockData(p.id) }));
        
        // Fetch user's orders
        const ordersResponse = await fetch(
            `https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/orders?buyer_id=eq.${state.user.id}&select=*,products(*)`,
            {
                headers: {
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${state.accessToken}`
                }
            }
        );
        const orders = await ordersResponse.json();
        
        const totalRevenue = products.reduce((sum, p) => sum + (p.price * (p.sold || 0)), 0);
        const totalSpent = orders.reduce((sum, o) => sum + (o.total_price || 0), 0);
        
        mainContent.innerHTML = `
            <div class="container">
                <h1 class="mb-4"><i class="fas fa-chart-line"></i> My Dashboard</h1>
                
                <div class="dashboard-grid">
                    <div class="stat-card">
                        <div class="stat-card-header">
                            <div>
                                <div class="stat-card-value">${products.length}</div>
                                <div class="stat-card-label">My Products</div>
                            </div>
                            <div class="stat-card-icon" style="background: #dbeafe; color: var(--primary-color);">
                                <i class="fas fa-box"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-card-header">
                            <div>
                                <div class="stat-card-value">$${totalRevenue.toFixed(2)}</div>
                                <div class="stat-card-label">Total Revenue</div>
                            </div>
                            <div class="stat-card-icon" style="background: #d1fae5; color: var(--secondary-color);">
                                <i class="fas fa-dollar-sign"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-card-header">
                            <div>
                                <div class="stat-card-value">${orders.length}</div>
                                <div class="stat-card-label">My Orders</div>
                            </div>
                            <div class="stat-card-icon" style="background: #fef3c7; color: var(--warning-color);">
                                <i class="fas fa-shopping-cart"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-card-header">
                            <div>
                                <div class="stat-card-value">$${totalSpent.toFixed(2)}</div>
                                <div class="stat-card-label">Total Spent</div>
                            </div>
                            <div class="stat-card-icon" style="background: #fee2e2; color: var(--danger-color);">
                                <i class="fas fa-credit-card"></i>
                            </div>
                        </div>
                    </div>
                </div>
                
                <h2 class="mb-3 mt-4"><i class="fas fa-box"></i> My Products</h2>
                ${products.length > 0 ? `
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Sold</th>
                                    <th>Revenue</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${products.map(product => `
                                    <tr>
                                        <td>
                                            <div class="flex items-center gap-2">
                                                <img src="${product.image}" alt="${product.title}" 
                                                     style="width: 50px; height: 50px; object-fit: cover; border-radius: 0.25rem;">
                                                <span>${product.title}</span>
                                            </div>
                                        </td>
                                        <td>$${product.price.toFixed(2)}</td>
                                        <td><span class="badge ${product.stock > 0 ? 'badge-success' : 'badge-danger'}">${product.stock}</span></td>
                                        <td>${product.sold || 0}</td>
                                        <td>$${(product.price * (product.sold || 0)).toFixed(2)}</td>
                                        <td>
                                            <button class="btn btn-outline" style="padding: 0.5rem 1rem; font-size: 0.875rem;" 
                                                    onclick="editProduct('${product.id}')">
                                                <i class="fas fa-edit"></i> Edit
                                            </button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div class="empty-state">
                        <i class="fas fa-box-open"></i>
                        <p>You haven't listed any products yet.</p>
                        <a href="#add-product" class="btn btn-primary mt-2">
                            <i class="fas fa-plus"></i> Add Your First Product
                        </a>
                    </div>
                `}
                
                <h2 class="mb-3 mt-4"><i class="fas fa-shopping-cart"></i> My Orders</h2>
                ${orders.length > 0 ? `
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Total</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${orders.map(order => `
                                    <tr>
                                        <td><code>${order.id.substring(0, 8)}...</code></td>
                                        <td>${order.products?.title || 'N/A'}</td>
                                        <td>${order.quantity}</td>
                                        <td>$${order.total_price.toFixed(2)}</td>
                                        <td>${new Date(order.created_at).toLocaleDateString()}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div class="empty-state">
                        <i class="fas fa-shopping-cart"></i>
                        <p>You haven't placed any orders yet.</p>
                        <a href="#home" class="btn btn-primary mt-2">
                            <i class="fas fa-store"></i> Browse Products
                        </a>
                    </div>
                `}
            </div>
        `;
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showToast('Failed to load dashboard', 'error');
    }
}

async function renderAdminDashboard() {
    const mainContent = document.getElementById('main-content');
    
    mainContent.innerHTML = `
        <div class="container">
            <h1 class="mb-4"><i class="fas fa-crown"></i> Admin Dashboard</h1>
            <div class="loading-container">
                <div class="spinner"></div>
            </div>
        </div>
    `;
    
    try {
        // Fetch all data
        const [productsResponse, ordersResponse, usersResponse] = await Promise.all([
            fetch(`https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/products`, {
                headers: {
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${state.accessToken}`
                }
            }),
            fetch(`https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/orders`, {
                headers: {
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${state.accessToken}`
                }
            }),
            fetch(`https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/users`, {
                headers: {
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${state.accessToken}`
                }
            })
        ]);
        
        let products = await productsResponse.json();
        products = products.map(p => ({ ...p, ...getStockData(p.id) }));
        const orders = await ordersResponse.json();
        const users = await usersResponse.json();
        
        const totalRevenue = orders.reduce((sum, o) => sum + (o.total_price || 0), 0);
        
        mainContent.innerHTML = `
            <div class="container">
                <h1 class="mb-4"><i class="fas fa-crown"></i> Admin Dashboard</h1>
                
                <div class="dashboard-grid">
                    <div class="stat-card">
                        <div class="stat-card-header">
                            <div>
                                <div class="stat-card-value">${products.length}</div>
                                <div class="stat-card-label">Total Products</div>
                            </div>
                            <div class="stat-card-icon" style="background: #dbeafe; color: var(--primary-color);">
                                <i class="fas fa-box"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-card-header">
                            <div>
                                <div class="stat-card-value">${users.length}</div>
                                <div class="stat-card-label">Total Users</div>
                            </div>
                            <div class="stat-card-icon" style="background: #d1fae5; color: var(--secondary-color);">
                                <i class="fas fa-users"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-card-header">
                            <div>
                                <div class="stat-card-value">${orders.length}</div>
                                <div class="stat-card-label">Total Orders</div>
                            </div>
                            <div class="stat-card-icon" style="background: #fef3c7; color: var(--warning-color);">
                                <i class="fas fa-shopping-cart"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-card-header">
                            <div>
                                <div class="stat-card-value">$${totalRevenue.toFixed(2)}</div>
                                <div class="stat-card-label">Total Revenue</div>
                            </div>
                            <div class="stat-card-icon" style="background: #fee2e2; color: var(--danger-color);">
                                <i class="fas fa-dollar-sign"></i>
                            </div>
                        </div>
                    </div>
                </div>
                
                <h2 class="mb-3 mt-4"><i class="fas fa-box"></i> All Products</h2>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Seller</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Sold</th>
                                <th>Category</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${products.map(product => `
                                <tr>
                                    <td>
                                        <div class="flex items-center gap-2">
                                            <img src="${product.image}" alt="${product.title}" 
                                                 style="width: 50px; height: 50px; object-fit: cover; border-radius: 0.25rem;">
                                            <span>${product.title}</span>
                                        </div>
                                    </td>
                                    <td>${product.seller_name}</td>
                                    <td>$${product.price.toFixed(2)}</td>
                                    <td><span class="badge ${product.stock > 0 ? 'badge-success' : 'badge-danger'}">${product.stock}</span></td>
                                    <td>${product.sold || 0}</td>
                                    <td><span class="badge badge-primary">${product.category}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                
                <h2 class="mb-3 mt-4"><i class="fas fa-shopping-cart"></i> Recent Orders</h2>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Buyer</th>
                                <th>Quantity</th>
                                <th>Total</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${orders.slice(0, 10).map(order => `
                                <tr>
                                    <td><code>${order.id.substring(0, 8)}...</code></td>
                                    <td><code>${order.buyer_id.substring(0, 8)}...</code></td>
                                    <td>${order.quantity}</td>
                                    <td>$${order.total_price.toFixed(2)}</td>
                                    <td>${new Date(order.created_at).toLocaleDateString()}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        showToast('Failed to load admin dashboard', 'error');
    }
}

// ==========================================
// PRODUCT MANAGEMENT (remaining in next part)
// ==========================================
function renderAddProduct() {
    const mainContent = document.getElementById('main-content');
    
    mainContent.innerHTML = `
        <div class="container" style="max-width: 800px;">
            <h1 class="mb-4"><i class="fas fa-plus"></i> Add New Product</h1>
            <div class="card">
                <div class="card-body">
                    <form id="product-form">
                        <div class="form-group">
                            <label class="form-label">Product Title *</label>
                            <input type="text" id="title" class="form-input" required placeholder="e.g., Fresh Organic Tomatoes">
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Description *</label>
                            <textarea id="description" class="form-textarea" required placeholder="Describe your product..."></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Price ($) *</label>
                            <input type="number" id="price" class="form-input" step="0.01" min="0" required placeholder="0.00">
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Stock Quantity *</label>
                            <input type="number" id="stock" class="form-input" min="0" required placeholder="0">
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Category *</label>
                            <select id="category" class="form-select" required>
                                <option value="">Select a category</option>
                                <option value="Vegetables">🥬 Vegetables</option>
                                <option value="Fruits">🍎 Fruits</option>
                                <option value="Dairy">🥛 Dairy</option>
                                <option value="Meat">🥩 Meat</option>
                                <option value="Grains">🌾 Grains</option>
                                <option value="Other">📦 Other</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Location *</label>
                            <input type="text" id="location" class="form-input" required placeholder="e.g., Downtown Farmers Market">
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Image URL *</label>
                            <input type="url" id="image" class="form-input" required placeholder="https://example.com/image.jpg">
                            <small style="color: var(--gray-600); display: block; margin-top: 0.25rem;">
                                Enter a URL to an image of your product (e.g., from Unsplash or Imgur)
                            </small>
                        </div>
                        
                        <div class="flex gap-2">
                            <button type="submit" class="btn btn-primary" style="flex: 1;">
                                <i class="fas fa-plus"></i> Add Product
                            </button>
                            <button type="button" class="btn btn-outline" onclick="navigateTo('dashboard')" style="flex: 1;">
                                <i class="fas fa-times"></i> Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('product-form').addEventListener('submit', handleAddProduct);
}

async function handleAddProduct(e) {
    e.preventDefault();
    
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
    
    const productData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        price: parseFloat(document.getElementById('price').value),
        stock: parseInt(document.getElementById('stock').value),
        category: document.getElementById('category').value,
        location: document.getElementById('location').value,
        image: document.getElementById('image').value,
        seller_id: state.user.id,
        seller_name: state.user.name || state.user.email
    };
    
    try {
        const response = await fetch(`https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': CONFIG.SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${state.accessToken}`,
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(productData)
        });
        
        if (response.ok) {
            const products = await response.json();
            if (products && products.length > 0) {
                // Initialize stock in localStorage
                updateStockData(products[0].id, {
                    stock: productData.stock,
                    sold: 0,
                    favorites: 0
                });
            }
            showToast('Product added successfully!', 'success');
            navigateTo('dashboard');
        } else {
            const error = await response.json();
            showToast(error.message || 'Failed to add product', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-plus"></i> Add Product';
        }
    } catch (error) {
        console.error('Error adding product:', error);
        showToast('An error occurred while adding the product', 'error');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-plus"></i> Add Product';
    }
}

async function editProduct(productId) {
    try {
        const response = await fetch(
            `https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/products?id=eq.${productId}`,
            {
                headers: {
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${state.accessToken}`
                }
            }
        );
        
        const products = await response.json();
        if (!products || products.length === 0) return;
        
        let product = products[0];
        product = { ...product, ...getStockData(product.id) };
        
        const mainContent = document.getElementById('main-content');
        
        mainContent.innerHTML = `
            <div class="container" style="max-width: 800px;">
                <h1 class="mb-4"><i class="fas fa-edit"></i> Edit Product</h1>
                <div class="card">
                    <div class="card-body">
                        <form id="edit-product-form">
                            <div class="form-group">
                                <label class="form-label">Product Title *</label>
                                <input type="text" id="title" class="form-input" value="${product.title}" required>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Description *</label>
                                <textarea id="description" class="form-textarea" required>${product.description || ''}</textarea>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Price ($) *</label>
                                <input type="number" id="price" class="form-input" step="0.01" min="0" value="${product.price}" required>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Stock Quantity *</label>
                                <input type="number" id="stock" class="form-input" min="0" value="${product.stock}" required>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Category *</label>
                                <select id="category" class="form-select" required>
                                    <option value="Vegetables" ${product.category === 'Vegetables' ? 'selected' : ''}>🥬 Vegetables</option>
                                    <option value="Fruits" ${product.category === 'Fruits' ? 'selected' : ''}>🍎 Fruits</option>
                                    <option value="Dairy" ${product.category === 'Dairy' ? 'selected' : ''}>🥛 Dairy</option>
                                    <option value="Meat" ${product.category === 'Meat' ? 'selected' : ''}>🥩 Meat</option>
                                    <option value="Grains" ${product.category === 'Grains' ? 'selected' : ''}>🌾 Grains</option>
                                    <option value="Other" ${product.category === 'Other' ? 'selected' : ''}>📦 Other</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Location *</label>
                                <input type="text" id="location" class="form-input" value="${product.location || ''}" required>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Image URL *</label>
                                <input type="url" id="image" class="form-input" value="${product.image || ''}" required>
                            </div>
                            
                            <div class="flex gap-2">
                                <button type="submit" class="btn btn-primary" style="flex: 1;">
                                    <i class="fas fa-save"></i> Save Changes
                                </button>
                                <button type="button" class="btn btn-danger" onclick="deleteProduct('${product.id}')" style="flex: 1;">
                                    <i class="fas fa-trash"></i> Delete
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('edit-product-form').addEventListener('submit', (e) => handleEditProduct(e, productId));
    } catch (error) {
        console.error('Error loading product:', error);
        showToast('Failed to load product', 'error');
    }
}

async function handleEditProduct(e, productId) {
    e.preventDefault();
    
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    
    const productData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        price: parseFloat(document.getElementById('price').value),
        stock: parseInt(document.getElementById('stock').value),
        category: document.getElementById('category').value,
        location: document.getElementById('location').value,
        image: document.getElementById('image').value
    };
    
    try {
        const response = await fetch(
            `https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/products?id=eq.${productId}`,
            {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${state.accessToken}`
                },
                body: JSON.stringify(productData)
            }
        );
        
        if (response.ok) {
            // Update stock in localStorage
            const currentStock = getStockData(productId);
            updateStockData(productId, {
                ...currentStock,
                stock: productData.stock
            });
            showToast('Product updated successfully!', 'success');
            navigateTo('dashboard');
        } else {
            showToast('Failed to update product', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
        }
    } catch (error) {
        console.error('Error updating product:', error);
        showToast('An error occurred', 'error');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
    }
}

async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;
    
    try {
        const response = await fetch(
            `https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/products?id=eq.${productId}`,
            {
                method: 'DELETE',
                headers: {
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${state.accessToken}`
                }
            }
        );
        
        if (response.ok) {
            // Remove from localStorage
            removeStockData(productId);
            showToast('Product deleted successfully!', 'success');
            navigateTo('dashboard');
        } else {
            showToast('Failed to delete product', 'error');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        showToast('An error occurred', 'error');
    }
}

// ==========================================
// PROFILE
// ==========================================
function renderProfile() {
    const mainContent = document.getElementById('main-content');
    
    mainContent.innerHTML = `
        <div class="container" style="max-width: 600px;">
            <h1 class="mb-4"><i class="fas fa-user"></i> Profile Settings</h1>
            <div class="card">
                <div class="card-body">
                    <form id="profile-form">
                        <div class="form-group">
                            <label class="form-label">Full Name</label>
                            <input type="text" id="name" class="form-input" value="${state.user.name || ''}" required>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Email</label>
                            <input type="email" id="email" class="form-input" value="${state.user.email || ''}" disabled>
                            <small style="color: var(--gray-600); display: block; margin-top: 0.25rem;">
                                Email cannot be changed
                            </small>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Role</label>
                            <input type="text" class="form-input" value="${state.user.role || 'user'}" disabled>
                            <small style="color: var(--gray-600); display: block; margin-top: 0.25rem;">
                                Role cannot be changed
                            </small>
                        </div>
                        
                        <button type="submit" class="btn btn-primary w-full">
                            <i class="fas fa-save"></i> Save Changes
                        </button>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('profile-form').addEventListener('submit', handleProfileUpdate);
}

async function handleProfileUpdate(e) {
    e.preventDefault();
    
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    
    const name = document.getElementById('name').value;
    
    try {
        const response = await fetch(
            `https://${CONFIG.PROJECT_ID}.supabase.co/rest/v1/users?user_id=eq.${state.user.id}`,
            {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': CONFIG.SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${state.accessToken}`
                },
                body: JSON.stringify({ name })
            }
        );
        
        if (response.ok) {
            state.user.name = name;
            localStorage.setItem('farmerspalate_user', JSON.stringify(state.user));
            showToast('Profile updated successfully!', 'success');
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
        } else {
            showToast('Failed to update profile', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showToast('An error occurred', 'error');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
    }
}

// ==========================================
// ABOUT PAGE
// ==========================================
function renderAbout() {
    const mainContent = document.getElementById('main-content');
    
    mainContent.innerHTML = `
        <div class="container" style="max-width: 800px;">
            <h1 class="mb-4"><i class="fas fa-info-circle"></i> About The Farmer's Palate</h1>
            <div class="card">
                <div class="card-body">
                    <p class="mb-3" style="line-height: 1.8;">
                        Welcome to The Farmer's Palate, your premier destination for fresh, locally-sourced products 
                        directly from farmers and producers in your community.
                    </p>
                    <p class="mb-3" style="line-height: 1.8;">
                        Our platform connects local farmers and artisans with consumers who value quality, 
                        sustainability, and supporting their local economy.
                    </p>
                    
                    <h2 class="mb-2 mt-4"><i class="fas fa-bullseye"></i> Our Mission</h2>
                    <p class="mb-3" style="line-height: 1.8;">
                        To create a thriving marketplace that empowers local farmers and provides consumers 
                        with access to the freshest, highest-quality products while building stronger communities.
                    </p>
                    
                    <h2 class="mb-2 mt-4"><i class="fas fa-cog"></i> How It Works</h2>
                    <ul style="list-style: none; padding: 0;">
                        <li style="padding: 0.75rem; background: var(--gray-50); margin-bottom: 0.5rem; border-radius: 0.375rem;">
                            <i class="fas fa-check-circle" style="color: var(--secondary-color); margin-right: 0.5rem;"></i>
                            Browse products from local farmers and producers
                        </li>
                        <li style="padding: 0.75rem; background: var(--gray-50); margin-bottom: 0.5rem; border-radius: 0.375rem;">
                            <i class="fas fa-check-circle" style="color: var(--secondary-color); margin-right: 0.5rem;"></i>
                            Purchase directly through our secure platform
                        </li>
                        <li style="padding: 0.75rem; background: var(--gray-50); margin-bottom: 0.5rem; border-radius: 0.375rem;">
                            <i class="fas fa-check-circle" style="color: var(--secondary-color); margin-right: 0.5rem;"></i>
                            Choose cash on pickup or online payment
                        </li>
                        <li style="padding: 0.75rem; background: var(--gray-50); margin-bottom: 0.5rem; border-radius: 0.375rem;">
                            <i class="fas fa-check-circle" style="color: var(--secondary-color); margin-right: 0.5rem;"></i>
                            Claim your order at the store location after 7 working days
                        </li>
                        <li style="padding: 0.75rem; background: var(--gray-50); border-radius: 0.375rem;">
                            <i class="fas fa-check-circle" style="color: var(--secondary-color); margin-right: 0.5rem;"></i>
                            Enjoy fresh, quality products while supporting local businesses
                        </li>
                    </ul>
                    
                    <div class="mt-4 text-center">
                        <a href="#register" class="btn btn-primary">
                            <i class="fas fa-user-plus"></i> Join Our Community
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ==========================================
// STOCK MANAGEMENT (localStorage)
// ==========================================
function loadStockData() {
    const data = localStorage.getItem('farmerspalate_stock');
    if (data) {
        try {
            state.stockData = JSON.parse(data);
        } catch (error) {
            console.error('Error loading stock data:', error);
            state.stockData = {};
        }
    }
}

function saveStockData() {
    localStorage.setItem('farmerspalate_stock', JSON.stringify(state.stockData));
}

function getStockData(productId) {
    return state.stockData[productId] || {};
}

function updateStockData(productId, data) {
    state.stockData[productId] = data;
    saveStockData();
}

function decreaseStock(productId, quantity) {
    const current = getStockData(productId);
    const newStock = Math.max(0, (current.stock || 0) - quantity);
    const newSold = (current.sold || 0) + quantity;
    
    updateStockData(productId, {
        ...current,
        stock: newStock,
        sold: newSold
    });
    
    return true;
}

function removeStockData(productId) {
    delete state.stockData[productId];
    saveStockData();
}

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
    
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

// ==========================================
// GLOBAL FUNCTIONS
// ==========================================
window.navigateTo = navigateTo;
window.logout = logout;
window.proceedToCheckout = proceedToCheckout;
window.selectPaymentMethod = selectPaymentMethod;
window.simulateQRScan = simulateQRScan;
window.processPayment = processPayment;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
