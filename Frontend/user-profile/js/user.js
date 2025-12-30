import { apiRequest, getErrorMessage } from '../../shared/js/apiClient.js';
import { requireSession, logout } from '../../shared/js/session.js';

const els = {
  name: document.querySelector('[data-student-name]'),
  code: document.querySelector('[data-student-id]'),
  clazz: document.querySelector('[data-student-class]'),
  age: document.querySelector('[data-student-age]'),
  stats: {
    active: document.querySelector('[data-student-stats="active"]'),
    returned: document.querySelector('[data-student-stats="returned"]'),
    total: document.querySelector('[data-student-stats="total"]')
  },
  borrow: {
    tableBody: document.querySelector('[data-borrow-table-body]'),
    table: document.querySelector('[data-borrow-table]'),
    empty: document.querySelector('[data-borrow-empty]'),
    feedback: document.querySelector('[data-borrow-feedback]')
  },
  refreshBtn: document.querySelector('[data-refresh]'),
  logoutBtn: document.querySelector('[data-logout]')
};

const state = {
  session: null,
  userRecord: null,
  studentRecord: null,
  borrows: [],
  books: []
};

init();

function init() {
  try {
    state.session = requireSession({
      allowedRoles: ['user', 'student'],
      redirectTo: 'login.html'
    });
  } catch (err) {
    console.warn('Không có phiên đăng nhập', err);
    return;
  }

  if (els.logoutBtn) {
    els.logoutBtn.addEventListener('click', () => logout('login.html'));
  }
  if (els.refreshBtn) {
    els.refreshBtn.addEventListener('click', () => syncDashboard());
  }
  if (els.borrow.tableBody) {
    els.borrow.tableBody.addEventListener('click', handleBorrowAction);
  }

  syncDashboard();
}

async function syncDashboard() {
  showFeedback(els.borrow.feedback, 'Đang tải dữ liệu...', 'info');
  toggleRefresh(true);
  try {
    const [users, studentPayload, borrows, books] = await Promise.all([
      apiRequest('/api/users'),
      apiRequest('/api/students', { auth: false }),
      apiRequest('/borrows', { auth: false }),
      apiRequest('/books', { auth: false })
    ]);

    state.userRecord = Array.isArray(users)
      ? users.find((item) => normalizeId(item?._id) === normalizeId(state.session?.payload?.id))
      : users?.data?.find((item) => normalizeId(item?._id) === normalizeId(state.session?.payload?.id)) || null;

    // Handle both old and new API response formats
    let students = [];
    if (Array.isArray(studentPayload)) {
      students = studentPayload;
    } else if (studentPayload?.students) {
      students = studentPayload.students;
    } else if (studentPayload?.data) {
      students = Array.isArray(studentPayload.data) ? studentPayload.data : [];
    }
    
    const username = state.userRecord?.username;
    state.studentRecord = students.find((student) => student?.rollNumber === username) || null;
    state.borrows = Array.isArray(borrows) ? borrows : [];
    state.books = Array.isArray(books) ? books : [];

    renderStudentInfo();
    renderBorrowTable();
    showFeedback(els.borrow.feedback, 'Đã cập nhật dữ liệu mới nhất', 'success');
  } catch (err) {
    console.error(err);
    showFeedback(els.borrow.feedback, getErrorMessage(err, 'Không thể tải dữ liệu'), 'error');
  } finally {
    toggleRefresh(false);
  }
}

