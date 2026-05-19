// ShopPro v5.3 - FINAL COMPLETE WORKING VERSION
var SUPER_CODE = 'SUPER2024';
var ADMIN_CODE = 'ADMIN2024';
var MAX_ADMINS = 3;

// ========== INITIALIZE DATA ==========
function initData() {
  if (!localStorage.getItem('superAdmin')) {
    localStorage.setItem('superAdmin', JSON.stringify({
      id: 1000, firstName: 'Master', lastName: 'Admin',
      email: 'super@shop.com', password: 'super123',
      role: 'superadmin', status: 'active', permissions: []
    }));
  }

  if (!localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify([
      { id: 1, firstName: 'Admin', lastName: 'One', email: 'admin@shop.com', password: 'admin123', role: 'admin', status: 'active', permissions: [] },
      { id: 2, firstName: 'Store', lastName: 'Manager', email: 'manager@shop.com', password: 'manager123', role: 'manager', status: 'active', permissions: [] },
      { id: 3, firstName: 'Sales', lastName: 'Person', email: 'sales@shop.com', password: 'sales123', role: 'sales', status: 'active', permissions: [] },
      { id: 4, firstName: 'HR', lastName: 'Manager', email: 'hr@shop.com', password: 'hr123', role: 'hr', status: 'active', permissions: ['manage_attendance'] }
    ]));
  }

  if (!localStorage.getItem('products')) {
    localStorage.setItem('products', JSON.stringify([
      { id: 1, name: 'Organic Coffee', category: 'Beverages', price: 12.99, quantity: 50, lowStockAlert: 10, desc: 'Premium Arabica' },
      { id: 2, name: 'Fresh Milk', category: 'Dairy', price: 3.99, quantity: 100, lowStockAlert: 20, desc: 'Whole milk 1L' },
      { id: 3, name: 'Wheat Bread', category: 'Bakery', price: 2.49, quantity: 5, lowStockAlert: 15, desc: 'Fresh baked' },
      { id: 4, name: 'Tomato Sauce', category: 'Snacks', price: 4.99, quantity: 8, lowStockAlert: 20, desc: 'Italian 500ml' },
      { id: 5, name: 'Mineral Water', category: 'Beverages', price: 1.99, quantity: 200, lowStockAlert: 30, desc: 'Spring 500ml' },
      { id: 6, name: 'Chocolate Bar', category: 'Snacks', price: 2.99, quantity: 75, lowStockAlert: 15, desc: 'Dark 100g' },
      { id: 7, name: 'Orange Juice', category: 'Beverages', price: 4.49, quantity: 0, lowStockAlert: 20, desc: 'Fresh 1L' },
      { id: 8, name: 'Cheddar Cheese', category: 'Dairy', price: 5.99, quantity: 25, lowStockAlert: 10, desc: 'Aged 200g' }
    ]));
  }

  if (!localStorage.getItem('attendance')) localStorage.setItem('attendance', '[]');
  if (!localStorage.getItem('salesHistory')) localStorage.setItem('salesHistory', '[]');
  if (!localStorage.getItem('employeeHistory')) localStorage.setItem('employeeHistory', '[]');
  if (!localStorage.getItem('activityLog')) localStorage.setItem('activityLog', '[]');
  if (!localStorage.getItem('categories')) {
    localStorage.setItem('categories', JSON.stringify(['Beverages', 'Dairy', 'Bakery', 'Snacks']));
  }
}

// ========== HELPERS ==========
function getEl(id) { return document.getElementById(id); }

function currentUser() {
  try { return JSON.parse(localStorage.getItem('currentUser')); } catch(e) { return null; }
}

function isSuper() { var u = currentUser(); return u && u.role === 'superadmin'; }
function isAdmin() { var u = currentUser(); return u && (u.role === 'admin' || u.role === 'superadmin'); }
function isSalesOnly() { var u = currentUser(); return u && !isSuper() && u.permissions && u.permissions.indexOf('sales_only') !== -1; }
function canSell() { var u = currentUser(); return u && (isAdmin() || u.role === 'sales' || isSalesOnly()); }
function canManageProducts() { var u = currentUser(); return u && (isAdmin() || (u.permissions && u.permissions.indexOf('manage_products') !== -1)); }
function canManageUsers() { var u = currentUser(); return u && (isAdmin() || (u.permissions && u.permissions.indexOf('manage_users') !== -1)); }
function canManageAttendance() { var u = currentUser(); return u && (isAdmin() || (u.permissions && u.permissions.indexOf('manage_attendance') !== -1)); }
function canViewReports() { var u = currentUser(); return u && (isAdmin() || (u.permissions && u.permissions.indexOf('view_reports') !== -1)); }
function canAccessSettings() { var u = currentUser(); return u && (isAdmin() || (u.permissions && u.permissions.indexOf('access_settings') !== -1)); }

function roleDisp(r) {
  var roles = { 'superadmin': 'Super Admin', 'admin': 'Administrator', 'manager': 'Store Manager', 'sales': 'Sales Person', 'hr': 'HR Manager' };
  return roles[r] || r;
}

function fmtMoney(v) { return '$' + parseFloat(v).toFixed(2); }

function toast(msg, type) {
  type = type || 'info';
  var old = document.querySelector('.toast');
  if (old) old.remove();
  var d = document.createElement('div');
  var bg = type === 'success' ? '#28a745' : (type === 'error' ? '#dc3545' : '#4A90E2');
  d.style.cssText = 'position:fixed;top:20px;right:20px;padding:12px 20px;border-radius:8px;color:#fff;z-index:9999;background:' + bg + ';box-shadow:0 4px 12px rgba(0,0,0,0.3);font-family:Arial;font-size:14px;';
  d.textContent = msg;
  document.body.appendChild(d);
  setTimeout(function() { d.remove(); }, 3000);
}

function logActivity(action, user) {
  try {
    var log = JSON.parse(localStorage.getItem('activityLog') || '[]');
    log.push({ id: Date.now(), timestamp: new Date().toISOString(), action: action, user: user || 'System' });
    if (log.length > 500) log = log.slice(log.length - 500);
    localStorage.setItem('activityLog', JSON.stringify(log));
  } catch(e) {}
}

// ========== AUTH ==========
function checkAuth() {
  var u = localStorage.getItem('currentUser');
  var page = window.location.pathname.split('/').pop();
  if (!u && ['index.html','login.html','register.html',''].indexOf(page) === -1) {
    window.location.href = 'login.html';
  }
  return u ? JSON.parse(u) : null;
}

function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = 'login.html';
}

// ========== LOGIN ==========
function setupLogin() {
  var form = getEl('loginForm');
  if (!form) return;
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var email = getEl('loginEmail').value.trim();
    var pw = getEl('loginPassword').value;
    if (!email || !pw) { toast('Fill all fields', 'error'); return; }
    
    var sa = JSON.parse(localStorage.getItem('superAdmin'));
    if (sa && sa.email === email && sa.password === pw && sa.status === 'active') {
      var sess = { id: sa.id, firstName: sa.firstName, lastName: sa.lastName, email: sa.email, role: sa.role, status: sa.status, permissions: sa.permissions || [] };
      localStorage.setItem('currentUser', JSON.stringify(sess));
      toast('Welcome Super Admin!', 'success');
      setTimeout(function() { window.location.href = 'dashboard.html'; }, 500);
      return;
    }
    
    var users = JSON.parse(localStorage.getItem('users') || '[]');
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === email && users[i].password === pw && users[i].status === 'active') {
        var sess = { id: users[i].id, firstName: users[i].firstName, lastName: users[i].lastName, email: users[i].email, role: users[i].role, status: users[i].status, permissions: users[i].permissions || [] };
        localStorage.setItem('currentUser', JSON.stringify(sess));
        toast('Welcome ' + users[i].firstName + '!', 'success');
        setTimeout(function() { window.location.href = 'dashboard.html'; }, 500);
        return;
      }
    }
    toast('Invalid credentials', 'error');
  });
}

// ========== REGISTER ==========
function setupRegister() {
  var form = getEl('registerForm');
  if (!form) return;
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var users = JSON.parse(localStorage.getItem('users') || '[]');
    var ac = 0;
    for (var i = 0; i < users.length; i++) { if (users[i].role === 'admin' && users[i].status === 'active') ac++; }
    if (ac >= MAX_ADMINS) { toast('Max ' + MAX_ADMINS + ' admins', 'error'); return; }
    
    var fn = getEl('firstName').value.trim();
    var ln = getEl('lastName').value.trim();
    var email = getEl('registerEmail').value.trim();
    var code = getEl('adminCode').value.trim();
    var pw = getEl('registerPassword').value;
    var cpw = getEl('confirmPassword').value;
    
    if (!fn || !ln || !email || !code || !pw) { toast('Fill all fields', 'error'); return; }
    if (code !== ADMIN_CODE) { toast('Invalid code', 'error'); return; }
    if (pw.length < 8) { toast('Password too short', 'error'); return; }
    if (pw !== cpw) { toast('Passwords mismatch', 'error'); return; }
    
    for (var i = 0; i < users.length; i++) { if (users[i].email === email) { toast('Email exists', 'error'); return; } }
    
    users.push({ id: Date.now(), firstName: fn, lastName: ln, email: email, password: pw, role: 'admin', status: 'active', permissions: [] });
    localStorage.setItem('users', JSON.stringify(users));
    toast('Admin created!', 'success');
    form.reset();
    setTimeout(function() { window.location.href = 'login.html'; }, 1000);
  });
}

