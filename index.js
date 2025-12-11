// Data storage 
let users = [];
let currentUser = null;
let transactions = [];

// Categories
const incomeCategories = ['Pocket Money', 'Part-time Job', 'Scholarship', 'Gift', 'Other Income'];
const expenseCategories = ['Food', 'Transport', 'Books', 'Entertainment', 'Bills', 'Shopping', 'Other Expense'];

// Utility
function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('transDate').value = today;
}

function updateCategories() {
    const type = document.getElementById('transType').value;
    const categorySelect = document.getElementById('transCategory');
    categorySelect.innerHTML = '<option value="">Select Category</option>';
    
    const categories = type === 'income' ? incomeCategories : expenseCategories;
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categorySelect.appendChild(option);
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Core Dashboard Logic
function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        currentUser.transactions = currentUser.transactions.filter(t => t.id !== id);
        loadDashboard();
    }
}

function loadDashboard() {
    document.getElementById('welcomeUser').textContent = `Hello, ${currentUser.username}! 👋`;
    
    let totalIncome = 0;
    let totalExpense = 0;
    
    currentUser.transactions.forEach(t => {
        if (t.type === 'income') {
            totalIncome += t.amount;
        } else {
            totalExpense += t.amount;
        }
    });
    
    const balance = totalIncome - totalExpense;
    
    document.getElementById('totalIncome').textContent = `৳${totalIncome.toFixed(2)}`;
    document.getElementById('totalExpense').textContent = `৳${totalExpense.toFixed(2)}`;
    document.getElementById('balance').textContent = `৳${balance.toFixed(2)}`;
    
    const transactionsList = document.getElementById('transactionsList');
    transactionsList.innerHTML = '';
    
    if (currentUser.transactions.length === 0) {
        transactionsList.innerHTML = '<div class="no-transactions">No transactions yet. Add your first transaction!</div>';
        return;
    }
    
    const sortedTransactions = [...currentUser.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedTransactions.forEach(t => {
        const div = document.createElement('div');
        div.className = `transaction-item ${t.type}-item`;
        div.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-type">${t.type}</div>
                <div class="transaction-description">${t.description}</div>
                <div class="transaction-category">${t.category} • ${formatDate(t.date)}</div>
            </div>
            <div class="transaction-amount ${t.type}-amount">${t.type === 'income' ? '+' : '-'}৳${t.amount.toFixed(2)}</div>
            <button class="delete-btn" onclick="deleteTransaction(${t.id})">Delete</button>
        `;
        transactionsList.appendChild(div);
    });
}

// UI Navigation
function showRegister() {
    document.getElementById('registerSection').classList.remove('hidden');
    document.getElementById('loginSection').classList.add('hidden');
    document.getElementById('dashboardSection').classList.add('hidden');
}

function showLogin() {
    document.getElementById('registerSection').classList.add('hidden');
    document.getElementById('loginSection').classList.remove('hidden');
    document.getElementById('dashboardSection').classList.add('hidden');
}

function showDashboard() {
    document.getElementById('registerSection').classList.add('hidden');
    document.getElementById('loginSection').classList.add('hidden');
    document.getElementById('dashboardSection').classList.remove('hidden');
    loadDashboard();
}

function logout() {
    currentUser = null;
    showLogin();
}

// Event Listeners
document.getElementById('registerForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('regEmail').value.trim();
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    document.getElementById('emailError').textContent = '';
    document.getElementById('usernameError').textContent = '';
    document.getElementById('passwordError').textContent = '';
    document.getElementById('confirmPasswordError').textContent = '';
    
    if (!validateEmail(email)) {
        document.getElementById('emailError').textContent = 'Please enter a valid email';
        return;
    }
    
    if (username.length < 3) {
        document.getElementById('usernameError').textContent = 'Username must be at least 3 characters';
        return;
    }
    
    if (password.length < 6) {
        document.getElementById('passwordError').textContent = 'Password must be at least 6 characters';
        return;
    }

    if (password !== confirmPassword) {
        document.getElementById('confirmPasswordError').textContent = 'Passwords do not match';
        return;
    }
    
    if (users.find(u => u.email === email)) {
        document.getElementById('emailError').textContent = 'Email already registered';
        return;
    }
    
    if (users.find(u => u.username === username)) {
        document.getElementById('usernameError').textContent = 'Username already taken';
        return;
    }
    
    const newUser = {
        email: email,
        username: username,
        password: password,
        transactions: []
    };
    
    users.push(newUser);
    
    alert('Registration successful! Please login.');
    showLogin();
    document.getElementById('registerForm').reset();
});

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    document.getElementById('loginError').textContent = '';
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        showDashboard();
    } else {
        document.getElementById('loginError').textContent = 'Invalid email or password';
    }
});

document.getElementById('transactionForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const type = document.getElementById('transType').value;
    const amount = parseFloat(document.getElementById('transAmount').value);
    const category = document.getElementById('transCategory').value;
    const description = document.getElementById('transDescription').value.trim();
    const date = document.getElementById('transDate').value;
    
    const transaction = {
        id: Date.now(),
        type: type,
        amount: amount,
        category: category,
        description: description,
        date: date
    };
    
    currentUser.transactions.push(transaction);
    
    document.getElementById('transactionForm').reset();
    setTodayDate();
    document.getElementById('transType').value = '';
    document.getElementById('transCategory').innerHTML = '<option value="">Select Category</option>';
    
    loadDashboard();
});

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    setTodayDate();
    document.getElementById('transType').addEventListener('change', updateCategories);
});
