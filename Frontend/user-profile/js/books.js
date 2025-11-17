import { apiRequest, getErrorMessage } from '../../shared/js/apiClient.js';
import { requireSession, logout } from '../../shared/js/session.js';

const els = {
  stats: {
    total: document.querySelector('[data-books-stat="total"]'),
    available: document.querySelector('[data-books-stat="available"]'),
    borrowed: document.querySelector('[data-books-stat="borrowed"]')
  },
  filters: {
    search: document.querySelector('[data-filter="search"]'),
    category: document.querySelector('[data-filter="category"]'),
    status: document.querySelector('[data-filter="status"]')
  },
  list: document.querySelector('[data-book-list]'),
  resultCount: document.querySelector('[data-result-count]'),
  feedback: document.querySelector('[data-books-feedback]'),
  refreshBtn: document.querySelector('[data-refresh]'),
  logoutBtn: document.querySelector('[data-logout]')
};

const state = {
  session: null,
  books: [],
  borrows: [],
  filtered: [],
  filters: {
    search: '',
    category: '',
    status: 'all'
  }
};

init();

function init() {
  try {
    state.session = requireSession({
      allowedRoles: ['user', 'student'],
      redirectTo: 'login.html'
    });
  } catch (err) {
    console.warn('Phiên đăng nhập không hợp lệ', err);
    return;
  }

  if (els.logoutBtn) {
    els.logoutBtn.addEventListener('click', () => logout('login.html'));
  }
  if (els.refreshBtn) {
    els.refreshBtn.addEventListener('click', () => syncBooks());
  }
  Object.entries(els.filters).forEach(([key, input]) => {
    if (!input) return;
    input.addEventListener('input', () => {
      state.filters[key] = input.value.trim();
      applyFilters();
    });
    input.addEventListener('change', () => {
      state.filters[key] = input.value.trim();
      applyFilters();
    });
  });

  if (els.list) {
    els.list.addEventListener('click', handleListAction);
  }

  syncBooks();
}

async function syncBooks() {
  showFeedback('Đang tải dữ liệu kho sách...', 'info');
  toggleRefresh(true);
  try {
    const [books, borrows] = await Promise.all([
      apiRequest('/books', { auth: false }),
      apiRequest('/borrows', { auth: false })
    ]);
    state.books = Array.isArray(books) ? books : [];
    state.borrows = Array.isArray(borrows) ? borrows : [];
    updateStats();
    syncCategoryOptions();
    applyFilters();
    showFeedback('Đã cập nhật kho sách', 'success');
  } catch (err) {
    console.error(err);
    showFeedback(getErrorMessage(err, 'Không thể tải dữ liệu kho sách'), 'error');
  } finally {
    toggleRefresh(false);
  }
}

function updateStats() {
  const total = state.books.length;
  const available = state.books.filter((book) => book.available !== false).length;
  const borrowed = total - available;
  setText(els.stats.total, total);
  setText(els.stats.available, available);
  setText(els.stats.borrowed, borrowed);
}

function syncCategoryOptions() {
  if (!els.filters.category) return;
  const current = els.filters.category.value;
  const categories = Array.from(new Set(state.books.map((book) => book.category).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b)
  );
  els.filters.category.innerHTML = '<option value="">Thể loại (tất cả)</option>';
  categories.forEach((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    els.filters.category.appendChild(option);
  });
  if (categories.includes(current)) {
    els.filters.category.value = current;
  }
}

function applyFilters() {
  const query = (state.filters.search || '').toLowerCase();
  const category = state.filters.category || '';
  const status = state.filters.status || 'all';
  state.filtered = state.books.filter((book) => {
    const haystack = `${book.title || ''} ${book.author || ''} ${book.bookID || ''}`.toLowerCase();
    if (query && !haystack.includes(query)) return false;
    if (category && book.category !== category) return false;
    const borrowMeta = getBorrowMeta(book);
    if (status === 'available' && !borrowMeta.isAvailable) return false;
    if (status === 'borrowed' && borrowMeta.isAvailable) return false;
    if (status === 'my' && !borrowMeta.isMine) return false;
    return true;
  });
  renderBooks();
}