// ========== DASHBOARD ==========
function loadDashboard() {
  var u = checkAuth();
  if (!u) return;
  if (isSalesOnly()) { window.location.href = 'stock.html'; return; }
  
  var userEl = getEl('currentUser');
  if (userEl) {
    var badge = '';
    if (isSuper()) badge = ' [SUPER ADMIN]';
    else if (u.role === 'admin') badge = ' [Admin]';
    userEl.innerHTML = u.firstName + ' ' + u.lastName + ' - ' + roleDisp(u.role) + badge;
  }
  
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  var users = JSON.parse(localStorage.getItem('users') || '[]');
  
  var tp = getEl('totalProducts');
  if (tp) tp.textContent = products.length;
  
  var sv = getEl('stockValue');
  if (sv) {
    var total = 0;
    for (var i = 0; i < products.length; i++) {
      total += (Number(products[i].price) || 0) * (Number(products[i].quantity) || 0);
    }
    sv.textContent = fmtMoney(total);
  }
  
  var ls = getEl('lowStock');
  if (ls) {
    var count = 0;
    for (var i = 0; i < products.length; i++) {
      if (products[i].quantity > 0 && products[i].quantity <= (products[i].lowStockAlert || 10)) count++;
    }
    ls.textContent = count;
  }
  
  var tu = getEl('totalUsers');
  if (tu) tu.textContent = users.length + 1;
  
  var tbody = getEl('recentProducts');
  if (tbody) {
    tbody.innerHTML = '';
    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;">No products</td></tr>';
    } else {
      for (var i = products.length - 1; i >= 0 && i >= products.length - 10; i--) {
        var p = products[i];
        var status = p.quantity === 0 ? 'Out' : (p.quantity <= (p.lowStockAlert || 10) ? 'Low' : 'In');
        var color = p.quantity === 0 ? '#dc3545' : (p.quantity <= (p.lowStockAlert || 10) ? '#f57c00' : '#28a745');
        var total = (Number(p.price) || 0) * (Number(p.quantity) || 0);
        tbody.innerHTML += '<tr>' +
          '<td>' + p.name + '</td>' +
          '<td>' + p.category + '</td>' +
          '<td>' + fmtMoney(p.price) + '</td>' +
          '<td>' + p.quantity + '</td>' +
          '<td>' + fmtMoney(total) + '</td>' +
          '<td style="color:' + color + ';font-weight:bold;">' + status + '</td>' +
          '</tr>';
      }
    }
  }
  
  loadSAPanel();
}

function loadSAPanel() {
  var panel = getEl('superAdminControls');
  if (!panel) return;
  
  if (isSuper()) {
    panel.style.display = 'block';
    panel.innerHTML = '<div style="background:#fff;border:3px solid #dc3545;border-radius:12px;padding:25px;margin-bottom:25px;">' +
      '<h2 style="color:#dc3545;margin:0 0 15px 0;">Super Admin Panel</h2>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:15px;">' +
      '<div style="background:#fff3cd;padding:15px;border-radius:8px;">' +
      '<h4 style="margin:0 0 10px 0;">Reset Demo</h4>' +
      '<button onclick="resetToDemo()" style="width:100%;padding:10px;background:#ffc107;color:#333;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Reset Demo</button>' +
      '</div>' +
      '<div style="background:#f8d7da;padding:15px;border-radius:8px;">' +
      '<h4 style="margin:0 0 10px 0;">Clear All Data</h4>' +
      '<button onclick="clearAllData()" style="width:100%;padding:10px;background:#dc3545;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Clear All</button>' +
      '</div></div></div>';
  } else {
    panel.style.display = 'none';
  }
}

function clearAllData() {
  if (!isSuper()) { toast('Only Super Admin', 'error'); return; }
  if (!confirm('Delete ALL data permanently? This cannot be undone!')) return;
  if (prompt('Type DELETE to confirm') !== 'DELETE') return;
  
  var sa = JSON.parse(localStorage.getItem('superAdmin'));
  localStorage.clear();
  if (sa) localStorage.setItem('superAdmin', JSON.stringify(sa));
  localStorage.setItem('users', '[]');
  localStorage.setItem('products', '[]');
  localStorage.setItem('attendance', '[]');
  localStorage.setItem('salesHistory', '[]');
  localStorage.setItem('employeeHistory', '[]');
  localStorage.setItem('activityLog', '[]');
  localStorage.setItem('categories', JSON.stringify(['Beverages', 'Dairy', 'Bakery', 'Snacks']));
  toast('All data cleared permanently', 'success');
  setTimeout(function() { window.location.reload(); }, 1000);
}

function resetToDemo() {
  if (!isSuper()) return;
  if (!confirm('Reset to demo data? This will replace all current data.')) return;
  var sa = JSON.parse(localStorage.getItem('superAdmin'));
  localStorage.clear();
  if (sa) localStorage.setItem('superAdmin', JSON.stringify(sa));
  initData();
  toast('Demo restored', 'success');
  setTimeout(function() { window.location.reload(); }, 1000);
}

// ========== STOCK / PRODUCTS ==========
function loadProducts() {
  var tbody = getEl('productsTable');
  if (!tbody) return;
  
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  var searchInput = getEl('searchProduct');
  var search = searchInput ? searchInput.value.toLowerCase() : '';
  var catFilter = getEl('filterCategory') ? getEl('filterCategory').value : '';
  var stockFilter = getEl('filterStock') ? getEl('filterStock').value : '';
  
  var filtered = [];
  for (var i = 0; i < products.length; i++) {
    var p = products[i];
    var matchSearch = true;
    if (search !== '') {
      matchSearch = p.name.toLowerCase().indexOf(search) !== -1 || 
                    p.category.toLowerCase().indexOf(search) !== -1 ||
                    p.id.toString().indexOf(search) !== -1;
    }
    var matchCat = catFilter === '' || p.category === catFilter;
    var matchStock = true;
    if (stockFilter === 'low') matchStock = p.quantity > 0 && p.quantity <= (p.lowStockAlert || 10);
    else if (stockFilter === 'out') matchStock = p.quantity === 0;
    else if (stockFilter === 'available') matchStock = p.quantity > (p.lowStockAlert || 10);
    
    if (matchSearch && matchCat && matchStock) filtered.push(p);
  }
  
  updateStockStats(products);
  loadCategoriesIntoFilter();
  
  tbody.innerHTML = '';
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:30px;">No products found</td></tr>';
  } else {
    var canSellNow = canSell();
    var canManage = canManageProducts();
    
    for (var i = 0; i < filtered.length; i++) {
      var p = filtered[i];
      var status = p.quantity === 0 ? 'Out' : (p.quantity <= (p.lowStockAlert || 10) ? 'Low' : 'In');
      var color = p.quantity === 0 ? '#dc3545' : (p.quantity <= (p.lowStockAlert || 10) ? '#f57c00' : '#28a745');
      var total = (Number(p.price) || 0) * (Number(p.quantity) || 0);
      
      var actions = '';
      if (canSellNow && p.quantity > 0) {
        actions += '<button onclick="openSellProduct(' + p.id + ')" style="color:#28a745;border:none;background:none;cursor:pointer;font-size:16px;" title="Sell"><i class="fas fa-shopping-cart"></i></button> ';
      }
      if (canManage) {
        actions += '<button onclick="editProduct(' + p.id + ')" style="border:none;background:none;cursor:pointer;font-size:16px;" title="Edit"><i class="fas fa-edit"></i></button> ';
        actions += '<button onclick="adjustStock(' + p.id + ')" style="color:#f57c00;border:none;background:none;cursor:pointer;font-size:16px;" title="Adjust Stock"><i class="fas fa-plus-circle"></i></button> ';
        actions += '<button onclick="deleteProduct(' + p.id + ')" style="color:#dc3545;border:none;background:none;cursor:pointer;font-size:16px;" title="Delete"><i class="fas fa-trash"></i></button>';
      }
      
      tbody.innerHTML += '<tr>' +
        '<td>#' + p.id + '</td>' +
        '<td><b>' + p.name + '</b></td>' +
        '<td>' + p.category + '</td>' +
        '<td>' + fmtMoney(p.price) + '</td>' +
        '<td>' + p.quantity + '</td>' +
        '<td>' + fmtMoney(total) + '</td>' +
        '<td style="color:' + color + ';font-weight:bold;">' + status + '</td>' +
        '<td>' + actions + '</td>' +
        '</tr>';
    }
  }
  
  var totalSum = 0;
  for (var i = 0; i < filtered.length; i++) {
    totalSum += (Number(filtered[i].price) || 0) * (Number(filtered[i].quantity) || 0);
  }
  var totalSumEl = getEl('productsTotalSum');
  if (totalSumEl) totalSumEl.textContent = fmtMoney(totalSum);
  
  loadSalesHistory();
}

