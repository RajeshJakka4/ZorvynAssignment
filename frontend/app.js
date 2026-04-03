// Original Working Dashboard JS
let currentUserId = null;
let categoryChart = null;
let monthlyChart = null;
const API_BASE = 'http://localhost:3000/api';

function setUser(id, role) {
  currentUserId = id;
  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('loading').classList.remove('hidden');
  document.getElementById('status').textContent = `Logged in as ${role} (ID: ${id}). Loading...`;
  loadDashboard();
}

async function loadDashboard() {
  try {
    const summary = await fetchSummary();
    renderTotals(summary.totals);
    renderCategoryChart(summary.categoryBreakdown);
    renderMonthlyChart(summary.monthlyTrends);
    renderRecentActivity(summary.recentActivity);
    
    if (currentUserId <= 2) { 
      await loadRecords();
      document.getElementById('records-section').classList.remove('hidden');
    }
    
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('loading').classList.add('hidden');
    
  } catch (error) {
    showError(`Failed to load dashboard: ${error.message}. Ensure backend is running on port 3000.`);
  }
}

async function fetchSummary() {
  const response = await fetch(`${API_BASE}/dashboard/summary`, {
    headers: { 'x-user-id': currentUserId.toString() }
  });
  if (!response.ok) throw new Error(await response.text());
  const data = await response.json();
  return data.data;
}

async function loadRecords(page = 1) {
  const response = await fetch(`${API_BASE}/records?page=${page}&pageSize=10`, {
    headers: { 'x-user-id': currentUserId.toString() }
  });
  if (!response.ok) throw new Error(await response.text());
  const data = await response.json();
  renderRecords(data);
}

function renderTotals(totals) {
  document.getElementById('total-income').textContent = `$${totals.totalIncome.toLocaleString()}`;
  document.getElementById('total-expenses').textContent = `$${totals.totalExpenses.toLocaleString()}`;
  document.getElementById('net-balance').textContent = `$${totals.netBalance.toLocaleString()}`;
  
  const netEl = document.getElementById('net-balance');
  netEl.className = totals.netBalance >= 0 
    ? 'text-4xl font-bold text-green-600 mb-2' 
    : 'text-4xl font-bold text-red-600 mb-2';
}

function renderCategoryChart(data) {
  const ctx = document.getElementById('categoryChart').getContext('2d');
  
  const categoryTotals = {};
  data.forEach(item => {
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.total;
  });
  
  if (categoryChart) categoryChart.destroy();
  categoryChart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: Object.keys(categoryTotals),
      datasets: [{
        data: Object.values(categoryTotals),
        backgroundColor: ['#10b981', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

function renderMonthlyChart(data) {
  const ctx = document.getElementById('monthlyChart').getContext('2d');
  
  const labels = data.map(d => d.month);
  const incomeData = data.map(d => d.income);
  const expensesData = data.map(d => d.expenses);
  
  if (monthlyChart) monthlyChart.destroy();
  monthlyChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Income',
          data: incomeData,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Expenses', 
          data: expensesData,
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } },
      scales: { y: { beginAtZero: true } }
    }
  });
}

function renderRecentActivity(data) {
  const tbody = document.getElementById('recentTableBody');
  tbody.innerHTML = data.map(item => `
    <tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <td class="py-4 px-6 font-medium">${new Date(item.record_date).toLocaleDateString()}</td>
      <td class="py-4 px-6 font-bold text-lg $${item.amount.toLocaleString()}"></td>
      <td class="py-4 px-6">
        <span class="px-3 py-1 rounded-full text-xs font-semibold
          ${item.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
          ${item.type.toUpperCase()}
        </span>
      </td>
      <td class="py-4 px-6 text-gray-700">${item.category}</td>
      <td class="py-4 px-6 text-sm italic text-gray-500">${item.notes || '-'}</td>
      <td class="py-4 px-6 font-semibold">${item.created_by_name}</td>
    </tr>
  `).join('');
}

function renderRecords(data) {
  const tbody = document.getElementById('recordsTableBody');
  tbody.innerHTML = data.data.map(item => `
    <tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <td class="py-4 px-6 font-mono text-sm">${item.id}</td>
      <td class="py-4 px-6 font-bold text-lg $${item.amount.toLocaleString()}"></td>
      <td class="py-4 px-6">
        <span class="px-3 py-1 rounded-full text-xs font-semibold
          ${item.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
          ${item.type.toUpperCase()}
        </span>
      </td>
      <td class="py-4 px-6">${item.category}</td>
      <td class="py-4 px-6">${new Date(item.record_date).toLocaleDateString()}</td>
      <td class="py-4 px-6 text-sm text-gray-500 max-w-xs truncate">${item.notes || '-'}</td>
    </tr>
  `).join('');
  
  document.getElementById('total-pages').textContent = data.pagination.totalPages;
}

function showError(message) {
  const alert = document.getElementById('error-alert');
  document.getElementById('error-message').textContent = message;
  alert.classList.remove('hidden');
  document.getElementById('loading').classList.add('hidden');
}

