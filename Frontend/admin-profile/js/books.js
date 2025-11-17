import { apiRequest, getErrorMessage, isAdmin } from '../../shared/js/apiClient.js';
import { initCommonUI, setStatus, paginate, toggleBusy } from './common.js';

const bookForm = document.querySelector('[data-book-form]');
const bookFeedback = document.querySelector('[data-book-feedback]');
const tableBody = document.getElementById('book-table-body');
const tableFeedback = document.querySelector('[data-book-table-feedback]');
const paginationEl = document.getElementById('book-pagination');
const statEls = {
  total: document.querySelector('[data-books-stat="total"]'),
  available: document.querySelector('[data-books-stat="available"]'),
  borrowed: document.querySelector('[data-books-stat="borrowed"]'),
  categories: document.querySelector('[data-books-stat="categories"]')
};
const inventoryEls = {
  total: document.querySelector('[data-books-inventory="total"]'),
  available: document.querySelector('[data-books-inventory="available"]'),
  borrowed: document.querySelector('[data-books-inventory="borrowed"]'),
  availabilityRate: document.querySelector('[data-books-inventory="availabilityRate"]')
};
const categorySummaryEl = document.querySelector('[data-category-summary]');
const filterControls = {
  search: document.querySelector('[data-book-filter="search"]'),
  category: document.querySelector('[data-book-filter="category"]'),
  status: document.querySelector('[data-book-filter="status"]'),
  yearFrom: document.querySelector('[data-book-filter="yearFrom"]'),
  yearTo: document.querySelector('[data-book-filter="yearTo"]')
};
const applyFilterBtn = document.querySelector('[data-apply-filter]');

const state = {
  books: [],
  filtered: [],
  page: 1,
  pageSize: 8
};

initCommonUI();
loadBooks();

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function loadBooks() {
  setStatus(tableFeedback, 'Đang tải danh sách sách...', 'info');
  try {
    const data = await apiRequest('/books', { auth: false });
    state.books = Array.isArray(data) ? data : [];
    updateSummary();
    setStatus(tableFeedback, '', 'info');
    syncCategoryOptions();
    applyFilters();
  } catch (err) {
    setStatus(tableFeedback, getErrorMessage(err, 'Không thể tải danh mục sách'), 'error');
  }
}

function syncCategoryOptions() {
  if (!filterControls.category) return;
  const current = filterControls.category.value;
  filterControls.category.innerHTML = '';
  const baseOption = document.createElement('option');
  baseOption.value = '';
  baseOption.textContent = 'Thể loại (tất cả)';
  filterControls.category.appendChild(baseOption);
  const categories = getUniqueCategories();
  categories.forEach((cat) => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    filterControls.category.appendChild(option);
  });
  filterControls.category.value = categories.includes(current) ? current : '';
}

function getUniqueCategories() {
  return Array.from(new Set(state.books.map((b) => b.category).filter(Boolean))).sort((a, b) => a.localeCompare(b));
}

function updateSummary() {
  const total = state.books.length;
  const available = state.books.filter((book) => book.available !== false).length;
  const borrowed = total - available;
  setText(statEls.total, total);
  setText(statEls.available, available);
  setText(statEls.borrowed, borrowed);
  const categories = getUniqueCategories();
  setText(statEls.categories, categories.length);

  setText(inventoryEls.total, total);
  setText(inventoryEls.available, available);
  setText(inventoryEls.borrowed, borrowed);
  const rate = total ? `${Math.round((available / total) * 100)}%` : '—';
  setText(inventoryEls.availabilityRate, rate);
  renderCategorySummary(categories);
}