function searchProducts() {
  loadProducts();
}

function refreshProducts() {
  var searchInput = getEl('searchProduct');
  if (searchInput) searchInput.value = '';
  var catFilter = getEl('filterCategory');
  if (catFilter) catFilter.value = '';
  var stockFilter = getEl('filterStock');
  if (stockFilter) stockFilter.value = '';
  loadProducts();
  toast('Products refreshed', 'success');
}

function updateStockStats(products) {
  var el;
  el = getEl('totalProductsCount'); if (el) el.textContent = products.length;
  
  el = getEl('totalStockValue');
  if (el) {
    var total = 0;
    for (var i = 0; i < products.length; i++) {
      total += (Number(products[i].price) || 0) * (Number(products[i].quantity) || 0);
    }
    el.textContent = fmtMoney(total);
  }
  
  el = getEl('lowStockCount');
  if (el) {
    var count = 0;
    for (var i = 0; i < products.length; i++) {
      if (products[i].quantity > 0 && products[i].quantity <= (products[i].lowStockAlert || 10)) count++;
    }
    el.textContent = count;
  }
  
  el = getEl('outOfStockCount');
  if (el) {
    var count = 0;
    for (var i = 0; i < products.length; i++) {
      if (products[i].quantity === 0) count++;
    }
    el.textContent = count;
  }
}

function loadCategoriesIntoFilter() {
  var filter = getEl('filterCategory');
  if (!filter) return;
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  var currentVal = filter.value;
  filter.innerHTML = '<option value="">All Categories</option>';
  for (var i = 0; i < cats.length; i++) {
    filter.innerHTML += '<option value="' + cats[i] + '">' + cats[i] + '</option>';
  }
  filter.value = currentVal;
}

// ========== CATEGORIES ==========
function openCategoryModal() {
  if (!canManageProducts()) { toast('Permission denied', 'error'); return; }
  var modal = getEl('categoryModal');
  if (modal) {
    renderCategoriesList();
    modal.classList.add('show');
  }
}

function closeCategoryModal() {
  var modal = getEl('categoryModal');
  if (modal) modal.classList.remove('show');
}

function renderCategoriesList() {
  var list = getEl('categoryList');
  if (!list) return;
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  list.innerHTML = '';
  if (cats.length === 0) {
    list.innerHTML = '<li style="padding:8px;">No categories</li>';
    return;
  }
  for (var i = 0; i < cats.length; i++) {
    list.innerHTML += '<li style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #eee;">' +
      '<span><b>' + cats[i] + '</b></span>' +
      '<span>' +
      '<button onclick="editCategory(' + i + ')" style="margin-right:8px;cursor:pointer;padding:5px 12px;background:#4A90E2;color:#fff;border:none;border-radius:4px;">Edit</button>' +
      '<button onclick="deleteCategory(' + i + ')" style="cursor:pointer;padding:5px 12px;background:#dc3545;color:#fff;border:none;border-radius:4px;">Delete</button>' +
      '</span></li>';
  }
}

function addCategoryFromInput() {
  if (!canManageProducts()) { toast('Permission denied', 'error'); return; }
  var input = getEl('newCategory');
  if (!input) return;
  var v = input.value.trim();
  if (!v) { toast('Enter a category name', 'error'); return; }
  
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  for (var i = 0; i < cats.length; i++) {
    if (cats[i].toLowerCase() === v.toLowerCase()) {
      toast('Category already exists', 'error');
      return;
    }
  }
  
  cats.push(v);
  localStorage.setItem('categories', JSON.stringify(cats));
  input.value = '';
  renderCategoriesList();
  loadCategoriesIntoFilter();
  loadCategoriesIntoProductForm();
  logActivity('Category added: ' + v, currentUser().firstName);
  toast('Category "' + v + '" added successfully', 'success');
}

function editCategory(index) {
  if (!canManageProducts()) { toast('Permission denied', 'error'); return; }
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  var oldName = cats[index];
  var newName = prompt('Edit category name:', oldName);
  if (newName === null || newName.trim() === '') return;
  newName = newName.trim();
  
  for (var i = 0; i < cats.length; i++) {
    if (i !== index && cats[i].toLowerCase() === newName.toLowerCase()) {
      toast('Category "' + newName + '" already exists!', 'error');
      return;
    }
  }
  
  cats[index] = newName;
  localStorage.setItem('categories', JSON.stringify(cats));
  
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  var updateCount = 0;
  for (var i = 0; i < products.length; i++) {
    if (products[i].category === oldName) {
      products[i].category = newName;
      updateCount++;
    }
  }
  localStorage.setItem('products', JSON.stringify(products));
  
  logActivity('Category renamed: "' + oldName + '" to "' + newName + '" (' + updateCount + ' products updated)', currentUser().firstName);
  toast('Category updated! ' + updateCount + ' products updated.', 'success');
  renderCategoriesList();
  loadCategoriesIntoFilter();
  loadCategoriesIntoProductForm();
  loadProducts();
}

function deleteCategory(index) {
  if (!canManageProducts()) { toast('Permission denied', 'error'); return; }
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  var catName = cats[index];
  
  if (!confirm('Delete category "' + catName + '"?\n\nProducts in this category will be marked as "Uncategorized".\n\nThis cannot be undone!')) return;
  
  cats.splice(index, 1);
  localStorage.setItem('categories', JSON.stringify(cats));
  
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  var updateCount = 0;
  for (var i = 0; i < products.length; i++) {
    if (products[i].category === catName) {
      products[i].category = 'Uncategorized';
      updateCount++;
    }
  }
  localStorage.setItem('products', JSON.stringify(products));
  
  logActivity('Category deleted: "' + catName + '" (' + updateCount + ' products set to Uncategorized)', currentUser().firstName);
  toast('Category deleted! ' + updateCount + ' products updated.', 'success');
  renderCategoriesList();
  loadCategoriesIntoFilter();
  loadCategoriesIntoProductForm();
  loadProducts();
}

function loadCategoriesIntoProductForm() {
  var sel = getEl('productCategory');
  if (!sel) return;
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  var currentVal = sel.value;
  sel.innerHTML = '<option value="">Select Category</option>';
  for (var i = 0; i < cats.length; i++) {
    sel.innerHTML += '<option value="' + cats[i] + '">' + cats[i] + '</option>';
  }
  sel.value = currentVal;
}

// ========== PRODUCT CRUD ==========
function openProductModal() {
  if (!canManageProducts()) { toast('Permission denied', 'error'); return; }
  var modal = getEl('productModal');
  var form = getEl('productForm');
  if (modal && form) {
    form.reset();
    getEl('productId').value = '';
    getEl('modalTitle').textContent = 'Add Product';
    loadCategoriesIntoProductForm();
    modal.classList.add('show');
  }
}

function closeProductModal() {
  var modal = getEl('productModal');
  if (modal) modal.classList.remove('show');
}

function editProduct(id) {
  if (!canManageProducts()) return;
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  for (var i = 0; i < products.length; i++) {
    if (products[i].id === id) {
      var p = products[i];
      loadCategoriesIntoProductForm();
      getEl('productId').value = p.id;
      getEl('productName').value = p.name;
      getEl('productCategory').value = p.category;
      getEl('productPrice').value = p.price;
      getEl('productQuantity').value = p.quantity;
      getEl('lowStockAlert').value = p.lowStockAlert || 10;
      getEl('productDescription').value = p.desc || '';
      getEl('modalTitle').textContent = 'Edit Product';
      getEl('productModal').classList.add('show');
      return;
    }
  }
}

function deleteProduct(id) {
  if (!canManageProducts()) return;
  if (!confirm('Delete this product permanently?')) return;
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  var name = '';
  var newProducts = [];
  for (var i = 0; i < products.length; i++) {
    if (products[i].id === id) { name = products[i].name; }
    else { newProducts.push(products[i]); }
  }
  localStorage.setItem('products', JSON.stringify(newProducts));
  logActivity('Product deleted: ' + name, currentUser().firstName);
  toast('Product deleted', 'success');
  loadProducts();
}

function adjustStock(id) {
  if (!canManageProducts()) return;
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  for (var i = 0; i < products.length; i++) {
    if (products[i].id === id) {
      var p = products[i];
      var oldQty = p.quantity;
      var adj = prompt('Current stock: ' + p.quantity + '\nEnter adjustment (+ or -):', '0');
      if (adj === null) return;
      var newQty = parseInt(oldQty) + parseInt(adj);
      if (isNaN(newQty)) { toast('Invalid number', 'error'); return; }
      if (newQty < 0) { toast('Cannot be negative', 'error'); return; }
      p.quantity = newQty;
      localStorage.setItem('products', JSON.stringify(products));
      logActivity('Stock adjusted: ' + p.name + ' ' + oldQty + ' -> ' + newQty, currentUser().firstName);
      toast('Stock updated', 'success');
      loadProducts();
      return;
    }
  }
}

