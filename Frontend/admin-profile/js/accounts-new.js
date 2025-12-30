import { apiRequest } from '../../shared/js/apiClient.js';
import { initCommonUI, setStatus, paginate, toggleBusy, escapeHtml, formatDateTime } from './common.js';

// Elements
const tableBody = document.getElementById('account-table-body');
const tableFeedback = document.querySelector('[data-account-table-feedback]');
const paginationEl = document.getElementById('account-pagination');
const accountForm = document.querySelector('[data-account-form]');
const accountFeedback = document.querySelector('[data-account-feedback]');
const filterSearch = document.querySelector('[data-account-search]');
const filterRole = document.querySelector('[data-account-filter="role"]');
const filterStatus = document.querySelector('[data-account-filter="status"]');
const exportBtn = document.querySelector('[data-account-export]');
const dangerSelect = document.querySelector('[data-account-select]');
const dangerFeedback = document.querySelector('[data-account-danger-feedback]');
const disableBtn = document.querySelector('[data-disable-account]');
const deleteBtn = document.querySelector('[data-delete-account]');

// Stats
const statEls = {
  admins: document.querySelector('[data-account-stat="admins"]'),
  users: document.querySelector('[data-account-stat="users"]'),
  total: document.querySelector('[data-account-stat="total"]'),
  latest: document.querySelector('[data-account-stat="latest"]')
};

// State
const state = {
  users: [],
  filtered: [],
  page: 1,
  pageSize: 8,
  filters: {
    search: '',
    role: '',
    status: ''
  }
};

// Init
initCommonUI();
loadUsers();
setupFilterListeners();

// Setup filter listeners
function setupFilterListeners() {
  if (filterSearch) {
    filterSearch.addEventListener('input', (e) => {
      state.filters.search = e.target.value;
      state.page = 1;
      applyFilters();
    });
  }

  if (filterRole) {
    filterRole.addEventListener('change', (e) => {
      state.filters.role = e.target.value;
      state.page = 1;
      applyFilters();
    });
  }

  if (filterStatus) {
    filterStatus.addEventListener('change', (e) => {
      state.filters.status = e.target.value;
      state.page = 1;
      applyFilters();
    });
  }
}

// Load users
async function loadUsers() {
  try {
    setStatus(tableFeedback, 'Đang tải danh sách tài khoản...', 'info');
    const response = await apiRequest('/api/users', { auth: true });
    state.users = Array.isArray(response?.data) ? response.data : (Array.isArray(response) ? response : []);
    
    // Debug logging
    console.log('📋 Users loaded:', state.users.length, state.users);
    
    applyFilters();
    populateDangerSelect();
    updateStats();
    setStatus(tableFeedback, '');
  } catch (error) {
    const message = `Lỗi tải tài khoản: ${error.message}`;
    setStatus(tableFeedback, message, 'error');
    console.error('Load users error:', error);
  }
}

// Apply filters
function applyFilters() {
  const { search, role, status } = state.filters;
  
  state.filtered = state.users.filter(user => {
    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      const matchUsername = user.username?.toLowerCase().includes(searchLower);
      const matchEmail = user.email?.toLowerCase().includes(searchLower);
      if (!matchUsername && !matchEmail) return false;
    }

    // Role filter
    if (role && user.role !== role) return false;

    // Status filter - check user.disabled field
    if (status === 'active' && user.disabled) return false;
    if (status === 'inactive' && !user.disabled) return false;

    return true;
  });

  state.page = 1;
  updateStats();
  renderTable();
}

// Update stats
function updateStats() {
  const filtered = state.filtered;
  const total = filtered.length;
  const admins = filtered.filter(u => u.role === 'admin').length;
  const users = total - admins;
  const latest = filtered.sort((a, b) => {
    const dateA = new Date(a.createdAt || 0);
    const dateB = new Date(b.createdAt || 0);
    return dateB - dateA;
  })[0];

  setText(statEls.total, total);
  setText(statEls.admins, admins);
  setText(statEls.users, users);
  setText(statEls.latest, latest ? formatDateTime(latest.createdAt) : '—');
}

// Populate danger select
function populateDangerSelect() {
  if (!dangerSelect) return;
  const current = dangerSelect.value;
  dangerSelect.innerHTML = '<option value="">Chọn tài khoản</option>';
  state.users.forEach(user => {
    const option = document.createElement('option');
    option.value = user._id;
    option.textContent = `${user.username} (${user.role})`;
    dangerSelect.appendChild(option);
  });
  if (current && state.users.some(u => u._id === current)) {
    dangerSelect.value = current;
  }
}