function renderCategorySummary(categories) {
  if (!categorySummaryEl) return;
  if (!categories.length) {
    categorySummaryEl.innerHTML = '<li><div><p>Chưa có thể loại nào</p><small>Thêm sách để khởi tạo danh mục</small></div></li>';
    return;
  }
  const ranked = categories
    .map((name) => ({ name, count: state.books.filter((book) => book.category === name).length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  categorySummaryEl.innerHTML = ranked
    .map(
      (item) => `
        <li>
          <div>
            <p>${escapeHtml(item.name)}</p>
            <small>${item.count} tựa sách</small>
          </div>
        </li>
      `
    )
    .join('');
}

function setText(el, value) {
  if (!el) return;
  el.textContent = value === undefined || value === null ? '—' : value;
}

function applyFilters() {
  const query = (filterControls.search?.value || '').trim().toLowerCase();
  const category = filterControls.category?.value || '';
  const status = filterControls.status?.value || '';
  const yearFrom = Number(filterControls.yearFrom?.value) || null;
  const yearTo = Number(filterControls.yearTo?.value) || null;

  state.filtered = state.books.filter((book) => {
    if (query) {
      const haystack = `${book.title || ''} ${book.author || ''} ${book.bookID || ''}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (category && book.category !== category) return false;
    if (status === 'available' && !book.available) return false;
    if (status === 'borrowed' && book.available) return false;
    if (yearFrom && (!book.year || book.year < yearFrom)) return false;
    if (yearTo && (!book.year || book.year > yearTo)) return false;
    return true;
  });

  state.page = 1;
  renderTable();
}

function renderTable() {
  if (!tableBody) return;
  if (!state.filtered.length) {
    tableBody.innerHTML = '<tr><td colspan="8">Không có sách phù hợp</td></tr>';
    renderPagination({ currentPage: 1, totalPages: 1 });
    return;
  }

  const { pageItems, totalPages, currentPage } = paginate(state.filtered, state.page, state.pageSize);
  tableBody.innerHTML = pageItems
    .map((book) => {
      const statusPill = book.available
        ? '<span class="pill pill-success">Có sẵn</span>'
        : '<span class="pill pill-warning">Đang mượn</span>';
      return `
        <tr>
          <td><input type="checkbox" data-row-select="${book._id}" /></td>
          <td>${escapeHtml(book.title)}</td>
          <td>${escapeHtml(book.bookID)}</td>
          <td>${escapeHtml(book.author)}</td>
          <td>${escapeHtml(book.category || '-')}</td>
          <td>${book.year || '-'}</td>
          <td>${statusPill}</td>
          <td class="table-actions">
            <button class="text-btn text-danger" type="button" data-action="delete-book" data-book-id="${book._id}">❌</button>
          </td>
        </tr>
      `;
    })
    .join('');
  renderPagination({ currentPage, totalPages });
}

function renderPagination(meta) {
  if (!paginationEl) return;
  const { currentPage, totalPages } = meta;
  const totalItems = state.filtered.length;
  paginationEl.innerHTML = '';
  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.textContent = '← Trang trước';
  prevBtn.dataset.pageDirection = 'prev';
  prevBtn.disabled = currentPage <= 1;

  const info = document.createElement('span');
  info.textContent = `Trang ${currentPage}/${totalPages} · ${totalItems} sách`;

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.textContent = 'Trang sau →';
  nextBtn.dataset.pageDirection = 'next';
  nextBtn.disabled = currentPage >= totalPages;

  paginationEl.append(prevBtn, info, nextBtn);
}

if (paginationEl) {
  paginationEl.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-page-direction]');
    if (!btn) return;
    const direction = btn.dataset.pageDirection;
    state.page += direction === 'next' ? 1 : -1;
    state.page = Math.max(1, Math.min(state.page, Math.ceil(state.filtered.length / state.pageSize) || 1));
    renderTable();
  });
}

if (applyFilterBtn) {
  applyFilterBtn.addEventListener('click', () => applyFilters());
}

Object.values(filterControls).forEach((control) => {
  if (!control) return;
  control.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      applyFilters();
    }
  });
});

if (bookForm) {
  bookForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!isAdmin()) {
      setStatus(bookFeedback, 'Vui lòng đăng nhập bằng tài khoản admin để thêm sách', 'error');
      return;
    }
    const formData = new FormData(bookForm);
    const payload = {
      title: formData.get('title')?.toString().trim(),
      bookID: formData.get('bookID')?.toString().trim(),
      author: formData.get('author')?.toString().trim(),
      category: formData.get('category')?.toString().trim() || undefined,
      description: formData.get('description')?.toString().trim() || undefined,
      year: formData.get('year') ? Number(formData.get('year')) : undefined,
      available: true
    };

    if (!payload.title || !payload.bookID || !payload.author) {
      setStatus(bookFeedback, 'Vui lòng nhập đủ tên sách, mã sách và tác giả', 'error');
      return;
    }

    const submitBtn = bookForm.querySelector('button[type="submit"]');
    toggleBusy(submitBtn, true);
    setStatus(bookFeedback, '', 'info');

    try {
      await apiRequest('/books', {
        method: 'POST',
        body: payload
      });
      setStatus(bookFeedback, 'Đã thêm sách mới', 'success');
      bookForm.reset();
      await loadBooks();
    } catch (err) {
      setStatus(bookFeedback, getErrorMessage(err, 'Không thể lưu sách'), 'error');
    } finally {
      toggleBusy(submitBtn, false);
    }
  });
}

if (tableBody) {
  tableBody.addEventListener('click', async (event) => {
    const deleteBtn = event.target.closest('[data-action="delete-book"]');
    if (!deleteBtn) return;
    if (!isAdmin()) {
      setStatus(tableFeedback, 'Chỉ admin mới được xóa sách', 'error');
      return;
    }
    const bookId = deleteBtn.dataset.bookId;
    if (!bookId) return;
    if (!confirm('Bạn chắc chắn muốn xóa sách này?')) return;
    try {
      await apiRequest(`/books/${bookId}`, { method: 'DELETE' });
      setStatus(tableFeedback, 'Đã xóa sách', 'success');
      state.books = state.books.filter((book) => book._id !== bookId);
      updateSummary();
      applyFilters();
    } catch (err) {
      setStatus(tableFeedback, getErrorMessage(err, 'Không thể xóa sách'), 'error');
    }
  });
}

Object.values(filterControls).forEach((control) => {
  if (!control) return;
  control.addEventListener('change', () => applyFilters());
});

if (filterControls.search) {
  filterControls.search.addEventListener('input', () => applyFilters());
}