function setupProductForm() {
  var form = getEl('productForm');
  if (!form) return;
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    if (!canManageProducts()) return;
    
    var id = getEl('productId').value;
    var name = getEl('productName').value.trim();
    var cat = getEl('productCategory').value;
    var price = parseFloat(getEl('productPrice').value);
    var qty = parseInt(getEl('productQuantity').value);
    var alert = parseInt(getEl('lowStockAlert').value) || 10;
    var desc = getEl('productDescription').value.trim();
    
    if (!name || !cat || isNaN(price) || isNaN(qty)) {
      toast('Fill all fields correctly', 'error');
      return;
    }
    
    var products = JSON.parse(localStorage.getItem('products') || '[]');
    
    if (id) {
      for (var i = 0; i < products.length; i++) {
        if (products[i].id === parseInt(id)) {
          products[i].name = name;
          products[i].category = cat;
          products[i].price = price;
          products[i].quantity = qty;
          products[i].lowStockAlert = alert;
          products[i].desc = desc;
          break;
        }
      }
      logActivity('Product updated: ' + name, currentUser().firstName);
      toast('Product updated', 'success');
    } else {
      products.push({
        id: Date.now(),
        name: name,
        category: cat,
        price: price,
        quantity: qty,
        lowStockAlert: alert,
        desc: desc
      });
      logActivity('Product added: ' + name, currentUser().firstName);
      toast('Product added', 'success');
    }
    
    localStorage.setItem('products', JSON.stringify(products));
    closeProductModal();
    loadProducts();
  });
}

// ========== SALES ==========
function openSellModal() {
  if (!canSell()) { toast('Sales access only', 'error'); return; }
  var modal = getEl('sellModal');
  if (!modal) return;
  getEl('sellForm').reset();
  getEl('productInfo').style.display = 'none';
  getEl('saleSummary').style.display = 'none';
  
  var sel = getEl('sellProduct');
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  sel.innerHTML = '<option value="">Choose product</option>';
  for (var i = 0; i < products.length; i++) {
    if (products[i].quantity > 0) {
      sel.innerHTML += '<option value="' + products[i].id + '">' + products[i].name + ' (' + products[i].quantity + ' in stock)</option>';
    }
  }
  modal.classList.add('show');
}

function closeSellModal() {
  var modal = getEl('sellModal');
  if (modal) modal.classList.remove('show');
}

function openSellProduct(pid) {
  openSellModal();
  var sel = getEl('sellProduct');
  if (sel) { sel.value = pid; updateProductInfo(); }
}

function updateProductInfo() {
  var pid = getEl('sellProduct').value;
  if (!pid) return;
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  for (var i = 0; i < products.length; i++) {
    if (products[i].id === parseInt(pid)) {
      var info = getEl('productInfo');
      if (info) {
        info.style.display = 'block';
        getEl('currentStock').textContent = products[i].quantity;
        getEl('unitPrice').textContent = fmtMoney(products[i].price);
      }
      return;
    }
  }
}

function setupSellForm() {
  var form = getEl('sellForm');
  if (!form) return;
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    if (!canSell()) return;
    
    var pid = parseInt(getEl('sellProduct').value);
    var qty = parseInt(getEl('sellQuantity').value);
    var cust = getEl('customerName').value || 'Walk-in';
    
    if (!pid) { toast('Select a product', 'error'); return; }
    if (!qty || qty <= 0) { toast('Enter valid quantity', 'error'); return; }
    
    var products = JSON.parse(localStorage.getItem('products') || '[]');
    for (var i = 0; i < products.length; i++) {
      if (products[i].id === pid) {
        if (qty > products[i].quantity) { toast('Only ' + products[i].quantity + ' left', 'error'); return; }
        
        var total = products[i].price * qty;
        products[i].quantity -= qty;
        localStorage.setItem('products', JSON.stringify(products));
        
        var user = currentUser();
        var soldBy = user ? user.firstName + ' ' + user.lastName : 'Unknown';
        
        var sale = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          productId: pid,
          productName: products[i].name,
          quantity: qty,
          unitPrice: products[i].price,
          total: total,
          customer: cust,
          soldBy: soldBy
        };
        
        var history = JSON.parse(localStorage.getItem('salesHistory') || '[]');
        history.push(sale);
        localStorage.setItem('salesHistory', JSON.stringify(history));
        
        logActivity('Sale: ' + products[i].name + ' x' + qty + ' = ' + fmtMoney(total), soldBy);
        toast('Sold! Total: ' + fmtMoney(total), 'success');
        closeSellModal();
        loadProducts();
        return;
      }
    }
  });
}

function loadSalesHistory() {
  var tbody = getEl('salesHistory');
  if (!tbody) return;
  var history = JSON.parse(localStorage.getItem('salesHistory') || '[]');
  
  if (history.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No sales yet</td></tr>';
    return;
  }
  
  tbody.innerHTML = '';
  var start = Math.max(0, history.length - 10);
  for (var i = history.length - 1; i >= start; i--) {
    var s = history[i];
    tbody.innerHTML += '<tr>' +
      '<td>' + new Date(s.timestamp).toLocaleString() + '</td>' +
      '<td><b>' + s.productName + '</b></td>' +
      '<td>' + s.quantity + '</td>' +
      '<td>' + fmtMoney(s.unitPrice) + '</td>' +
      '<td><b>' + fmtMoney(s.total) + '</b></td>' +
      '<td>' + s.soldBy + '</td>' +
      '</tr>';
  }
}

function clearSalesHistory() {
  if (!canManageProducts()) { toast('Permission denied', 'error'); return; }
  if (!confirm('Clear all sales history permanently?')) return;
  localStorage.setItem('salesHistory', '[]');
  logActivity('Sales history cleared', currentUser().firstName);
  toast('Sales history cleared', 'success');
  loadSalesHistory();
}

// ========== ATTENDANCE ==========
function loadAttendancePage() {
  if (isSalesOnly()) { window.location.href = 'stock.html'; return; }
  checkAuth();
  
  var showManage = canManageAttendance();
  var addBtn = getEl('addEmployeeBtn');
  var clrBtn = getEl('clearEmployeeHistoryBtn');
  if (addBtn) addBtn.style.display = showManage ? 'inline-block' : 'none';
  if (clrBtn) clrBtn.style.display = showManage ? 'inline-block' : 'none';
  
  loadAttTable();
  updateAttSummary();
  populateEmpDrops();
}

function getEmployees() {
  var users = JSON.parse(localStorage.getItem('users') || '[]');
  var emps = [];
  for (var i = 0; i < users.length; i++) {
    if (users[i].role !== 'admin' && users[i].role !== 'superadmin' && users[i].status === 'active') {
      emps.push(users[i]);
    }
  }
  return emps;
}

function populateEmpDrops() {
  var emps = getEmployees();
  var aSel = getEl('attendanceEmployee');
  var hSel = getEl('historyEmployee');
  
  if (aSel) {
    aSel.innerHTML = '<option value="">Choose employee</option>';
    for (var i = 0; i < emps.length; i++) {
      aSel.innerHTML += '<option value="' + emps[i].id + '">' + emps[i].firstName + ' ' + emps[i].lastName + ' (' + roleDisp(emps[i].role) + ')</option>';
    }
  }
  if (hSel) {
    hSel.innerHTML = '<option value="">Select Employee</option>';
    for (var i = 0; i < emps.length; i++) {
      hSel.innerHTML += '<option value="' + emps[i].id + '">' + emps[i].firstName + ' ' + emps[i].lastName + '</option>';
    }
  }
}

function checkIn() {
  if (!canManageAttendance()) { toast('Permission denied', 'error'); return; }
  var eid = getEl('attendanceEmployee').value;
  if (!eid) { toast('Select employee', 'error'); return; }
  
  var emps = getEmployees();
  var emp = null;
  for (var i = 0; i < emps.length; i++) {
    if (emps[i].id === parseInt(eid)) { emp = emps[i]; break; }
  }
  if (!emp) return;
  
  var now = new Date();
  var today = now.toISOString().split('T')[0];
  var time = now.toTimeString().split(' ')[0];
  
  var att = JSON.parse(localStorage.getItem('attendance') || '[]');
  for (var i = 0; i < att.length; i++) {
    if (att[i].userId === emp.id && att[i].date === today) {
      toast('Already checked in', 'error');
      return;
    }
  }
  
  var late = now.getHours() >= 9 && now.getMinutes() > 15;
  
  att.push({
    id: Date.now(),
    userId: emp.id,
    userName: emp.firstName + ' ' + emp.lastName,
    role: emp.role,
    date: today,
    checkIn: time,
    checkOut: null,
    status: late ? 'late' : 'present',
    hours: 0
  });
  localStorage.setItem('attendance', JSON.stringify(att));
  
  var eh = JSON.parse(localStorage.getItem('employeeHistory') || '[]');
  eh.push({
    id: Date.now(),
    userId: emp.id,
    userName: emp.firstName + ' ' + emp.lastName,
    event: 'checkin',
    date: today,
    time: time,
    status: late ? 'late' : 'present'
  });
  localStorage.setItem('employeeHistory', JSON.stringify(eh));
  
  logActivity(emp.firstName + ' checked in', currentUser().firstName);
  toast(emp.firstName + ' checked in', 'success');
  loadAttTable();
  updateAttSummary();
}