function renderStudentInfo() {
  const fallbackName = state.userRecord?.username || 'Bạn đọc';
  setText(els.name, state.studentRecord?.name || fallbackName);
  setText(els.code, state.userRecord?.username || '—');
  setText(els.clazz, state.studentRecord?.class || 'Chưa cập nhật');
  setText(els.age, state.studentRecord?.age ?? '—');

  const myBorrows = getUserBorrows();
  const now = new Date();
  const activeCount = myBorrows.filter((borrow) => !borrow.returnDate).length;
  const returnedThisMonth = myBorrows.filter((borrow) => {
    if (!borrow.returnDate) return false;
    const date = new Date(borrow.returnDate);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  setText(els.stats.active, activeCount);
  setText(els.stats.returned, returnedThisMonth);
  setText(els.stats.total, myBorrows.length);
}

function renderBorrowTable() {
  if (!els.borrow.tableBody) return;
  const records = getUserBorrows().sort((a, b) => new Date(b.borrowDate) - new Date(a.borrowDate));
  if (!records.length) {
    els.borrow.tableBody.innerHTML = '';
    toggleEmptyState(true);
    return;
  }

  toggleEmptyState(false);
  els.borrow.tableBody.innerHTML = records
    .map((borrow) => {
      // API populates bookId as full book object, use it directly
      const book = typeof borrow.bookId === 'object' ? borrow.bookId : getBook(borrow.bookId);
      const isReturned = Boolean(borrow.returnDate);
      const statusVariant = isReturned ? 'success' : 'warning';
      const statusLabel = isReturned ? 'Đã trả' : 'Đang mượn';
      const actionBtn = isReturned
        ? ''
        : `<button type="button" class="btn btn-outline" data-action="return" data-borrow-id="${borrow._id}">Trả sách</button>`;
      return `
        <tr>
          <td>${escapeHtml(book?.nhanDe || 'Không xác định')}</td>
          <td>${escapeHtml(book?.maTaiLieu || '—')}</td>
          <td>${formatDate(borrow.borrowDate)}</td>
          <td>${escapeHtml(borrow.dueDate ? formatDate(borrow.dueDate) : '—')}</td>
          <td><span class="status-pill" data-variant="${statusVariant}">${statusLabel}</span></td>
          <td>${actionBtn}</td>
        </tr>
      `;
    })
    .join('');
}

function handleBorrowAction(event) {
  const actionBtn = event.target.closest('[data-action="return"]');
  if (!actionBtn) return;
  const borrowId = actionBtn.dataset.borrowId;
  if (!borrowId) return;
  if (!confirm('Xác nhận trả sách này?')) return;
  returnBook(borrowId, actionBtn);
}

async function returnBook(borrowId, button) {
  button.disabled = true;
  showFeedback(els.borrow.feedback, 'Đang cập nhật phiếu mượn...', 'info');
  try {
    await apiRequest(`/borrows/${borrowId}/return`, { method: 'PUT' });
    await syncDashboard();
  } catch (err) {
    showFeedback(els.borrow.feedback, getErrorMessage(err, 'Không thể trả sách'), 'error');
  } finally {
    button.disabled = false;
  }
}

function getUserBorrows() {
  const myId = normalizeId(state.session?.payload?.id);
  if (!myId) return [];
  return state.borrows.filter((borrow) => {
    // userId can be object (populated) or string (just ID)
    const userId = typeof borrow?.userId === 'object' ? borrow?.userId?._id : borrow?.userId;
    return normalizeId(userId) === myId;
  });
}

function getBook(bookRef) {
  const id = normalizeId(bookRef);
  return state.books.find((book) => normalizeId(book?._id) === id);
}

function normalizeId(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null) {
    return value._id || value.id || '';
  }
  return '';
}

function toggleEmptyState(isEmpty) {
  if (!els.borrow.empty || !els.borrow.table) return;
  els.borrow.empty.hidden = !isEmpty;
  els.borrow.table.style.display = isEmpty ? 'none' : 'table';
}

function toggleRefresh(isBusy) {
  if (!els.refreshBtn) return;
  els.refreshBtn.disabled = isBusy;
  els.refreshBtn.textContent = isBusy ? 'Đang đồng bộ...' : 'Đồng bộ';
}

function showFeedback(element, message, variant = 'info') {
  if (!element) return;
  element.textContent = message || '';
  element.dataset.variant = variant;
  element.hidden = !message;
}

function setText(element, value) {
  if (!element) return;
  element.textContent = value ?? '—';
}

function formatDate(value) {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(value));
  } catch (err) {
    return '—';
  }
}

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