// Render table
function renderTable() {
  if (!tableBody) return;

  const { pageItems, totalPages, currentPage } = paginate(
    state.filtered,
    state.page,
    state.pageSize
  );

  if (!pageItems.length) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 2rem;">
          <p style="color: #6b7280; margin: 0;">Không có tài khoản nào</p>
        </td>
      </tr>
    `;
    renderPagination({ currentPage: 1, totalPages: 1 });
    return;
  }

  tableBody.innerHTML = pageItems
    .map(user => {
      const roleBadge = `<span class="role-badge ${user.role}">${user.role.toUpperCase()}</span>`;
      const statusBadge = user.disabled ? 
        '<span class="account-status-badge disabled">VÔ HIỆU</span>' :
        '<span class="account-status-badge active">HOẠT ĐỘNG</span>';

      return `
        <tr>
          <td><strong>${escapeHtml(user.username)}</strong></td>
          <td>${escapeHtml(user.email || '—')}</td>
          <td>${roleBadge}</td>
          <td>Đầy đủ</td>
          <td>${statusBadge}</td>
          <td>
            <button class="btn btn-sm btn-outline" onclick="editUser('${user._id}')">Sửa</button>
          </td>
        </tr>
      `;
    })
    .join('');

  renderPagination({ currentPage, totalPages });
}

// Render pagination
function renderPagination(meta) {
  if (!paginationEl) return;

  const { currentPage, totalPages } = meta;
  paginationEl.innerHTML = '';

  if (totalPages <= 1) return;

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'pagination-btn';
  prevBtn.textContent = '← Trang trước';
  prevBtn.disabled = currentPage <= 1;
  prevBtn.onclick = () => {
    if (currentPage > 1) {
      state.page = currentPage - 1;
      renderTable();
    }
  };

  const info = document.createElement('span');
  info.textContent = `Trang ${currentPage}/${totalPages} · ${state.filtered.length} tài khoản`;
  info.style.padding = '0 1rem';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'pagination-btn';
  nextBtn.textContent = 'Trang sau →';
  nextBtn.disabled = currentPage >= totalPages;
  nextBtn.onclick = () => {
    if (currentPage < totalPages) {
      state.page = currentPage + 1;
      renderTable();
    }
  };

  paginationEl.append(prevBtn, info, nextBtn);
}

// Account form submit
if (accountForm) {
  accountForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(accountForm);
    const data = {
      username: formData.get('username'),
      password: formData.get('password'),
      role: formData.get('role')
    };

    try {
      toggleBusy(e.target.querySelector('button[type="submit"]'), true);
      const response = await apiRequest('/api/users/register', {
        method: 'POST',
        body: data,
        auth: true
      });

      if (response?._id || response?.id) {
        setStatus(accountFeedback, 'Tạo tài khoản thành công!', 'success');
        accountForm.reset();
        setTimeout(loadUsers, 500);
      } else {
        setStatus(accountFeedback, 'Lỗi: ' + (response?.message || 'Không xác định'), 'error');
      }
    } catch (error) {
      setStatus(accountFeedback, `Lỗi: ${error.message}`, 'error');
    } finally {
      toggleBusy(e.target.querySelector('button[type="submit"]'), false);
    }
  });
}

// Export
if (exportBtn) {
  exportBtn.addEventListener('click', () => {
    const data = state.filtered.map(u => ({
      Username: u.username,
      Email: u.email,
      Role: u.role,
      Status: u.disabled ? 'Vô hiệu' : 'Hoạt động'
    }));

    const csv = [
      Object.keys(data[0] || {}).join(','),
      ...data.map(row => Object.values(row).map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `accounts-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });
}

// Disable account
if (disableBtn) {
  disableBtn.addEventListener('click', async () => {
    const userId = dangerSelect?.value;
    if (!userId) {
      setStatus(dangerFeedback, 'Vui lòng chọn tài khoản', 'error');
      return;
    }

    if (!confirm('Vô hiệu tài khoản này?')) return;

    try {
      await apiRequest(`/api/users/${userId}`, {
        method: 'PATCH',
        body: { disabled: true },
        auth: true
      });
      setStatus(dangerFeedback, 'Vô hiệu tài khoản thành công!', 'success');
      loadUsers();
    } catch (error) {
      setStatus(dangerFeedback, `Lỗi: ${error.message}`, 'error');
    }
  });
}

// Delete account
if (deleteBtn) {
  deleteBtn.addEventListener('click', async () => {
    const userId = dangerSelect?.value;
    if (!userId) {
      setStatus(dangerFeedback, 'Vui lòng chọn tài khoản', 'error');
      return;
    }

    if (!confirm('Xóa tài khoản này vĩnh viễn?')) return;

    try {
      await apiRequest(`/api/users/${userId}`, {
        method: 'DELETE',
        auth: true
      });
      setStatus(dangerFeedback, 'Xóa tài khoản thành công!', 'success');
      loadUsers();
    } catch (error) {
      setStatus(dangerFeedback, `Lỗi: ${error.message}`, 'error');
    }
  });
}

// Helpers
function setText(el, value) {
  if (!el) return;
  el.textContent = value !== null && value !== undefined ? value : '—';
}

window.editUser = (userId) => {
  alert('Chức năng sửa đang phát triển');
};