function checkOut() {
  if (!canManageAttendance()) return;
  var eid = getEl('attendanceEmployee').value;
  if (!eid) return;
  
  var emps = getEmployees();
  var emp = null;
  for (var i = 0; i < emps.length; i++) {
    if (emps[i].id === parseInt(eid)) { emp = emps[i]; break; }
  }
  if (!emp) return;
  
  var now = new Date();
  var today = now.toISOString().split('T')[0];
  var time = now.toTimeString().split(' ')[0];
  
  var att = JSON.parse(localStorage.getItem('attendance') || '[]');
  for (var i = 0; i < att.length; i++) {
    if (att[i].userId === emp.id && att[i].date === today && !att[i].checkOut) {
      var cin = new Date(today + 'T' + att[i].checkIn);
      var hrs = ((now - cin) / 3600000).toFixed(2);
      att[i].checkOut = time;
      att[i].hours = parseFloat(hrs);
      localStorage.setItem('attendance', JSON.stringify(att));
      
      var eh = JSON.parse(localStorage.getItem('employeeHistory') || '[]');
      eh.push({
        id: Date.now(),
        userId: emp.id,
        userName: emp.firstName + ' ' + emp.lastName,
        event: 'checkout',
        date: today,
        checkIn: att[i].checkIn,
        checkOut: time,
        hours: parseFloat(hrs),
        status: att[i].status
      });
      localStorage.setItem('employeeHistory', JSON.stringify(eh));
      
      logActivity(emp.firstName + ' checked out (' + hrs + 'h)', currentUser().firstName);
      toast(emp.firstName + ' checked out - ' + hrs + 'h', 'success');
      loadAttTable();
      updateAttSummary();
      return;
    }
  }
  toast('Not checked in', 'error');
}

function updateAttSummary() {
  var today = new Date().toISOString().split('T')[0];
  var att = JSON.parse(localStorage.getItem('attendance') || '[]');
  var emps = getEmployees();
  
  var presentCount = 0, lateCount = 0;
  var checkedInIds = [];
  
  for (var i = 0; i < att.length; i++) {
    if (att[i].date === today && !att[i].checkOut) {
      checkedInIds.push(att[i].userId);
      if (att[i].status === 'present') presentCount++;
      else if (att[i].status === 'late') lateCount++;
    }
  }
  
  var absentCount = 0;
  for (var i = 0; i < emps.length; i++) {
    if (checkedInIds.indexOf(emps[i].id) === -1) absentCount++;
  }
  
  var el;
  el = getEl('presentCount'); if (el) el.textContent = presentCount;
  el = getEl('lateCount'); if (el) el.textContent = lateCount;
  el = getEl('absentCount'); if (el) el.textContent = absentCount;
}

function loadAttTable() {
  var tbody = getEl('attendanceTable');
  if (!tbody) return;
  
  var today = new Date().toISOString().split('T')[0];
  var att = JSON.parse(localStorage.getItem('attendance') || '[]');
  var emps = getEmployees();
  
  tbody.innerHTML = '';
  if (emps.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No employees</td></tr>';
    return;
  }
  
  var showRemove = canManageAttendance();
  
  for (var i = 0; i < emps.length; i++) {
    var emp = emps[i];
    var rec = null;
    for (var j = 0; j < att.length; j++) {
      if (att[j].userId === emp.id && att[j].date === today) {
        rec = att[j];
        break;
      }
    }
    
    var st, cin, cout, hrs;
    if (rec) {
      cin = rec.checkIn || '-';
      cout = rec.checkOut || '-';
      hrs = rec.hours || '-';
      if (rec.checkOut) {
        st = '<span style="color:#6c757d;font-weight:bold;">CHECKED OUT</span>';
      } else {
        var cl = rec.status === 'present' ? '#28a745' : '#f57c00';
        st = '<span style="color:' + cl + ';font-weight:bold;">' + rec.status.toUpperCase() + '</span>';
      }
    } else {
      cin = '-'; cout = '-'; hrs = '-';
      st = '<span style="color:#dc3545;font-weight:bold;">ABSENT</span>';
    }
    
    var rmBtn = showRemove ? '<button onclick="removeEmployee(' + emp.id + ')" style="color:#dc3545;border:none;background:none;cursor:pointer;">Remove</button>' : '';
    
    tbody.innerHTML += '<tr>' +
      '<td><b>' + emp.firstName + ' ' + emp.lastName + '</b></td>' +
      '<td>' + roleDisp(emp.role) + '</td>' +
      '<td>' + cin + '</td>' +
      '<td>' + cout + '</td>' +
      '<td>' + st + '</td>' +
      '<td>' + hrs + '</td>' +
      '<td>' + rmBtn + '</td>' +
      '</tr>';
  }
}

function loadEmployeeHistory() {
  var tbody = getEl('employeeHistory');
  if (!tbody) return;
  
  var eid = getEl('historyEmployee') ? getEl('historyEmployee').value : '';
  var dateFilter = getEl('historyDate') ? getEl('historyDate').value : '';
  
  if (!eid) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Select an employee to view history</td></tr>';
    return;
  }
  
  var att = JSON.parse(localStorage.getItem('attendance') || '[]');
  var records = [];
  for (var i = 0; i < att.length; i++) {
    if (att[i].userId === parseInt(eid)) {
      if (!dateFilter || att[i].date === dateFilter) {
        records.push(att[i]);
      }
    }
  }
  
  records.sort(function(a, b) {
    if (a.date < b.date) return 1;
    if (a.date > b.date) return -1;
    return 0;
  });
  
  if (records.length > 30) records = records.slice(0, 30);
  
  tbody.innerHTML = '';
  if (records.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No records found</td></tr>';
    return;
  }
  
  for (var i = 0; i < records.length; i++) {
    var r = records[i];
    tbody.innerHTML += '<tr>' +
      '<td>' + r.date + '</td>' +
      '<td>' + (r.checkIn || '-') + '</td>' +
      '<td>' + (r.checkOut || '-') + '</td>' +
      '<td style="color:' + (r.status === 'present' ? '#28a745' : '#f57c00') + ';font-weight:bold;">' + r.status.toUpperCase() + '</td>' +
      '<td>' + (r.hours || '-') + '</td>' +
      '</tr>';
  }
}

function clearEmployeeHistory() {
  if (!canManageAttendance()) { toast('Permission denied', 'error'); return; }
  if (!confirm('Clear all employee history and attendance records permanently?')) return;
  localStorage.setItem('employeeHistory', '[]');
  localStorage.setItem('attendance', '[]');
  logActivity('Employee history cleared', currentUser().firstName);
  toast('Employee history and attendance cleared', 'success');
  loadAttTable();
  updateAttSummary();
}

function removeEmployee(eid) {
  if (!canManageAttendance()) return;
  if (!confirm('Remove this employee permanently?')) return;
  var users = JSON.parse(localStorage.getItem('users') || '[]');
  var name = '';
  var newUsers = [];
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === eid) { name = users[i].firstName + ' ' + users[i].lastName; }
    else { newUsers.push(users[i]); }
  }
  localStorage.setItem('users', JSON.stringify(newUsers));
  logActivity('Employee removed: ' + name, currentUser().firstName);
  toast('Employee removed', 'success');
  loadAttTable();
  updateAttSummary();
  populateEmpDrops();
}

function openAddEmpModal() {
  if (!canManageAttendance()) { toast('Permission denied', 'error'); return; }
  var modal = getEl('addEmployeeModal');
  var form = getEl('addEmployeeForm');
  if (modal && form) {
    form.reset();
    modal.classList.add('show');
  }
}

function closeAddEmpModal() {
  var modal = getEl('addEmployeeModal');
  if (modal) modal.classList.remove('show');
}

function setupAddEmployeeForm() {
  var form = getEl('addEmployeeForm');
  if (!form) return;
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    if (!canManageAttendance()) return;
    
    var fn = (getEl('empFirstName') ? getEl('empFirstName').value : '').trim();
    var ln = (getEl('empLastName') ? getEl('empLastName').value : '').trim();
    var email = (getEl('empEmail') ? getEl('empEmail').value : '').trim();
    var role = getEl('empRole') ? getEl('empRole').value : '';
    var pw = getEl('empPassword') ? getEl('empPassword').value : '';
    
    if (!fn || !ln || !email || !role || !pw) { toast('Fill all fields', 'error'); return; }
    
    var users = JSON.parse(localStorage.getItem('users') || '[]');
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === email) { toast('Email exists', 'error'); return; }
    }
    
    users.push({
      id: Date.now(),
      firstName: fn,
      lastName: ln,
      email: email,
      password: pw,
      role: role,
      status: 'active',
      permissions: []
    });
    
    localStorage.setItem('users', JSON.stringify(users));
    logActivity('Employee added: ' + fn + ' ' + ln, currentUser().firstName);
    toast('Employee added', 'success');
    form.reset();
    closeAddEmpModal();
    loadAttTable();
    updateAttSummary();
    populateEmpDrops();
  });
}

