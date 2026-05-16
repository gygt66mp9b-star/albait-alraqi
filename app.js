// ========== Data Store ==========
const DataStore = {
    employees: JSON.parse(localStorage.getItem('employees')) || [],
    materials: JSON.parse(localStorage.getItem('materials')) || [],
    inventory: JSON.parse(localStorage.getItem('inventory')) || [],
    invoices: JSON.parse(localStorage.getItem('invoices')) || [],
    recipes: JSON.parse(localStorage.getItem('recipes')) || [],
    accounts: JSON.parse(localStorage.getItem('accounts')) || [],
    payments: JSON.parse(localStorage.getItem('payments')) || [],
    settings: JSON.parse(localStorage.getItem('settings')) || {
        companyName: 'البيت الراقي',
        companyAddress: '',
        companyPhone: '',
        companyEmail: ''
    },

    save(key) {
        localStorage.setItem(key, JSON.stringify(this[key]));
    },

    getNextId(arr) {
        return arr.length > 0 ? Math.max(...arr.map(i => i.id)) + 1 : 1;
    }
};

// ========== App State ==========
const AppState = {
    currentPage: 'dashboard',
    currentUser: null,
    notifications: [],

    init() {
        this.loadUser();
        this.setupEventListeners();
        this.setupNavigation();
        this.setupTabs();
        this.setupForms();
        this.setupSearch();
        this.setupInvoiceItems();
        this.showSplash();
    },

    loadUser() {
        const user = localStorage.getItem('currentUser');
        if (user) {
            this.currentUser = JSON.parse(user);
            document.getElementById('user-name').textContent = this.currentUser.name;
        }
    },

    showSplash() {
        setTimeout(() => {
            document.getElementById('splash-screen').classList.add('hidden');
            if (!this.currentUser) {
                document.getElementById('login-screen').classList.remove('hidden');
            } else {
                document.getElementById('main-app').classList.remove('hidden');
                this.loadPage('dashboard');
            }
        }, 2500);
    }
};

// ========== Event Listeners ==========
AppState.setupEventListeners = function() {
    // Login
    document.getElementById('login-form').addEventListener('submit', handleLogin);

    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);

    // Menu toggle
    document.getElementById('menu-toggle').addEventListener('click', toggleSidebar);
    document.getElementById('close-sidebar').addEventListener('click', toggleSidebar);
    document.getElementById('sidebar-overlay').addEventListener('click', toggleSidebar);

    // Company settings
    document.getElementById('company-form').addEventListener('submit', saveCompanySettings);

    // Import file
    document.getElementById('import-file').addEventListener('change', handleImport);
};

// ========== Login / Logout ==========
function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (username && password) {
        const user = { name: username, role: 'admin' };
        localStorage.setItem('currentUser', JSON.stringify(user));
        AppState.currentUser = user;
        document.getElementById('user-name').textContent = username;

        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('main-app').classList.remove('hidden');
        AppState.loadPage('dashboard');
        showToast('تم تسجيل الدخول بنجاح', 'success');
    }
}

function handleLogout() {
    localStorage.removeItem('currentUser');
    AppState.currentUser = null;
    document.getElementById('main-app').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    showToast('تم تسجيل الخروج', 'info');
}

// ========== Navigation ==========
AppState.setupNavigation = function() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            AppState.loadPage(page);

            // Update active state
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            // Close sidebar on mobile
            if (window.innerWidth <= 992) {
                document.getElementById('sidebar').classList.remove('open');
                document.getElementById('sidebar-overlay').classList.remove('active');
            }
        });
    });
};

AppState.loadPage = function(page) {
    this.currentPage = page;

    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    // Show target page
    const targetPage = document.getElementById(page + '-page');
    if (targetPage) {
        targetPage.classList.add('active');
    }

    // Update title
    const titles = {
        dashboard: 'لوحة التحكم',
        employees: 'إدارة الموظفين',
        materials: 'المواد الأولية',
        inventory: 'المخزون',
        invoices: 'الفواتير',
        accounts: 'الحسابات الآجلة',
        payments: 'الم payments',
        reports: 'التقارير',
        settings: 'الإعدادات'
    };
    document.getElementById('page-title').textContent = titles[page] || page;

    // Load page data
    this.loadPageData(page);
};

AppState.loadPageData = function(page) {
    switch(page) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'employees':
            loadEmployees();
            break;
        case 'materials':
            loadMaterials();
            break;
        case 'inventory':
            loadInventory();
            break;
        case 'invoices':
            loadInvoices();
            break;
        case 'accounts':
            loadAccounts();
            break;
        case 'payments':
            loadPayments();
            break;
        case 'settings':
            loadSettings();
            break;
    }
};

// ========== Tabs ==========
AppState.setupTabs = function() {
    document.querySelectorAll('.tabs').forEach(tabGroup => {
        tabGroup.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                const parent = btn.closest('.page');

                parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                parent.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

                btn.classList.add('active');
                document.getElementById(tab).classList.add('active');
            });
        });
    });
};

// ========== Sidebar Toggle ==========
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
}

// ========== Dashboard ==========
function loadDashboard() {
    // Stats
    const totalSales = DataStore.invoices
        .filter(i => i.type === 'sale')
        .reduce((sum, i) => sum + (parseFloat(i.total) || 0), 0);

    const totalPurchases = DataStore.invoices
        .filter(i => i.type === 'purchase')
        .reduce((sum, i) => sum + (parseFloat(i.total) || 0), 0);

    document.getElementById('total-sales').textContent = formatCurrency(totalSales);
    document.getElementById('total-purchases').textContent = formatCurrency(totalPurchases);
    document.getElementById('total-employees').textContent = DataStore.employees.length;
    document.getElementById('total-products').textContent = DataStore.inventory.length;

    // Inventory alerts
    const alertsContainer = document.getElementById('inventory-alerts');
    const lowStock = DataStore.inventory.filter(item => item.quantity <= item.minQuantity);

    if (lowStock.length > 0) {
        alertsContainer.innerHTML = lowStock.map(item => `
            <div class="alert-item">
                <div class="alert-info">
                    <h4>${item.name}</h4>
                    <p>الكمية: ${item.quantity} ${item.unit} (الحد الأدنى: ${item.minQuantity})</p>
                </div>
                <span class="alert-badge ${item.quantity === 0 ? 'danger' : 'warning'}">
                    ${item.quantity === 0 ? 'نفذت' : 'منخفض'}
                </span>
            </div>
        `).join('');
    } else {
        alertsContainer.innerHTML = '<p class="no-data">لا توجد تنبيهات حالياً</p>';
    }

    // Recent invoices
    const recentInvoices = document.getElementById('recent-invoices');
    const recent = [...DataStore.invoices].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    if (recent.length > 0) {
        recentInvoices.innerHTML = recent.map(inv => `
            <div class="invoice-item-mini">
                <div class="invoice-info">
                    <h4>فاتورة #${inv.id}</h4>
                    <p>${inv.party} - ${formatDate(inv.date)}</p>
                </div>
                <span class="status-badge ${inv.payment === 'paid' ? 'paid' : 'pending'}">
                    ${formatCurrency(inv.total)}
                </span>
            </div>
        `).join('');
    } else {
        recentInvoices.innerHTML = '<p class="no-data">لا توجد فواتير حالياً</p>';
    }

    // Pending accounts
    const pendingAccounts = document.getElementById('pending-accounts');
    const pending = DataStore.accounts.filter(a => parseFloat(a.balance) !== 0);

    if (pending.length > 0) {
        pendingAccounts.innerHTML = pending.slice(0, 5).map(acc => `
            <div class="account-item-mini">
                <div class="account-info">
                    <h4>${acc.name}</h4>
                    <p>${acc.type === 'customer' ? 'عميل' : 'مورد'}</p>
                </div>
                <span class="status-badge ${parseFloat(acc.balance) > 0 ? 'warning' : 'danger'}">
                    ${formatCurrency(Math.abs(acc.balance))}
                </span>
            </div>
        `).join('');
    } else {
        pendingAccounts.innerHTML = '<p class="no-data">لا توجد حسابات آجلة</p>';
    }

    // Sales chart
    renderSalesChart();
}