function renderBooks() {
  if (!els.list) return;
  if (!state.filtered.length) {
    els.list.innerHTML = '<div class="empty-state">Không có sách phù hợp bộ lọc.</div>';
  } else {
    els.list.innerHTML = state.filtered
      .map((book) => {
        const borrowMeta = getBorrowMeta(book);
        const statusMarkup = renderStatusPill(borrowMeta);
        const controls = renderControls(book, borrowMeta);
        return `
          <article class="book-card">
            <div class="chip">${escapeHtml(book.category || 'Chưa phân loại')}</div>
            <h3>${escapeHtml(book.title)}</h3>
            <p class="meta-line">Mã: <strong>${escapeHtml(book.bookID)}</strong></p>
            <p class="meta-line">Tác giả: ${escapeHtml(book.author || '—')}</p>
            <p class="meta-line">Năm: ${book.year || '—'}</p>
            <p class="meta-line">${escapeHtml(book.description || 'Chưa có mô tả')}</p>
            ${statusMarkup}
            <div class="card-actions">${controls}</div>
          </article>
        `;
      })
      .join('');
  }
  if (els.resultCount) {
    els.resultCount.textContent = `${state.filtered.length} sách phù hợp bộ lọc.`;
  }
}

function renderStatusPill(meta) {
  if (meta.isMine) {
    return '<span class="status-pill" data-variant="info">Bạn đang mượn</span>';
  }
  if (meta.isAvailable) {
    return '<span class="status-pill" data-variant="success">Có sẵn</span>';
  }
  return '<span class="status-pill" data-variant="warning">Đang được mượn</span>';
}

function renderControls(book, meta) {
  if (meta.isMine) {
    return `<button class="btn btn-primary" type="button" data-action="return" data-borrow-id="${meta.borrowId}">Trả sách</button>`;
  }
  if (meta.isAvailable) {
    return `<button class="btn btn-primary" type="button" data-action="borrow" data-book-id="${book._id}">Mượn sách</button>`;
  }
  return '<button class="btn btn-outline" type="button" disabled>Đang mượn</button>';
}

function handleListAction(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'borrow') {
    borrowBook(button.dataset.bookId, button);
  } else if (action === 'return') {
    returnBook(button.dataset.borrowId, button);
  }
}

async function borrowBook(bookId, button) {
  if (!bookId) return;
  if (getActiveBorrowCount() >= 5) {
    showFeedback('Bạn chỉ có thể mượn tối đa 5 sách cùng lúc.', 'error');
    return;
  }
  button.disabled = true;
  showFeedback('Đang tạo phiếu mượn...', 'info');
  try {
    await apiRequest('/borrows', {
      method: 'POST',
      body: {
        bookId,
        userId: state.session?.payload?.id
      }
    });
    await syncBooks();
  } catch (err) {
    showFeedback(getErrorMessage(err, 'Không thể mượn sách'), 'error');
  } finally {
    button.disabled = false;
  }
}

async function returnBook(borrowId, button) {
  if (!borrowId) return;
  if (!confirm('Xác nhận trả sách này?')) return;
  button.disabled = true;
  showFeedback('Đang cập nhật phiếu mượn...', 'info');
  try {
    await apiRequest(`/borrows/${borrowId}/return`, { method: 'PUT' });
    await syncBooks();
  } catch (err) {
    showFeedback(getErrorMessage(err, 'Không thể trả sách'), 'error');
  } finally {
    button.disabled = false;
  }
}

function getBorrowMeta(book) {
  const id = normalizeId(book?._id);
  const activeBorrow = state.borrows.find((borrow) => normalizeId(borrow?.bookId) === id && !borrow.returnDate);
  const myId = normalizeId(state.session?.payload?.id);
  return {
    isAvailable: !activeBorrow && (book.available !== false),
    isMine: Boolean(activeBorrow && normalizeId(activeBorrow.userId) === myId),
    borrowId: activeBorrow?._id || null
  };
}

function getActiveBorrowCount() {
  const myId = normalizeId(state.session?.payload?.id);
  if (!myId) return 0;
  return state.borrows.filter((borrow) => !borrow.returnDate && normalizeId(borrow.userId) === myId).length;
}

function toggleRefresh(isBusy) {
  if (!els.refreshBtn) return;
  els.refreshBtn.disabled = isBusy;
  els.refreshBtn.textContent = isBusy ? 'Đang đồng bộ...' : 'Đồng bộ';
}

function showFeedback(message, variant = 'info') {
  if (!els.feedback) return;
  els.feedback.textContent = message || '';
  els.feedback.dataset.variant = variant;
  els.feedback.hidden = !message;
}

function setText(element, value) {
  if (!element) return;
  element.textContent = value ?? '—';
}

function normalizeId(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    return value._id || value.id || '';
  }
  return '';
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