// ========== USERS ==========
function loadUsers() {
  if (!canManageUsers()) { window.location.href = 'dashboard.html'; return; }
  var tbody = getEl('usersTable');
  if (!tbody) return;
  
  var users = JSON.parse(localStorage.getItem('users') || '[]');
  var sa = JSON.parse(localStorage.getItem('superAdmin'));
  var cur = currentUser();
  
  tbody.innerHTML = '';
  
  if (sa) {
    var isMe = cur && cur.id === sa.id;
    tbody.innerHTML += '<tr style="background:#fff5f5;">' +
      '<td>#' + sa.id + '</td>' +
      '<td><b>' + sa.firstName + ' ' + sa.lastName + '</b> <span style="background:#dc3545;color:#fff;padding:2px 6px;border-radius:8px;font-size:11px;">MASTER</span></td>' +
      '<td>' + sa.email + '</td>' +
      '<td>Super Admin</td>' +
      '<td style="color:#28a745;">ACTIVE</td>' +
      '<td>' + (isMe ? 'You' : '') + '</td>' +
      '</tr>';
  }
  
  for (var i = 0; i < users.length; i++) {
    var u = users[i];
    var isMe = cur && cur.id === u.id;
    var isSA = u.role === 'superadmin';
    
    var actions = '';
    if (!isMe) {
      actions += '<button onclick="toggleUserStatus(' + u.id + ')" style="border:none;background:none;cursor:pointer;">Toggle</button> ';
      actions += '<button onclick="changeUserRole(' + u.id + ')" style="border:none;background:none;cursor:pointer;">Role</button> ';
      if (isSuper()) {
        if (isSA) {
          actions += '<button onclick="demoteSA(' + u.id + ')" style="color:#dc3545;border:none;background:none;cursor:pointer;">Demote</button> ';
        } else if (u.role === 'admin') {
          actions += '<button onclick="promoteToSA(' + u.id + ')" style="color:#ffc107;border:none;background:none;cursor:pointer;">Promote</button> ';
        }
        actions += '<button onclick="deleteUser(' + u.id + ')" style="color:#dc3545;border:none;background:none;cursor:pointer;">Delete</button>';
      } else if (!isSA) {
        actions += '<button onclick="deleteUser(' + u.id + ')" style="color:#dc3545;border:none;background:none;cursor:pointer;">Delete</button>';
      }
    } else {
      actions = 'You';
    }
    
    var saBadge = isSA ? ' <span style="background:#dc3545;color:#fff;padding:2px 6px;border-radius:8px;font-size:11px;">SUPER</span>' : '';
    
    tbody.innerHTML += '<tr>' +
      '<td>#' + u.id + '</td>' +
      '<td><b>' + u.firstName + ' ' + u.lastName + '</b>' + saBadge + '</td>' +
      '<td>' + u.email + '</td>' +
      '<td>' + roleDisp(u.role) + '</td>' +
      '<td style="color:' + (u.status === 'active' ? '#28a745' : '#dc3545') + ';">' + u.status.toUpperCase() + '</td>' +
      '<td>' + actions + '</td>' +
      '</tr>';
  }
}

function promoteToSA(uid) {
  if (!isSuper()) { toast('Only Super Admin', 'error'); return; }
  var code = prompt('Enter Super Admin secret:');
  if (code !== SUPER_CODE) { toast('Wrong code', 'error'); return; }
  
  var users = JSON.parse(localStorage.getItem('users') || '[]');
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === uid) {
      users[i].role = 'superadmin';
      localStorage.setItem('users', JSON.stringify(users));
      toast('Promoted!', 'success');
      loadUsers();
      return;
    }
  }
}

function demoteSA(uid) {
  if (!isSuper()) return;
  var users = JSON.parse(localStorage.getItem('users') || '[]');
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === uid) {
      users[i].role = 'admin';
      localStorage.setItem('users', JSON.stringify(users));
      toast('Demoted', 'success');
      loadUsers();
      return;
    }
  }
}

function toggleUserStatus(uid) {
  if (!canManageUsers()) return;
  var users = JSON.parse(localStorage.getItem('users') || '[]');
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === uid) {
      users[i].status = users[i].status === 'active' ? 'inactive' : 'active';
      localStorage.setItem('users', JSON.stringify(users));
      toast('Status changed', 'success');
      loadUsers();
      return;
    }
  }
}

function changeUserRole(uid) {
  if (!canManageUsers()) return;
  var users = JSON.parse(localStorage.getItem('users') || '[]');
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === uid) {
      var roles = ['admin', 'manager', 'sales', 'hr'];
      var currentRole = users[i].role;
      var idx = roles.indexOf(currentRole);
      var newRole = roles[(idx + 1) % 4];
      if (confirm('Change role to ' + roleDisp(newRole) + '?')) {
        users[i].role = newRole;
        localStorage.setItem('users', JSON.stringify(users));
        toast('Role updated', 'success');
        loadUsers();
      }
      return;
    }
  }
}

function deleteUser(uid) {
  if (!canManageUsers()) return;
  var cur = currentUser();
  if (cur && cur.id === uid) { toast('Cannot delete yourself', 'error'); return; }
  if (!confirm('Delete this user permanently?')) return;
  
  var users = JSON.parse(localStorage.getItem('users') || '[]');
  var newUsers = [];
  for (var i = 0; i < users.length; i++) {
    if (users[i].id !== uid) newUsers.push(users[i]);
  }
  localStorage.setItem('users', JSON.stringify(newUsers));
  toast('User deleted', 'success');
  loadUsers();
}

// ========== REPORTS ==========
function loadReports() {
  if (isSalesOnly()) { window.location.href = 'stock.html'; return; }
  if (!canViewReports()) { window.location.href = 'dashboard.html'; return; }
  
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  
  var el;
  el = getEl('reportTotalProducts'); if (el) el.textContent = products.length;
  
  el = getEl('reportStockValue');
  if (el) {
    var total = 0;
    for (var i = 0; i < products.length; i++) {
      total += (Number(products[i].price) || 0) * (Number(products[i].quantity) || 0);
    }
    el.textContent = fmtMoney(total);
  }
  
  el = getEl('reportLowStock');
  if (el) {
    var count = 0;
    for (var i = 0; i < products.length; i++) {
      if (products[i].quantity > 0 && products[i].quantity <= (products[i].lowStockAlert || 10)) count++;
    }
    el.textContent = count;
  }
  
  var sum = getEl('stockSummary');
  if (sum) {
    var cats = {};
    for (var i = 0; i < products.length; i++) {
      var cat = products[i].category || 'Uncategorized';
      if (!cats[cat]) cats[cat] = { count: 0, value: 0 };
      cats[cat].count++;
      cats[cat].value += (Number(products[i].price) || 0) * (Number(products[i].quantity) || 0);
    }
    
    var html = '<table style="width:100%;border-collapse:collapse;">' +
      '<thead><tr><th style="text-align:left;padding:8px;">Category</th><th style="text-align:left;padding:8px;">Items</th><th style="text-align:left;padding:8px;">Value</th></tr></thead><tbody>';
    
    for (var cat in cats) {
      html += '<tr><td style="padding:8px;"><b>' + cat + '</b></td><td style="padding:8px;">' + cats[cat].count + '</td><td style="padding:8px;">' + fmtMoney(cats[cat].value) + '</td></tr>';
    }
    html += '</tbody></table>';
    sum.innerHTML = html;
  }
}

// ========== SETTINGS & PERMISSIONS ==========
function loadSettings() {
  var u = currentUser();
  if (!u) return;
  
  var div = getEl('profileInfo');
  if (div) {
    var html = '';
    if (isSuper()) html += '<p style="color:#dc3545;font-weight:bold;">Master Super Admin</p>';
    html += '<p><b>Name:</b> ' + u.firstName + ' ' + u.lastName + '</p>';
    html += '<p><b>Email:</b> ' + u.email + '</p>';
    html += '<p><b>Role:</b> ' + roleDisp(u.role) + '</p>';
    div.innerHTML = html;
  }
  
  var panel = getEl('permissionsPanel');
  if (panel) {
    if (isAdmin()) {
      panel.style.display = 'block';
      renderPermissionsPanel();
    } else {
      panel.style.display = 'none';
    }
  }
}