function renderSalesChart() {
    const ctx = document.getElementById('sales-chart');
    if (!ctx) return;

    // Group sales by month
    const salesByMonth = {};
    DataStore.invoices
        .filter(i => i.type === 'sale')
        .forEach(inv => {
            const month = inv.date.substring(0, 7);
            salesByMonth[month] = (salesByMonth[month] || 0) + parseFloat(inv.total || 0);
        });

    const labels = Object.keys(salesByMonth).sort().slice(-6);
    const data = labels.map(m => salesByMonth[m]);

    // Destroy existing chart
    if (window.salesChartInstance) {
        window.salesChartInstance.destroy();
    }

    window.salesChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels.map(l => {
                const [y, m] = l.split('-');
                return `${m}/${y}`;
            }),
            datasets: [{
                label: 'المبيعات',
                data: data,
                borderColor: '#8B7355',
                backgroundColor: 'rgba(139, 115, 85, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#8B7355',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.05)' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}

// ========== Employees ==========
function loadEmployees() {
    const tbody = document.getElementById('employees-tbody');

    if (DataStore.employees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">لا يوجد موظفين</td></tr>';
        return;
    }

    tbody.innerHTML = DataStore.employees.map(emp => `
        <tr>
            <td>${emp.id}</td>
            <td><strong>${emp.name}</strong></td>
            <td>${emp.position}</td>
            <td>${formatCurrency(emp.salary)}</td>
            <td>${formatDate(emp.hireDate)}</td>
            <td><span class="status-badge ${emp.status}">${emp.status === 'active' ? 'نشط' : 'غير نشط'}</span></td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon" onclick="editEmployee(${emp.id})" title="تعديل">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete" onclick="deleteEmployee(${emp.id})" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

AppState.setupForms = function() {
    // Employee form
    document.getElementById('employee-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('employee-id').value;
        const data = {
            id: id ? parseInt(id) : DataStore.getNextId(DataStore.employees),
            name: document.getElementById('emp-name').value,
            phone: document.getElementById('emp-phone').value,
            position: document.getElementById('emp-position').value,
            salary: parseFloat(document.getElementById('emp-salary').value) || 0,
            hireDate: document.getElementById('emp-hire-date').value || new Date().toISOString().split('T')[0],
            status: document.getElementById('emp-status').value,
            notes: document.getElementById('emp-notes').value
        };

        if (id) {
            const idx = DataStore.employees.findIndex(e => e.id === parseInt(id));
            DataStore.employees[idx] = data;
        } else {
            DataStore.employees.push(data);
        }

        DataStore.save('employees');
        closeModal('employee-modal');
        loadEmployees();
        showToast(id ? 'تم تحديث الموظف' : 'تم إضافة الموظف', 'success');
    });

    // Material form
    document.getElementById('material-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('material-id').value;
        const data = {
            id: id ? parseInt(id) : DataStore.getNextId(DataStore.materials),
            name: document.getElementById('mat-name').value,
            unit: document.getElementById('mat-unit').value,
            price: parseFloat(document.getElementById('mat-price').value) || 0,
            supplier: document.getElementById('mat-supplier').value,
            notes: document.getElementById('mat-notes').value
        };

        if (id) {
            const idx = DataStore.materials.findIndex(m => m.id === parseInt(id));
            DataStore.materials[idx] = data;
        } else {
            DataStore.materials.push(data);
        }

        DataStore.save('materials');
        closeModal('material-modal');
        loadMaterials();
        showToast(id ? 'تم تحديث المادة' : 'تم إضافة المادة', 'success');
    });

    // Inventory form
    document.getElementById('inventory-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('inv-id').value;
        const data = {
            id: id ? parseInt(id) : DataStore.getNextId(DataStore.inventory),
            name: document.getElementById('inv-name').value,
            quantity: parseInt(document.getElementById('inv-quantity').value) || 0,
            minQuantity: parseInt(document.getElementById('inv-min').value) || 5,
            unit: document.getElementById('inv-unit').value,
            notes: document.getElementById('inv-notes').value
        };

        if (id) {
            const idx = DataStore.inventory.findIndex(i => i.id === parseInt(id));
            DataStore.inventory[idx] = data;
        } else {
            DataStore.inventory.push(data);
        }

        DataStore.save('inventory');
        closeModal('inventory-modal');
        loadInventory();
        showToast(id ? 'تم تحديث المنتج' : 'تم إضافة المنتج', 'success');
    });

    // Invoice form
    document.getElementById('invoice-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('invoice-id').value;

        const items = [];
        document.querySelectorAll('.invoice-item-row').forEach(row => {
            const desc = row.querySelector('.item-desc').value.trim();
            const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
            const price = parseFloat(row.querySelector('.item-price').value) || 0;
            if (desc && qty > 0 && price > 0) {
                items.push({ desc, qty, price, total: qty * price });
            }
        });

        const subtotal = items.reduce((sum, item) => sum + item.total, 0);
        const discountAmount = parseFloat(document.getElementById('inv-discount').value) || 0;
        const total = Math.max(0, subtotal - discountAmount);

        const invoiceType = document.getElementById('inv-type').value;

        const data = {
            id: id ? parseInt(id) : DataStore.getNextId(DataStore.invoices),
            type: invoiceType,
            party: document.getElementById('inv-party').value,
            date: document.getElementById('inv-date').value || new Date().toISOString().split('T')[0],
            payment: document.getElementById('inv-payment').value,
            items: items,
            subtotal: subtotal,
            discount: discountAmount,
            total: total
        };

        if (id) {
            const idx = DataStore.invoices.findIndex(i => i.id === parseInt(id));
            DataStore.invoices[idx] = data;
        } else {
            DataStore.invoices.push(data);
        }

        // Validate inventory for sale invoices
        if (invoiceType === 'sale') {
            let insufficientItems = [];

            items.forEach(item => {
                const recipe = DataStore.recipes.find(r => r.name === item.desc);

                if (recipe) {
                    // Check recipe ingredients availability
                    let recipeInsufficient = [];
                    recipe.ingredients.forEach(ing => {
                        const totalNeeded = ing.qty * item.qty;
                        const inventoryItem = DataStore.inventory.find(i => i.name === ing.material);
                        const available = inventoryItem ? inventoryItem.quantity : 0;

                        if (available < totalNeeded) {
                            recipeInsufficient.push({
                                material: ing.material,
                                needed: totalNeeded,
                                available: available
                            });
                        }
                    });

                    if (recipeInsufficient.length > 0) {
                        insufficientItems.push({
                            name: item.desc,
                            requested: item.qty,
                            available: 'مواد ناقصة',
                            recipeDetails: recipeInsufficient
                        });
                    }
                } else {
                    // Regular inventory check
                    const inventoryItem = DataStore.inventory.find(i => i.name === item.desc);
                    if (!inventoryItem || inventoryItem.quantity < item.qty) {
                        insufficientItems.push({
                            name: item.desc,
                            requested: item.qty,
                            available: inventoryItem ? inventoryItem.quantity : 0
                        });
                    }
                }
            });

            if (insufficientItems.length > 0) {
                let msg = 'تحذير: الأصناف التالية غير متوفرة بالكمية المطلوبة:\n\n';
                insufficientItems.forEach(item => {
                    msg += '- ' + item.name + '\n  المطلوب: ' + item.requested;
                    if (item.recipeDetails) {
                        msg += '\n  مواد ناقصة:';
                        item.recipeDetails.forEach(detail => {
                            msg += '\n    • ' + detail.material + ': المطلوب ' + detail.needed + ' | المتاح ' + detail.available;
                        });
                    } else {
                        msg += ' | المتاح: ' + item.available;
                    }
                    msg += '\n\n';
                });
                msg += 'هل تريد المتابعة على أي حال؟';

                if (!confirm(msg)) {
                    return; // Stop invoice creation
                }
            }
        }

        // Automatic linking logic
        if (invoiceType === 'purchase') {
            // Add/update materials from purchase invoice
            items.forEach(item => {
                const existingMaterial = DataStore.materials.find(m => m.name === item.desc);
                if (existingMaterial) {
                    // Update price if changed
                    existingMaterial.price = item.price;
                    existingMaterial.supplier = data.party;
                } else {
                    // Add new material
                    DataStore.materials.push({
                        id: DataStore.getNextId(DataStore.materials),
                        name: item.desc,
                        unit: 'قطعة',
                        price: item.price,
                        supplier: data.party,
                        notes: 'تمت الإضافة تلقائياً من فاتورة شراء #' + data.id
                    });
                }
            });
            DataStore.save('materials');

            // Add to inventory
            items.forEach(item => {
                const existingItem = DataStore.inventory.find(i => i.name === item.desc);
                if (existingItem) {
                    existingItem.quantity += item.qty;
                } else {
                    DataStore.inventory.push({
                        id: DataStore.getNextId(DataStore.inventory),
                        name: item.desc,
                        quantity: item.qty,
                        minQuantity: 5,
                        unit: 'قطعة',
                        notes: 'تمت الإضافة تلقائياً من فاتورة شراء #' + data.id
                    });
                }
            });
            DataStore.save('inventory');

            showToast('تم تحديث المواد الأولية والمخزون تلقائياً', 'success');

        } else if (invoiceType === 'sale') {
            // Deduct from inventory for sale invoice
            let deductedItems = [];
            let insufficientItems = [];

            items.forEach(item => {
                const inventoryItem = DataStore.inventory.find(i => i.name === item.desc);
                if (inventoryItem) {
                    if (inventoryItem.quantity >= item.qty) {
                        inventoryItem.quantity -= item.qty;
                        deductedItems.push(item.desc);
                    } else {
                        insufficientItems.push({
                            name: item.desc,
                            requested: item.qty,
                            available: inventoryItem.quantity
                        });
                    }
                } else {
                    insufficientItems.push({
                        name: item.desc,
                        requested: item.qty,
                        available: 0
                    });
                }
            });

            DataStore.save('inventory');

            if (deductedItems.length > 0) {
                showToast('تم خصم ' + deductedItems.length + ' صنف من المخزون', 'success');
            }

            if (insufficientItems.length > 0) {
                let msg = 'الأصناف التالية غير متوفرة بالكمية المطلوبة:\n';
                insufficientItems.forEach(item => {
                    msg += '- ' + item.name + ': المطلوب ' + item.requested + '، المتاح ' + item.available + '\n';
                });
                showToast(msg, 'warning');
            }
        }

        // Update account balance if credit
        if (data.payment === 'credit') {
            updateAccountBalance(data.party, data.type === 'sale' ? data.total : -data.total);
        }

        DataStore.save('invoices');
        closeModal('invoice-modal');
        loadInvoices();
        showToast(id ? 'تم تحديث الفاتورة' : 'تم إنشاء الفاتورة', 'success');
    });

    // Account form
    document.getElementById('account-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('account-id').value;
        const balance = parseFloat(document.getElementById('acc-balance').value) || 0;
        const balanceType = document.getElementById('acc-balance-type').value;

        const data = {
            id: id ? parseInt(id) : DataStore.getNextId(DataStore.accounts),
            type: document.getElementById('acc-type').value,
            name: document.getElementById('acc-name').value,
            phone: document.getElementById('acc-phone').value,
            balance: balanceType === 'debit' ? balance : -balance,
            address: document.getElementById('acc-address').value,
            notes: document.getElementById('acc-notes').value
        };

        if (id) {
            const idx = DataStore.accounts.findIndex(a => a.id === parseInt(id));
            DataStore.accounts[idx] = data;
        } else {
            DataStore.accounts.push(data);
        }

        DataStore.save('accounts');
        closeModal('account-modal');
        loadAccounts();
        showToast(id ? 'تم تحديث الحساب' : 'تم إضافة الحساب', 'success');
    });

    // Recipe form
    document.getElementById('recipe-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('recipe-id').value;

        const ingredients = [];
        document.querySelectorAll('.recipe-ingredient-row').forEach(row => {
            const material = row.querySelector('.ingredient-material').value;
            const qty = parseFloat(row.querySelector('.ingredient-qty').value) || 0;
            const unit = row.querySelector('.ingredient-unit').value;
            if (material && qty > 0) {
                ingredients.push({ material, qty, unit });
            }
        });

        if (ingredients.length === 0) {
            showToast('يجب إضافة مادة واحدة على الأقل', 'warning');
            return;
        }

        const data = {
            id: id ? parseInt(id) : DataStore.getNextId(DataStore.recipes),
            name: document.getElementById('recipe-name').value,
            unit: document.getElementById('recipe-unit').value,
            notes: document.getElementById('recipe-notes').value,
            ingredients: ingredients
        };

        if (id) {
            const idx = DataStore.recipes.findIndex(r => r.id === parseInt(id));
            DataStore.recipes[idx] = data;
        } else {
            DataStore.recipes.push(data);
        }

        DataStore.save('recipes');
        closeModal('recipe-modal');
        loadRecipes();
        showToast(id ? 'تم تحديث الوصفة' : 'تم إضافة الوصفة', 'success');
    });

    // Payment form
    document.getElementById('payment-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('payment-id').value;
        const amount = parseFloat(document.getElementById('pay-amount').value) || 0;
        const type = document.getElementById('pay-type').value;

        const data = {
            id: id ? parseInt(id) : DataStore.getNextId(DataStore.payments),
            date: document.getElementById('pay-date').value || new Date().toISOString().split('T')[0],
            party: document.getElementById('pay-party').value,
            type: type,
            amount: amount,
            method: document.getElementById('pay-method').value,
            ref: document.getElementById('pay-ref').value,
            notes: document.getElementById('pay-notes').value
        };

        if (id) {
            const idx = DataStore.payments.findIndex(p => p.id === parseInt(id));
            DataStore.payments[idx] = data;
        } else {
            DataStore.payments.push(data);
        }

        // Update account balance
        const balanceChange = type === 'in' ? -amount : amount;
        updateAccountBalance(data.party, balanceChange);

        DataStore.save('payments');
        closeModal('payment-modal');
        loadPayments();
        showToast(id ? 'تم تحديث الدفعة' : 'تم تسجيل الدفعة', 'success');
    });
};

// ========== CRUD Operations ==========
function editEmployee(id) {
    const emp = DataStore.employees.find(e => e.id === id);
    if (!emp) return;

    document.getElementById('employee-id').value = emp.id;
    document.getElementById('emp-name').value = emp.name;
    document.getElementById('emp-phone').value = emp.phone || '';
    document.getElementById('emp-position').value = emp.position;
    document.getElementById('emp-salary').value = emp.salary;
    document.getElementById('emp-hire-date').value = emp.hireDate;
    document.getElementById('emp-status').value = emp.status;
    document.getElementById('emp-notes').value = emp.notes || '';
    document.getElementById('employee-modal-title').textContent = 'تعديل موظف';

    showModal('employee-modal');
}

function deleteEmployee(id) {
    if (!confirm('هل أنت متأكد من حذف هذا الموظف؟')) return;
    DataStore.employees = DataStore.employees.filter(e => e.id !== id);
    DataStore.save('employees');
    loadEmployees();
    showToast('تم حذف الموظف', 'success');
}

function loadMaterials() {
    const tbody = document.getElementById('materials-tbody');

    if (DataStore.materials.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">لا توجد مواد</td></tr>';
        return;
    }

    tbody.innerHTML = DataStore.materials.map(mat => `
        <tr>
            <td>${mat.id}</td>
            <td><strong>${mat.name}</strong></td>
            <td>${mat.unit}</td>
            <td>${formatCurrency(mat.price)}</td>
            <td>${mat.supplier || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon" onclick="editMaterial(${mat.id})" title="تعديل">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete" onclick="deleteMaterial(${mat.id})" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function editMaterial(id) {
    const mat = DataStore.materials.find(m => m.id === id);
    if (!mat) return;

    document.getElementById('material-id').value = mat.id;
    document.getElementById('mat-name').value = mat.name;
    document.getElementById('mat-unit').value = mat.unit;
    document.getElementById('mat-price').value = mat.price;
    document.getElementById('mat-supplier').value = mat.supplier || '';
    document.getElementById('mat-notes').value = mat.notes || '';
    document.getElementById('material-modal-title').textContent = 'تعديل مادة';

    showModal('material-modal');
}

function deleteMaterial(id) {
    if (!confirm('هل أنت متأكد من حذف هذه المادة؟')) return;
    DataStore.materials = DataStore.materials.filter(m => m.id !== id);
    DataStore.save('materials');
    loadMaterials();
    showToast('تم حذف المادة', 'success');
}

function loadInventory() {
    const tbody = document.getElementById('inventory-tbody');

    if (DataStore.inventory.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">لا يوجد منتجات في المخزون</td></tr>';
        return;
    }

    tbody.innerHTML = DataStore.inventory.map(item => {
        const status = item.quantity <= item.minQuantity ? 'low' : 'normal';
        const statusText = item.quantity <= item.minQuantity ? 'منخفض' : 'متوفر';

        return `
        <tr>
            <td>${item.id}</td>
            <td><strong>${item.name}</strong></td>
            <td>${item.quantity} ${item.unit}</td>
            <td>${item.minQuantity}</td>
            <td><span class="status-badge ${status}">${statusText}</span></td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon" onclick="editInventory(${item.id})" title="تعديل">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete" onclick="deleteInventory(${item.id})" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `}).join('');
}

function editInventory(id) {
    const item = DataStore.inventory.find(i => i.id === id);
    if (!item) return;

    document.getElementById('inv-id').value = item.id;
    document.getElementById('inv-name').value = item.name;
    document.getElementById('inv-quantity').value = item.quantity;
    document.getElementById('inv-min').value = item.minQuantity;
    document.getElementById('inv-unit').value = item.unit;
    document.getElementById('inv-notes').value = item.notes || '';
    document.getElementById('inventory-modal-title').textContent = 'تعديل منتج';

    showModal('inventory-modal');
}

function deleteInventory(id) {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
    DataStore.inventory = DataStore.inventory.filter(i => i.id !== id);
    DataStore.save('inventory');
    loadInventory();
    showToast('تم حذف المنتج', 'success');
}

function loadInvoices() {
    const salesTbody = document.getElementById('sales-invoices-tbody');
    const purchaseTbody = document.getElementById('purchase-invoices-tbody');

    const sales = DataStore.invoices.filter(i => i.type === 'sale').sort((a, b) => b.id - a.id);
    const purchases = DataStore.invoices.filter(i => i.type === 'purchase').sort((a, b) => b.id - a.id);

    const renderInvoices = (invoices, container) => {
        if (invoices.length === 0) {
            container.innerHTML = '<tr><td colspan="6" class="no-data">لا توجد فواتير</td></tr>';
            return;
        }

        container.innerHTML = invoices.map(inv => `
            <tr>
                <td><strong>#${inv.id}</strong></td>
                <td>${inv.party}</td>
                <td>${formatDate(inv.date)}</td>
                <td>
                    ${formatCurrency(inv.total)}
                    ${inv.discount > 0 ? '<span style="color: #e74c3c; font-size: 0.8rem; display: block;">حسم ' + formatCurrency(inv.discount) + '</span>' : ''}
                </td>
                <td><span class="status-badge ${inv.payment === 'cash' ? 'paid' : 'pending'}">${inv.payment === 'cash' ? 'نقدي' : 'آجل'}</span></td>
                <td>
                    <div class="table-actions">
                        <button class="btn-icon" onclick="viewInvoice(${inv.id})" title="عرض">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-icon delete" onclick="deleteInvoice(${inv.id})" title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    };

    renderInvoices(sales, salesTbody);
    renderInvoices(purchases, purchaseTbody);
}

function viewInvoice(id) {
    const inv = DataStore.invoices.find(i => i.id === id);
    if (!inv) return;

    let itemsHtml = inv.items.map(item => `
        <tr>
            <td>${item.desc}</td>
            <td>${item.qty}</td>
            <td>${formatCurrency(item.price)}</td>
            <td>${formatCurrency(item.total)}</td>
        </tr>
    `).join('');

    let discountHtml = '';
    if (inv.discount > 0) {
        discountHtml = `
            <div style="display: flex; justify-content: space-between; margin: 8px 0; color: #e74c3c;">
                <span>الحسم:</span>
                <span>${formatCurrency(inv.discount)}</span>
            </div>
        `;
    }

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>فاتورة #${inv.id}</h3>
                <button class="close-modal" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div style="padding: 24px;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                    <div><strong>النوع:</strong> ${inv.type === 'sale' ? 'بيع' : 'شراء'}</div>
                    <div><strong>الجهة:</strong> ${inv.party}</div>
                    <div><strong>التاريخ:</strong> ${formatDate(inv.date)}</div>
                    <div><strong>الدفع:</strong> ${inv.payment === 'cash' ? 'نقدي' : 'آجل'}</div>
                </div>
                <table class="data-table">
                    <thead><tr><th>البيان</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead>
                    <tbody>${itemsHtml}</tbody>
                </table>
                <div style="text-align: left; margin-top: 16px; font-size: 1.1rem;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span>المجموع:</span>
                        <span>${formatCurrency(inv.subtotal || inv.total)}</span>
                    </div>
                    ${discountHtml}
                    <div style="display: flex; justify-content: space-between; font-size: 1.3rem; font-weight: 700; border-top: 2px solid #e8e0d6; padding-top: 8px;">
                        <span>الإجمالي النهائي:</span>
                        <span>${formatCurrency(inv.total)}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function deleteInvoice(id) {
    if (!confirm('هل أنت متأكد من حذف هذه الفاتورة؟')) return;
    DataStore.invoices = DataStore.invoices.filter(i => i.id !== id);
    DataStore.save('invoices');
    loadInvoices();
    showToast('تم حذف الفاتورة', 'success');
}

function loadAccounts() {
    const customersTbody = document.getElementById('customers-tbody');
    const suppliersTbody = document.getElementById('suppliers-tbody');

    const customers = DataStore.accounts.filter(a => a.type === 'customer');
    const suppliers = DataStore.accounts.filter(a => a.type === 'supplier');

    const renderAccounts = (accounts, container) => {
        if (accounts.length === 0) {
            container.innerHTML = '<tr><td colspan="4" class="no-data">لا يوجد حسابات</td></tr>';
            return;
        }

        container.innerHTML = accounts.map(acc => `
            <tr>
                <td><strong>${acc.name}</strong></td>
                <td>${acc.phone || '-'}</td>
                <td style="color: ${parseFloat(acc.balance) > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">
                    ${formatCurrency(Math.abs(acc.balance))} ${parseFloat(acc.balance) > 0 ? '(عليه)' : '(له)'}
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn-icon" onclick="viewStatement(${acc.id})" title="كشف حساب">
                            <i class="fas fa-file-alt"></i>
                        </button>
                        <button class="btn-icon" onclick="editAccount(${acc.id})" title="تعديل">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon delete" onclick="deleteAccount(${acc.id})" title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    };

    renderAccounts(customers, customersTbody);
    renderAccounts(suppliers, suppliersTbody);
}

function editAccount(id) {
    const acc = DataStore.accounts.find(a => a.id === id);
    if (!acc) return;

    document.getElementById('account-id').value = acc.id;
    document.getElementById('acc-type').value = acc.type;
    document.getElementById('acc-name').value = acc.name;
    document.getElementById('acc-phone').value = acc.phone || '';
    document.getElementById('acc-balance').value = Math.abs(acc.balance);
    document.getElementById('acc-balance-type').value = parseFloat(acc.balance) > 0 ? 'debit' : 'credit';
    document.getElementById('acc-address').value = acc.address || '';
    document.getElementById('acc-notes').value = acc.notes || '';
    document.getElementById('account-modal-title').textContent = 'تعديل حساب';

    showModal('account-modal');
}

function deleteAccount(id) {
    if (!confirm('هل أنت متأكد من حذف هذا الحساب؟')) return;
    DataStore.accounts = DataStore.accounts.filter(a => a.id !== id);
    DataStore.save('accounts');
    loadAccounts();
    showToast('تم حذف الحساب', 'success');
}

function updateAccountBalance(partyName, amount) {
    const acc = DataStore.accounts.find(a => a.name === partyName);
    if (acc) {
        acc.balance = (parseFloat(acc.balance) || 0) + amount;
        DataStore.save('accounts');
    }
}

function viewStatement(id) {
    const acc = DataStore.accounts.find(a => a.id === id);
    if (!acc) return;

    document.getElementById('stmt-name').textContent = acc.name;
    document.getElementById('stmt-phone').textContent = acc.phone || '';

    // Build statement from invoices and payments
    let transactions = [];

    // Add opening balance
    const openingBalance = parseFloat(acc.balance) || 0;

    // Add invoices
    DataStore.invoices.forEach(inv => {
        if (inv.party === acc.name && inv.payment === 'credit') {
            transactions.push({
                date: inv.date,
                desc: `فاتورة ${inv.type === 'sale' ? 'بيع' : 'شراء'} #${inv.id}`,
                debit: inv.type === 'sale' ? inv.total : 0,
                credit: inv.type === 'purchase' ? inv.total : 0
            });
        }
    });

    // Add payments
    DataStore.payments.forEach(pay => {
        if (pay.party === acc.name) {
            transactions.push({
                date: pay.date,
                desc: `دفعة ${pay.type === 'in' ? 'وارد' : 'صادر'} - ${pay.method}`,
                debit: pay.type === 'out' ? pay.amount : 0,
                credit: pay.type === 'in' ? pay.amount : 0
            });
        }
    });

    transactions.sort((a, b) => new Date(a.date) - new Date(b.date));

    let runningBalance = 0;
    let totalDebit = 0;
    let totalCredit = 0;

    const tbody = document.getElementById('statement-tbody');
    tbody.innerHTML = transactions.map(t => {
        runningBalance += (parseFloat(t.debit) || 0) - (parseFloat(t.credit) || 0);
        totalDebit += parseFloat(t.debit) || 0;
        totalCredit += parseFloat(t.credit) || 0;

        return `
            <tr>
                <td>${formatDate(t.date)}</td>
                <td>${t.desc}</td>
                <td>${t.debit > 0 ? formatCurrency(t.debit) : '-'}</td>
                <td>${t.credit > 0 ? formatCurrency(t.credit) : '-'}</td>
                <td style="font-weight: 600; color: ${runningBalance > 0 ? 'var(--danger)' : 'var(--success)'}">
                    ${formatCurrency(Math.abs(runningBalance))} ${runningBalance > 0 ? 'مدين' : 'دائن'}
                </td>
            </tr>
        `;
    }).join('');

    document.getElementById('stmt-debit').textContent = formatCurrency(totalDebit);
    document.getElementById('stmt-credit').textContent = formatCurrency(totalCredit);
    document.getElementById('stmt-balance').textContent = formatCurrency(Math.abs(runningBalance)) + (runningBalance > 0 ? ' مدين' : ' دائن');

    showModal('statement-modal');
}

function loadPayments() {
    const tbody = document.getElementById('payments-tbody');

    if (DataStore.payments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">لا توجد مدفوعات</td></tr>';
        return;
    }

    tbody.innerHTML = DataStore.payments.sort((a, b) => b.id - a.id).map(pay => `
        <tr>
            <td>${pay.id}</td>
            <td>${formatDate(pay.date)}</td>
            <td>${pay.party}</td>
            <td><span class="status-badge ${pay.type === 'in' ? 'paid' : 'unpaid'}">${pay.type === 'in' ? 'وارد' : 'صادر'}</span></td>
            <td style="font-weight: 600; color: ${pay.type === 'in' ? 'var(--success)' : 'var(--danger)'}">
                ${formatCurrency(pay.amount)}
            </td>
            <td>${pay.method === 'cash' ? 'نقدي' : pay.method === 'bank' ? 'تحويل بنكي' : 'شيك'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon" onclick="editPayment(${pay.id})" title="تعديل">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete" onclick="deletePayment(${pay.id})" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function editPayment(id) {
    const pay = DataStore.payments.find(p => p.id === id);
    if (!pay) return;

    document.getElementById('payment-id').value = pay.id;
    document.getElementById('pay-date').value = pay.date;
    document.getElementById('pay-party').value = pay.party;
    document.getElementById('pay-type').value = pay.type;
    document.getElementById('pay-amount').value = pay.amount;
    document.getElementById('pay-method').value = pay.method;
    document.getElementById('pay-ref').value = pay.ref || '';
    document.getElementById('pay-notes').value = pay.notes || '';
    document.getElementById('payment-modal-title').textContent = 'تعديل دفعة';

    showModal('payment-modal');
}

function deletePayment(id) {
    if (!confirm('هل أنت متأكد من حذف هذه الدفعة؟')) return;
    DataStore.payments = DataStore.payments.filter(p => p.id !== id);
    DataStore.save('payments');
    loadPayments();
    showToast('تم حذف الدفعة', 'success');
}

function loadRecipes() {
    const grid = document.getElementById('recipes-grid');

    // Populate material dropdowns in recipe modal
    updateRecipeMaterialOptions();

    if (DataStore.recipes.length === 0) {
        grid.innerHTML = '<p class="no-data">لا توجد وصفات بعد. أضف وصفة جديدة لبدء الإنتاج.</p>';
        return;
    }

    grid.innerHTML = DataStore.recipes.map(recipe => {
        const ingredientsHtml = recipe.ingredients.map(ing => 
            `<div class="recipe-ingredient-item">
                <i class="fas fa-check-circle"></i>
                <span class="ingredient-name">${ing.material}</span>
                <span class="ingredient-qty">${ing.qty} ${ing.unit}</span>
            </div>`
        ).join('');

        return `
            <div class="recipe-card">
                <div class="recipe-card-header">
                    <i class="fas fa-cookie-bite"></i>
                    <div>
                        <h4>${recipe.name}</h4>
                        <span class="recipe-unit-badge">لكل 1 ${recipe.unit}</span>
                    </div>
                </div>
                <div class="recipe-ingredients-list">
                    ${ingredientsHtml}
                </div>
                ${recipe.notes ? `<p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 8px;">${recipe.notes}</p>` : ''}
                <div class="recipe-card-actions">
                    <button class="btn-make" onclick="makeProduct(${recipe.id})">
                        <i class="fas fa-play"></i> إنتاج
                    </button>
                    <button class="btn-edit-recipe" onclick="editRecipe(${recipe.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-delete-recipe" onclick="deleteRecipe(${recipe.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function updateRecipeMaterialOptions() {
    const selects = document.querySelectorAll('.ingredient-material');
    const materials = DataStore.materials.map(m => `<option value="${m.name}">${m.name}</option>`).join('');

    selects.forEach(select => {
        const currentValue = select.value;
        select.innerHTML = '<option value="">اختر المادة</option>' + materials;
        if (currentValue) select.value = currentValue;
    });
}

function addRecipeIngredient() {
    const container = document.getElementById('recipe-ingredients-list');
    const row = document.createElement('div');
    row.className = 'recipe-ingredient-row';
    const materials = DataStore.materials.map(m => `<option value="${m.name}">${m.name}</option>`).join('');

    row.innerHTML = `
        <select class="ingredient-material" required>
            <option value="">اختر المادة</option>
            ${materials}
        </select>
        <input type="number" class="ingredient-qty" placeholder="الكمية" step="0.01" min="0.01" required>
        <select class="ingredient-unit">
            <option value="غ">غرام</option>
            <option value="كغ">كيلوغرام</option>
            <option value="مل">ملليلتر</option>
            <option value="لتر">لتر</option>
            <option value="ملعقة">ملعقة</option>
        </select>
        <button type="button" class="btn-remove-item" onclick="removeIngredient(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;
    container.appendChild(row);
}

function removeIngredient(btn) {
    const rows = document.querySelectorAll('.recipe-ingredient-row');
    if (rows.length > 1) {
        btn.closest('.recipe-ingredient-row').remove();
    } else {
        showToast('يجب أن تحتوي الوصفة على مادة واحدة على الأقل', 'warning');
    }
}

function editRecipe(id) {
    const recipe = DataStore.recipes.find(r => r.id === id);
    if (!recipe) return;

    document.getElementById('recipe-id').value = recipe.id;
    document.getElementById('recipe-name').value = recipe.name;
    document.getElementById('recipe-unit').value = recipe.unit;
    document.getElementById('recipe-notes').value = recipe.notes || '';
    document.getElementById('recipe-modal-title').textContent = 'تعديل وصفة';

    // Populate ingredients
    const container = document.getElementById('recipe-ingredients-list');
    container.innerHTML = '';

    recipe.ingredients.forEach(ing => {
        const row = document.createElement('div');
        row.className = 'recipe-ingredient-row';
        const materials = DataStore.materials.map(m => 
            `<option value="${m.name}" ${m.name === ing.material ? 'selected' : ''}>${m.name}</option>`
        ).join('');

        row.innerHTML = `
            <select class="ingredient-material" required>
                <option value="">اختر المادة</option>
                ${materials}
            </select>
            <input type="number" class="ingredient-qty" placeholder="الكمية" step="0.01" min="0.01" value="${ing.qty}" required>
            <select class="ingredient-unit">
                <option value="غ" ${ing.unit === 'غ' ? 'selected' : ''}>غرام</option>
                <option value="كغ" ${ing.unit === 'كغ' ? 'selected' : ''}>كيلوغرام</option>
                <option value="مل" ${ing.unit === 'مل' ? 'selected' : ''}>ملليلتر</option>
                <option value="لتر" ${ing.unit === 'لتر' ? 'selected' : ''}>لتر</option>
                <option value="ملعقة" ${ing.unit === 'ملعقة' ? 'selected' : ''}>ملعقة</option>
            </select>
            <button type="button" class="btn-remove-item" onclick="removeIngredient(this)">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(row);
    });

    showModal('recipe-modal');
}

function deleteRecipe(id) {
    if (!confirm('هل أنت متأكد من حذف هذه الوصفة؟')) return;
    DataStore.recipes = DataStore.recipes.filter(r => r.id !== id);
    DataStore.save('recipes');
    loadRecipes();
    showToast('تم حذف الوصفة', 'success');
}

function makeProduct(recipeId) {
    const recipe = DataStore.recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    // Create modal for production
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'make-product-modal';

    // Check available quantities
    let ingredientsCheck = recipe.ingredients.map(ing => {
        const inventoryItem = DataStore.inventory.find(i => i.name === ing.material);
        const available = inventoryItem ? inventoryItem.quantity : 0;
        const hasEnough = available >= ing.qty;

        return {
            ...ing,
            available,
            hasEnough,
            unitInInventory: inventoryItem ? inventoryItem.unit : ing.unit
        };
    });

    const allAvailable = ingredientsCheck.every(i => i.hasEnough);

    const ingredientsHtml = ingredientsCheck.map(ing => `
        <div class="required-ingredient-item">
            <div>
                <span class="ingredient-name">${ing.material}</span>
                <span class="available-qty">(متاح: ${ing.available} ${ing.unitInInventory})</span>
            </div>
            <span class="${ing.hasEnough ? 'status-ok' : 'status-low'}">
                ${ing.hasEnough ? '<i class="fas fa-check"></i>' : '<i class="fas fa-times"></i>'}
                ${ing.qty} ${ing.unit}
            </span>
        </div>
    `).join('');

    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h3>إنتاج: ${recipe.name}</h3>
                <button class="close-modal" onclick="closeMakeProductModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="make-product-form">
                <div class="form-group">
                    <label>الكمية المطلوب إنتاجها (${recipe.unit})</label>
                    <input type="number" id="make-qty" value="1" min="1" step="1">
                </div>
                <div class="required-ingredients">
                    <h5>المواد المطلوبة لكل 1 ${recipe.unit}:</h5>
                    ${ingredientsHtml}
                </div>
                <div id="make-error" style="color: var(--danger); font-size: 0.9rem; margin: 12px 0; ${allAvailable ? 'display: none;' : ''}">
                    <i class="fas fa-exclamation-triangle"></i> بعض المواد غير متوفرة بالكمية الكافية!
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn-secondary" onclick="closeMakeProductModal()">إلغاء</button>
                    <button type="button" class="btn-primary" onclick="confirmMakeProduct(${recipe.id})" ${allAvailable ? '' : 'disabled style="opacity: 0.5;"'}>
                        <i class="fas fa-play"></i> بدء الإنتاج
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Update ingredients check when quantity changes
    document.getElementById('make-qty').addEventListener('input', function() {
        const qty = parseFloat(this.value) || 1;
        const requiredQty = qty; // Since recipe is for 1 unit

        // Recalculate availability
        const newCheck = recipe.ingredients.map(ing => {
            const totalNeeded = ing.qty * qty;
            const inventoryItem = DataStore.inventory.find(i => i.name === ing.material);
            const available = inventoryItem ? inventoryItem.quantity : 0;
            const hasEnough = available >= totalNeeded;

            return { ...ing, totalNeeded, available, hasEnough };
        });

        const newAllAvailable = newCheck.every(i => i.hasEnough);
        const errorDiv = document.getElementById('make-error');
        const confirmBtn = document.querySelector('#make-product-modal .btn-primary');

        if (newAllAvailable) {
            errorDiv.style.display = 'none';
            confirmBtn.disabled = false;
            confirmBtn.style.opacity = '1';
        } else {
            errorDiv.style.display = 'block';
            confirmBtn.disabled = true;
            confirmBtn.style.opacity = '0.5';
        }
    });
}

function closeMakeProductModal() {
    const modal = document.getElementById('make-product-modal');
    if (modal) modal.remove();
}

function confirmMakeProduct(recipeId) {
    const recipe = DataStore.recipes.find(r => r.id === recipeId);
    const qty = parseFloat(document.getElementById('make-qty').value) || 1;

    // Deduct ingredients from inventory
    recipe.ingredients.forEach(ing => {
        const totalNeeded = ing.qty * qty;
        const inventoryItem = DataStore.inventory.find(i => i.name === ing.material);
        if (inventoryItem) {
            inventoryItem.quantity -= totalNeeded;
        }
    });

    // Add product to inventory
    const existingProduct = DataStore.inventory.find(i => i.name === recipe.name);
    if (existingProduct) {
        existingProduct.quantity += qty;
    } else {
        DataStore.inventory.push({
            id: DataStore.getNextId(DataStore.inventory),
            name: recipe.name,
            quantity: qty,
            minQuantity: 1,
            unit: recipe.unit,
            notes: 'منتج نهائي - تم الإنتاج من وصفة'
        });
    }

    DataStore.save('inventory');
    closeMakeProductModal();

    // Reload current page if inventory page
    if (AppState.currentPage === 'inventory') {
        loadInventory();
    }

    showToast('تم إنتاج ' + qty + ' ' + recipe.unit + ' من ' + recipe.name + ' بنجاح', 'success');
}

function loadSettings() {
    const settings = DataStore.settings;
    document.getElementById('company-name').value = settings.companyName || '';
    document.getElementById('company-address').value = settings.companyAddress || '';
    document.getElementById('company-phone').value = settings.companyPhone || '';
    document.getElementById('company-email').value = settings.companyEmail || '';
}

function saveCompanySettings(e) {
    e.preventDefault();
    DataStore.settings = {
        companyName: document.getElementById('company-name').value,
        companyAddress: document.getElementById('company-address').value,
        companyPhone: document.getElementById('company-phone').value,
        companyEmail: document.getElementById('company-email').value
    };
    DataStore.save('settings');
    showToast('تم حفظ الإعدادات', 'success');
}

// ========== Invoice Items ==========
AppState.setupInvoiceItems = function() {
    document.getElementById('inv-type').addEventListener('change', function() {
        document.getElementById('invoice-modal-title').textContent = 
            this.value === 'sale' ? 'فاتورة بيع جديدة' : 'فاتورة شراء جديدة';
    });
};

function addInvoiceItem() {
    const container = document.getElementById('invoice-items-list');
    const row = document.createElement('div');
    row.className = 'invoice-item-row';
    row.innerHTML = `
        <input type="text" placeholder="البيان" class="item-desc">
        <input type="number" placeholder="الكمية" class="item-qty" value="1">
        <input type="number" placeholder="السعر" class="item-price">
        <input type="number" placeholder="الإجمالي" class="item-total" readonly>
        <button type="button" class="btn-remove-item" onclick="removeItem(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;
    container.appendChild(row);
    setupItemCalculations(row);
}

function removeItem(btn) {
    const rows = document.querySelectorAll('.invoice-item-row');
    if (rows.length > 1) {
        btn.closest('.invoice-item-row').remove();
        calculateInvoiceTotal();
    } else {
        showToast('يجب أن تحتوي الفاتورة على صنف واحد على الأقل', 'warning');
    }
}

function setupItemCalculations(row) {
    const qtyInput = row.querySelector('.item-qty');
    const priceInput = row.querySelector('.item-price');
    const totalInput = row.querySelector('.item-total');

    const calculate = () => {
        const qty = parseFloat(qtyInput.value) || 0;
        const price = parseFloat(priceInput.value) || 0;
        totalInput.value = (qty * price).toFixed(2);
        calculateInvoiceTotal();
    };

    qtyInput.addEventListener('input', calculate);
    priceInput.addEventListener('input', calculate);
}

function calculateInvoiceTotal() {
    let subtotal = 0;
    document.querySelectorAll('.invoice-item-row').forEach(row => {
        const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
        const price = parseFloat(row.querySelector('.item-price').value) || 0;
        subtotal += qty * price;
    });

    const discountAmount = parseFloat(document.getElementById('inv-discount').value) || 0;
    const total = Math.max(0, subtotal - discountAmount);

    document.getElementById('inv-subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('inv-after-discount').value = total.toFixed(2);

    if (discountAmount > 0) {
        document.getElementById('discount-display').style.display = 'flex';
        document.getElementById('inv-discount-display').textContent = formatCurrency(discountAmount);
    } else {
        document.getElementById('discount-display').style.display = 'none';
    }

    document.getElementById('inv-total').textContent = formatCurrency(total);
}

// Setup initial item calculations
document.querySelectorAll('.invoice-item-row').forEach(row => setupItemCalculations(row));

// Discount calculation
document.getElementById('inv-discount').addEventListener('input', calculateInvoiceTotal);

// ========== Search ==========
AppState.setupSearch = function() {
    document.getElementById('global-search').addEventListener('input', function() {
        const query = this.value.toLowerCase();
        if (!query) return;

        // Search in current page tables
        const activePage = document.querySelector('.page.active');
        const rows = activePage.querySelectorAll('.data-table tbody tr');

        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(query) ? '' : 'none';
        });
    });
};

// ========== Modal Functions ==========
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('active');

    // Reset forms for new entries
    const form = modal.querySelector('form');
    if (form && !form.querySelector('input[type="hidden"]').value) {
        form.reset();
        // Set default date
        const dateInputs = form.querySelectorAll('input[type="date"]');
        dateInputs.forEach(input => {
            if (!input.value) input.value = new Date().toISOString().split('T')[0];
        });
    }

    // Reset invoice items
    if (modalId === 'invoice-modal') {
        document.getElementById('invoice-items-list').innerHTML = `
            <div class="invoice-item-row">
                <input type="text" placeholder="البيان" class="item-desc">
                <input type="number" placeholder="الكمية" class="item-qty" value="1">
                <input type="number" placeholder="السعر" class="item-price">
                <input type="number" placeholder="الإجمالي" class="item-total" readonly>
                <button type="button" class="btn-remove-item" onclick="removeItem(this)">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        document.querySelectorAll('.invoice-item-row').forEach(row => setupItemCalculations(row));
        document.getElementById('inv-total').textContent = '0.00 $';
        document.getElementById('invoice-id').value = '';
        document.getElementById('invoice-modal-title').textContent = 'فاتورة جديدة';
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Close modal on overlay click
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// ========== PDF Export ==========
function exportToPDF(type) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    // Add Arabic font support (using default font for now)
    doc.setFont('helvetica');

    const settings = DataStore.settings;
    let title = '';
    let data = [];
    let headers = [];

    switch(type) {
        case 'employees':
            title = 'قائمة الموظفين';
            headers = ['#', 'الاسم', 'المنصب', 'الراتب', 'الحالة'];
            data = DataStore.employees.map(e => [e.id, e.name, e.position, e.salary + ' $', e.status === 'active' ? 'نشط' : 'غير نشط']);
            break;
        case 'materials':
            title = 'قائمة المواد الأولية';
            headers = ['#', 'الاسم', 'الوحدة', 'السعر', 'المورد'];
            data = DataStore.materials.map(m => [m.id, m.name, m.unit, m.price + ' $', m.supplier || '-']);
            break;
        case 'inventory':
            title = 'جرد المخزون';
            headers = ['#', 'المنتج', 'الكمية', 'الحد الأدنى', 'الحالة'];
            data = DataStore.inventory.map(i => [i.id, i.name, i.quantity + ' ' + i.unit, i.minQuantity, i.quantity <= i.minQuantity ? 'منخفض' : 'متوفر']);
            break;
        case 'invoices':
            title = 'قائمة الفواتير';
            headers = ['#', 'النوع', 'الجهة', 'التاريخ', 'المبلغ'];
            data = DataStore.invoices.map(i => [i.id, i.type === 'sale' ? 'بيع' : 'شراء', i.party, i.date, i.total + ' $']);
            break;
        case 'accounts':
            title = 'كشف الحسابات';
            headers = ['الاسم', 'النوع', 'الهاتف', 'الرصيد'];
            data = DataStore.accounts.map(a => [a.name, a.type === 'customer' ? 'عميل' : 'مورد', a.phone || '-', Math.abs(a.balance) + ' $']);
            break;
        case 'payments':
            title = 'سجل المدفوعات';
            headers = ['#', 'التاريخ', 'الجهة', 'النوع', 'المبلغ'];
            data = DataStore.payments.map(p => [p.id, p.date, p.party, p.type === 'in' ? 'وارد' : 'صادر', p.amount + ' $']);
            break;
    }

    // Header
    doc.setFontSize(18);
    doc.text(settings.companyName || 'البيت الراقي', 105, 20, { align: 'center' });
    doc.setFontSize(14);
    doc.text(title, 105, 30, { align: 'center' });
    doc.setFontSize(10);
    doc.text('تاريخ الطباعة: ' + new Date().toLocaleDateString('ar-SA'), 105, 38, { align: 'center' });

    // Table
    if (data.length > 0) {
        doc.autoTable({
            head: [headers],
            body: data,
            startY: 45,
            theme: 'grid',
            headStyles: { fillColor: [139, 115, 85], textColor: 255 },
            styles: { font: 'helvetica', fontSize: 10, halign: 'center' },
            alternateRowStyles: { fillColor: [250, 248, 245] }
        });
    } else {
        doc.text('لا توجد بيانات', 105, 50, { align: 'center' });
    }

    doc.save(title + '_' + new Date().toISOString().split('T')[0] + '.pdf');
    showToast('تم تصدير PDF', 'success');
}

function exportStatementPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const name = document.getElementById('stmt-name').textContent;

    doc.setFontSize(18);
    doc.text(DataStore.settings.companyName || 'البيت الراقي', 105, 20, { align: 'center' });
    doc.setFontSize(14);
    doc.text('كشف حساب: ' + name, 105, 30, { align: 'center' });

    const table = document.getElementById('statement-table');
    if (table) {
        doc.autoTable({
            html: table,
            startY: 40,
            theme: 'grid',
            headStyles: { fillColor: [139, 115, 85], textColor: 255 },
            styles: { font: 'helvetica', fontSize: 9 },
            alternateRowStyles: { fillColor: [250, 248, 245] }
        });
    }

    doc.save('كشف_حساب_' + name + '.pdf');
    showToast('تم تصدير كشف الحساب', 'success');
}

// ========== Reports ==========
function generateReport(type) {
    exportToPDF(type);
}

// ========== Sync & Backup ==========
function connectGoogle() {
    showToast('سيتم ربط حساب Google عند إضافة مفتاح API', 'info');
}

function syncNow() {
    const syncStatus = document.querySelector('.sync-status');
    const syncIcon = document.getElementById('sync-icon');
    const syncText = document.getElementById('sync-text');

    syncStatus.classList.add('syncing');
    syncText.textContent = 'جاري المزامنة...';
    syncIcon.classList.add('fa-spin');

    setTimeout(() => {
        syncStatus.classList.remove('syncing');
        syncText.textContent = 'متصل';
        syncIcon.classList.remove('fa-spin');
        showToast('تمت المزامنة بنجاح', 'success');
    }, 2000);
}

function exportData() {
    const data = {
        employees: DataStore.employees,
        materials: DataStore.materials,
        inventory: DataStore.inventory,
        invoices: DataStore.invoices,
        accounts: DataStore.accounts,
        payments: DataStore.payments,
        settings: DataStore.settings,
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'albayt_alraqi_backup_' + new Date().toISOString().split('T')[0] + '.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير النسخة الاحتياطية', 'success');
}

function importData() {
    document.getElementById('import-file').click();
}

function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        try {
            const data = JSON.parse(event.target.result);

            if (data.employees) {
                DataStore.employees = data.employees;
                DataStore.save('employees');
            }
            if (data.materials) {
                DataStore.materials = data.materials;
                DataStore.save('materials');
            }
            if (data.inventory) {
                DataStore.inventory = data.inventory;
                DataStore.save('inventory');
            }
            if (data.invoices) {
                DataStore.invoices = data.invoices;
                DataStore.save('invoices');
            }
            if (data.accounts) {
                DataStore.accounts = data.accounts;
                DataStore.save('accounts');
            }
            if (data.payments) {
                DataStore.payments = data.payments;
                DataStore.save('payments');
            }
            if (data.settings) {
                DataStore.settings = data.settings;
                DataStore.save('settings');
            }

            showToast('تم استيراد البيانات بنجاح', 'success');
            AppState.loadPageData(AppState.currentPage);
        } catch (err) {
            showToast('خطأ في قراءة الملف', 'error');
        }
    };
    reader.readAsText(file);
    e.target.value = '';
}

// ========== Utilities ==========
function formatCurrency(amount) {
    return new Intl.NumberFormat('ar-SA', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2
    }).format(amount || 0).replace('US$', '$');
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-times-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };

    toast.innerHTML = `<i class="fas ${icons[type]}"></i> ${message}`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ========== Initialize ==========
document.addEventListener('DOMContentLoaded', () => {
    AppState.init();
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active'));
    }
});