function renderPermissionsPanel() {
  var container = getEl('permissionsList');
  if (!container) return;
  
  var allUsers = JSON.parse(localStorage.getItem('users') || '[]');
  var sa = JSON.parse(localStorage.getItem('superAdmin'));
  
  var permissions = [
    { id: 'sales_only', label: 'Sales Only' },
    { id: 'manage_products', label: 'Manage Products' },
    { id: 'manage_users', label: 'Manage Users' },
    { id: 'manage_attendance', label: 'Manage Attendance' },
    { id: 'view_reports', label: 'View Reports' },
    { id: 'access_settings', label: 'Access Settings' }
  ];
  
  var html = '<table style="width:100%;border-collapse:collapse;font-size:13px;">' +
    '<thead><tr><th style="text-align:left;padding:6px;">User</th>';
  for (var i = 0; i < permissions.length; i++) {
    html += '<th style="padding:6px;font-size:11px;">' + permissions[i].label + '</th>';
  }
  html += '</tr></thead><tbody>';
  
  if (sa) {
    html += '<tr style="background:#fff5f5;"><td style="padding:6px;"><b>' + sa.firstName + ' ' + sa.lastName + '</b> <span style="background:#dc3545;color:#fff;padding:1px 5px;border-radius:6px;font-size:10px;">MASTER</span></td>';
    for (var i = 0; i < permissions.length; i++) { html += '<td style="text-align:center;">✅</td>'; }
    html += '</tr>';
  }
  
  for (var i = 0; i < allUsers.length; i++) {
    var u = allUsers[i];
    if (u.role === 'superadmin') continue;
    
    var perms = u.permissions || [];
    var isSelf = currentUser() && currentUser().id === u.id;
    
    html += '<tr><td style="padding:6px;"><b>' + u.firstName + ' ' + u.lastName + '</b> <span style="font-size:10px;color:#666;">(' + roleDisp(u.role) + ')</span>' + (isSelf ? ' <span style="color:#4A90E2;font-size:10px;">(you)</span>' : '') + '</td>';
    
    for (var j = 0; j < permissions.length; j++) {
      var checked = perms.indexOf(permissions[j].id) !== -1 ? 'checked' : '';
      html += '<td style="text-align:center;"><input type="checkbox" data-userid="' + u.id + '" data-permission="' + permissions[j].id + '" ' + checked + ' onchange="updatePermission(this)"></td>';
    }
    html += '</tr>';
  }
  
  html += '</tbody></table>';
  container.innerHTML = html;
}

function updatePermission(checkbox) {
  var userId = parseInt(checkbox.dataset.userid);
  var permission = checkbox.dataset.permission;
  var isChecked = checkbox.checked;
  
  var users = JSON.parse(localStorage.getItem('users') || '[]');
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === userId) {
      if (!users[i].permissions) users[i].permissions = [];
      
      if (isChecked) {
        if (users[i].permissions.indexOf(permission) === -1) {
          users[i].permissions.push(permission);
        }
      } else {
        var newPerms = [];
        for (var j = 0; j < users[i].permissions.length; j++) {
          if (users[i].permissions[j] !== permission) newPerms.push(users[i].permissions[j]);
        }
        users[i].permissions = newPerms;
      }
      
      localStorage.setItem('users', JSON.stringify(users));
      
      var cur = currentUser();
      if (cur && cur.id === userId) {
        cur.permissions = users[i].permissions.slice();
        localStorage.setItem('currentUser', JSON.stringify(cur));
      }
      
      toast('Permission updated', 'success');
      return;
    }
  }
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  initData();
  
  setupLogin();
  setupRegister();
  setupProductForm();
  setupSellForm();
  setupAddEmployeeForm();
  
  // Search functionality
  var searchInput = getEl('searchProduct');
  if (searchInput) {
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        searchProducts();
      }
    });
    searchInput.addEventListener('input', function() {
      searchProducts();
    });
  }
  
  // Search button click
  var searchBtn = document.querySelector('.search-btn');
  if (searchBtn) {
    searchBtn.addEventListener('click', function() {
      searchProducts();
    });
  }
  
  // Refresh button click
  var refreshBtn = document.querySelector('.refresh-btn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', function() {
      refreshProducts();
    });
  }
  
  var page = window.location.pathname.split('/').pop();
  
  if (['index.html','login.html','register.html',''].indexOf(page) === -1) {
    var u = checkAuth();
    if (!u) return;
    
    if (isSalesOnly() && page !== 'stock.html') { window.location.href = 'stock.html'; return; }
    if (page === 'users.html' && !canManageUsers()) { window.location.href = 'dashboard.html'; return; }
    if (page === 'attendance.html' && !canManageAttendance()) { window.location.href = 'dashboard.html'; return; }
    if (page === 'reports.html' && !canViewReports()) { window.location.href = 'dashboard.html'; return; }
    if (page === 'settings.html' && !canAccessSettings()) { window.location.href = 'dashboard.html'; return; }
  }
  
  if (page === 'dashboard.html') loadDashboard();
  else if (page === 'stock.html') loadProducts();
  else if (page === 'attendance.html') loadAttendancePage();
  else if (page === 'users.html') loadUsers();
  else if (page === 'reports.html') loadReports();
  else if (page === 'settings.html') loadSettings();
});
// ========== CATEGORY FIX - ADD THIS AT THE END OF MAIN.JS ==========

// Override the edit category function with a guaranteed working version
window.editCategory = function(index) {
  console.log('Edit category called with index:', index);
  
  if (!canManageProducts()) {
    toast('Permission denied', 'error');
    return;
  }
  
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  
  if (index < 0 || index >= cats.length) {
    toast('Invalid category index', 'error');
    return;
  }
  
  var oldName = cats[index];
  var newName = prompt('Edit category name:', oldName);
  
  if (newName === null) {
    console.log('User cancelled');
    return;
  }
  
  newName = newName.trim();
  
  if (newName === '') {
    toast('Category name cannot be empty', 'error');
    return;
  }
  
  // Check if name already exists
  for (var i = 0; i < cats.length; i++) {
    if (i !== index && cats[i].toLowerCase() === newName.toLowerCase()) {
      toast('Category "' + newName + '" already exists!', 'error');
      return;
    }
  }
  
  // Update the category name
  cats[index] = newName;
  localStorage.setItem('categories', JSON.stringify(cats));
  
  // Update all products with this category
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  var updateCount = 0;
  for (var i = 0; i < products.length; i++) {
    if (products[i].category === oldName) {
      products[i].category = newName;
      updateCount++;
    }
  }
  localStorage.setItem('products', JSON.stringify(products));
  
  // Refresh everything
  renderCategoriesList();
  loadCategoriesIntoFilter();
  loadCategoriesIntoProductForm();
  
  if (typeof loadProducts === 'function') {
    loadProducts();
  }
  
  toast('Category renamed! ' + updateCount + ' products updated.', 'success');
  console.log('Category renamed from', oldName, 'to', newName);
};

// Override the delete category function
window.deleteCategory = function(index) {
  console.log('Delete category called with index:', index);
  
  if (!canManageProducts()) {
    toast('Permission denied', 'error');
    return;
  }
  
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  
  if (index < 0 || index >= cats.length) {
    toast('Invalid category index', 'error');
    return;
  }
  
  var catName = cats[index];
  
  if (!confirm('Delete category "' + catName + '"?\n\nProducts will be set to "Uncategorized".\nThis cannot be undone!')) {
    console.log('User cancelled delete');
    return;
  }
  
  // Remove category
  cats.splice(index, 1);
  localStorage.setItem('categories', JSON.stringify(cats));
  
  // Update products
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  var updateCount = 0;
  for (var i = 0; i < products.length; i++) {
    if (products[i].category === catName) {
      products[i].category = 'Uncategorized';
      updateCount++;
    }
  }
  localStorage.setItem('products', JSON.stringify(products));
  
  // Refresh everything
  renderCategoriesList();
  loadCategoriesIntoFilter();
  loadCategoriesIntoProductForm();
  
  if (typeof loadProducts === 'function') {
    loadProducts();
  }
  
  toast('Category deleted! ' + updateCount + ' products updated.', 'success');
  console.log('Category deleted:', catName);
};

// Make sure the render function updates the onclick handlers properly
window.renderCategoriesList = function() {
  var list = document.getElementById('categoryList');
  if (!list) {
    console.log('categoryList element not found');
    return;
  }
  
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  console.log('Rendering categories:', cats);
  
  list.innerHTML = '';
  
  if (cats.length === 0) {
    list.innerHTML = '<li style="padding:8px;">No categories</li>';
    return;
  }
  
  for (var i = 0; i < cats.length; i++) {
    list.innerHTML += '<li style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #ddd;">' +
      '<span style="font-size:15px;"><b>' + cats[i] + '</b></span>' +
      '<span>' +
      '<button onclick="window.editCategory(' + i + ')" style="margin-right:8px;cursor:pointer;padding:6px 14px;background:#4A90E2;color:#fff;border:none;border-radius:4px;font-size:13px;">' +
      '<i class="fas fa-edit"></i> Edit</button>' +
      '<button onclick="window.deleteCategory(' + i + ')" style="cursor:pointer;padding:6px 14px;background:#dc3545;color:#fff;border:none;border-radius:4px;font-size:13px;">' +
      '<i class="fas fa-trash"></i> Delete</button>' +
      '</span></li>';
  }
  
  console.log('Categories rendered successfully');
};// ========== CATEGORY FIX - ADD THIS AT THE END OF MAIN.JS ==========

// Override the edit category function with a guaranteed working version
window.editCategory = function(index) {
  console.log('Edit category called with index:', index);
  
  if (!canManageProducts()) {
    toast('Permission denied', 'error');
    return;
  }
  
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  
  if (index < 0 || index >= cats.length) {
    toast('Invalid category index', 'error');
    return;
  }
  
  var oldName = cats[index];
  var newName = prompt('Edit category name:', oldName);
  
  if (newName === null) {
    console.log('User cancelled');
    return;
  }
  
  newName = newName.trim();
  
  if (newName === '') {
    toast('Category name cannot be empty', 'error');
    return;
  }
  
  // Check if name already exists
  for (var i = 0; i < cats.length; i++) {
    if (i !== index && cats[i].toLowerCase() === newName.toLowerCase()) {
      toast('Category "' + newName + '" already exists!', 'error');
      return;
    }
  }
  
  // Update the category name
  cats[index] = newName;
  localStorage.setItem('categories', JSON.stringify(cats));
  
  // Update all products with this category
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  var updateCount = 0;
  for (var i = 0; i < products.length; i++) {
    if (products[i].category === oldName) {
      products[i].category = newName;
      updateCount++;
    }
  }
  localStorage.setItem('products', JSON.stringify(products));
  
  // Refresh everything
  renderCategoriesList();
  loadCategoriesIntoFilter();
  loadCategoriesIntoProductForm();
  
  if (typeof loadProducts === 'function') {
    loadProducts();
  }
  
  toast('Category renamed! ' + updateCount + ' products updated.', 'success');
  console.log('Category renamed from', oldName, 'to', newName);
};
// ==========================================
// CATEGORY SYSTEM - INLINE VERSION
// ==========================================

// Load categories on page load
function loadCategoriesInline() {
  var container = document.getElementById('categoryListArea');
  if (!container) return;
  
  var categories = JSON.parse(localStorage.getItem('categories') || '[]');
  
  if (categories.length === 0) {
    container.innerHTML = '<div style="padding:30px;text-align:center;color:#999;">No categories yet. Add your first category above.</div>';
    return;
  }
  
  var html = '';
  for (var i = 0; i < categories.length; i++) {
    var cat = categories[i];
    html += '<div class="category-row" id="cat-row-' + i + '" style="display:flex;align-items:center;padding:12px 15px;border-bottom:1px solid #f0f0f0;transition:background 0.2s;">';
    
    // Category name display
    html += '<span id="cat-name-' + i + '" style="flex:1;font-weight:500;">' + cat + '</span>';
    
    // Edit input (hidden by default)
    html += '<input type="text" id="cat-edit-' + i + '" value="' + cat + '" style="flex:1;padding:6px 10px;border:2px solid #4A90E2;border-radius:4px;display:none;margin-right:10px;">';
    
    // Buttons
    html += '<div style="display:flex;gap:5px;">';
    
    // Save button (hidden by default)
    html += '<button id="cat-save-' + i + '" onclick="saveCategoryEdit(' + i + ')" style="display:none;padding:6px 12px;background:#28a745;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:12px;">Save</button>';
    
    // Cancel button (hidden by default)
    html += '<button id="cat-cancel-' + i + '" onclick="cancelCategoryEdit(' + i + ')" style="display:none;padding:6px 12px;background:#6c757d;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:12px;">Cancel</button>';
    
    // Edit button
    html += '<button id="cat-edit-btn-' + i + '" onclick="startEditCategory(' + i + ')" style="padding:6px 12px;background:#4A90E2;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:12px;"><i class="fas fa-edit"></i> Edit</button>';
    
    // Delete button
    html += '<button onclick="removeCategoryInline(' + i + ')" style="padding:6px 12px;background:#dc3545;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:12px;"><i class="fas fa-trash"></i> Delete</button>';
    
    html += '</div>';
    html += '</div>';
  }
  
  container.innerHTML = html;
}

// Start editing a category
function startEditCategory(index) {
  // Hide name span
  document.getElementById('cat-name-' + index).style.display = 'none';
  
  // Show edit input
  document.getElementById('cat-edit-' + index).style.display = 'block';
  document.getElementById('cat-edit-' + index).focus();
  document.getElementById('cat-edit-' + index).select();
  
  // Show save/cancel buttons
  document.getElementById('cat-save-' + index).style.display = 'inline-block';
  document.getElementById('cat-cancel-' + index).style.display = 'inline-block';
  
  // Hide edit button
  document.getElementById('cat-edit-btn-' + index).style.display = 'none';
  
  // Highlight the row
  document.getElementById('cat-row-' + index).style.background = '#f0f4ff';
}

// Cancel editing
function cancelCategoryEdit(index) {
  var categories = JSON.parse(localStorage.getItem('categories') || '[]');
  
  // Reset input value
  document.getElementById('cat-edit-' + index).value = categories[index];
  
  // Show name span
  document.getElementById('cat-name-' + index).style.display = 'block';
  
  // Hide edit input
  document.getElementById('cat-edit-' + index).style.display = 'none';
  
  // Hide save/cancel buttons
  document.getElementById('cat-save-' + index).style.display = 'none';
  document.getElementById('cat-cancel-' + index).style.display = 'none';
  
  // Show edit button
  document.getElementById('cat-edit-btn-' + index).style.display = 'inline-block';
  
  // Remove highlight
  document.getElementById('cat-row-' + index).style.background = '';
}

// Save category edit
function saveCategoryEdit(index) {
  var newName = document.getElementById('cat-edit-' + index).value.trim();
  
  if (!newName) {
    alert('Category name cannot be empty!');
    return;
  }
  
  var categories = JSON.parse(localStorage.getItem('categories') || '[]');
  var oldName = categories[index];
  
  // Check for duplicates
  for (var i = 0; i < categories.length; i++) {
    if (i !== index && categories[i].toLowerCase() === newName.toLowerCase()) {
      alert('Category "' + newName + '" already exists!');
      return;
    }
  }
  
  // Update category
  categories[index] = newName;
  localStorage.setItem('categories', JSON.stringify(categories));
  
  // Update all products
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  var count = 0;
  for (var i = 0; i < products.length; i++) {
    if (products[i].category === oldName) {
      products[i].category = newName;
      count++;
    }
  }
  localStorage.setItem('products', JSON.stringify(products));
  
  // Update the display
  document.getElementById('cat-name-' + index).textContent = newName;
  
  // Exit edit mode
  cancelCategoryEdit(index);
  
  // Refresh
  loadCategoriesInline();
  refreshFilterDropdown();
  
  if (typeof loadProducts === 'function') {
    loadProducts();
  }
  
  alert('Category renamed! ' + count + ' products updated.');
}

// Add new category
function addCategoryNow() {
  var input = document.getElementById('newCategoryInput');
  if (!input) return;
  
  var name = input.value.trim();
  if (!name) {
    alert('Please enter a category name!');
    return;
  }
  
  var categories = JSON.parse(localStorage.getItem('categories') || '[]');
  
  // Check for duplicates
  for (var i = 0; i < categories.length; i++) {
    if (categories[i].toLowerCase() === name.toLowerCase()) {
      alert('Category "' + name + '" already exists!');
      return;
    }
  }
  
  // Add category
  categories.push(name);
  localStorage.setItem('categories', JSON.stringify(categories));
  
  // Clear input
  input.value = '';
  
  // Refresh
  loadCategoriesInline();
  refreshFilterDropdown();
  
  alert('Category "' + name + '" added!');
}

// Delete category
function removeCategoryInline(index) {
  var categories = JSON.parse(localStorage.getItem('categories') || '[]');
  var catName = categories[index];
  
  if (!confirm('DELETE "' + catName + '"?\n\nProducts in this category will become "Uncategorized".')) {
    return;
  }
  
  // Remove category
  categories.splice(index, 1);
  localStorage.setItem('categories', JSON.stringify(categories));
  
  // Update products
  var products = JSON.parse(localStorage.getItem('products') || '[]');
  var count = 0;
  for (var i = 0; i < products.length; i++) {
    if (products[i].category === catName) {
      products[i].category = 'Uncategorized';
      count++;
    }
  }
  localStorage.setItem('products', JSON.stringify(products));
  
  // Refresh
  loadCategoriesInline();
  refreshFilterDropdown();
  
  if (typeof loadProducts === 'function') {
    loadProducts();
  }
  
  alert('Category "' + catName + '" deleted! ' + count + ' products updated.');
}

// Refresh filter dropdown
function refreshFilterDropdown() {
  var filter = document.getElementById('filterCategory');
  if (!filter) return;
  
  var cats = JSON.parse(localStorage.getItem('categories') || '[]');
  var currentVal = filter.value;
  
  filter.innerHTML = '<option value="">All Categories</option>';
  for (var i = 0; i < cats.length; i++) {
    filter.innerHTML += '<option value="' + cats[i] + '">' + cats[i] + '</option>';
  }
  
  if (cats.indexOf(currentVal) !== -1) {
    filter.value = currentVal;
  }
}

// Load when page is ready
document.addEventListener('DOMContentLoaded', function() {
  if (document.getElementById('categoryListArea')) {
    loadCategoriesInline();
  }
});
function toggleDropdown(id) {
  var menu = document.getElementById(id);
  var arrow = document.getElementById(id + '-arrow');
  
  if (menu) {
    menu.classList.toggle('open');
  }
  if (arrow) {
    arrow.classList.toggle('open');
  }
}
console.log('✅ Inline category system loaded');
console.log('✅ ShopPro v5.3 - All Features Working');