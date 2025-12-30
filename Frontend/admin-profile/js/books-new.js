import { apiRequest } from '../../shared/js/apiClient.js';
import { initCommonUI, setStatus, paginate, toggleBusy, escapeHtml, formatDate } from './common.js';

// Elements
const tableBody = document.getElementById('book-list-body');
const tableFeedback = document.querySelector('[data-book-table-feedback]');
const paginationEl = document.getElementById('book-pagination');
const bookForm = document.getElementById('form-add-book');
const bookFeedback = document.querySelector('[data-book-feedback]');

// Filter elements (top of page)
const searchInput = document.querySelector('[data-book-search]');
const categoryFilter = document.querySelector('[data-book-filter="chuDe"]');
const locationFilter = document.querySelector('[data-book-filter="location"]');

// Datalist elements for add form
const addCategoryList = document.getElementById('add-category-list');
const addLocationList = document.getElementById('add-location-list');

// Datalist elements for edit form
const editCategoryList = document.getElementById('edit-category-list');
const editLocationList = document.getElementById('edit-location-list');

// Stats elements
const statEls = {
  total: document.querySelector('[data-books-stat="total"]'),
  available: document.querySelector('[data-books-stat="available"]'),
  borrowed: document.querySelector('[data-books-stat="borrowed"]'),
  categories: document.querySelector('[data-books-stat="categories"]')
};

// State
const state = {
  books: [],
  filtered: [],
  page: 1,
  pageSize: 8,
  filters: {
    search: '',
    chuDe: '',
    location: ''
  }
};

// Init
initCommonUI();
loadBooks();
setupFilters();

// Setup filter listeners
function setupFilters() {
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.filters.search = e.target.value;
      state.page = 1;
      applyFilters();
    });
  }

  if (categoryFilter) {
    categoryFilter.addEventListener('change', (e) => {
      state.filters.chuDe = e.target.value;
      state.page = 1;
      applyFilters();
    });
  }

  if (locationFilter) {
    locationFilter.addEventListener('change', (e) => {
      state.filters.location = e.target.value;
      state.page = 1;
      applyFilters();
    });
  }
}

// Load books from API
async function loadBooks() {
  try {
    setStatus(tableFeedback, 'Đang tải danh sách sách...', 'info');
    const response = await apiRequest('/books', { auth: false });
    state.books = Array.isArray(response?.data) ? response.data : (Array.isArray(response) ? response : []);
    
    // Populate category datalist (both add and edit)
    try {
      const categoriesResponse = await apiRequest('/books/filter/categories', { auth: false });
      const categories = Array.isArray(categoriesResponse?.data) ? categoriesResponse.data : (Array.isArray(categoriesResponse) ? categoriesResponse : []);
      
      // Populate filter category dropdown
      if (categoryFilter) {
        while (categoryFilter.options.length > 1) {
          categoryFilter.remove(1);
        }
        categories.forEach(cat => {
          if (cat) {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            categoryFilter.appendChild(option);
          }
        });
      }
      
      // Populate add form datalist
      if (addCategoryList) {
        addCategoryList.innerHTML = '';
        categories.forEach(cat => {
          if (cat) {
            const option = document.createElement('option');
            option.value = cat;
            addCategoryList.appendChild(option);
          }
        });
      }
      
      // Populate edit form datalist
      if (editCategoryList) {
        editCategoryList.innerHTML = '';
        categories.forEach(cat => {
          if (cat) {
            const option = document.createElement('option');
            option.value = cat;
            editCategoryList.appendChild(option);
          }
        });
      }
    } catch (err) {
      console.warn('Lỗi tải categories:', err);
    }

    // Populate location datalist (both add and edit)
    try {
      const locationsResponse = await apiRequest('/books/filter/locations', { auth: false });
      const locations = Array.isArray(locationsResponse?.data) ? locationsResponse.data : (Array.isArray(locationsResponse) ? locationsResponse : []);
      
      // Populate filter location dropdown
      if (locationFilter) {
        while (locationFilter.options.length > 1) {
          locationFilter.remove(1);
        }
        locations.forEach(loc => {
          if (loc) {
            const option = document.createElement('option');
            option.value = loc;
            option.textContent = loc;
            locationFilter.appendChild(option);
          }
        });
      }
      
      // Populate add form datalist
      if (addLocationList) {
        addLocationList.innerHTML = '';
        locations.forEach(loc => {
          if (loc) {
            const option = document.createElement('option');
            option.value = loc;
            addLocationList.appendChild(option);
          }
        });
      }
      
      // Populate edit form datalist
      if (editLocationList) {
        editLocationList.innerHTML = '';
        locations.forEach(loc => {
          if (loc) {
            const option = document.createElement('option');
            option.value = loc;
            editLocationList.appendChild(option);
          }
        });
      }
    } catch (err) {
      console.warn('Lỗi tải locations:', err);
    }

    applyFilters();
    setStatus(tableFeedback, '');
  } catch (error) {
    const message = `Lỗi tải sách: ${error.message}`;
    setStatus(tableFeedback, message, 'error');
    console.error('Load books error:', error);
  }
}

// Apply filters
function applyFilters() {
  const { search, chuDe, location } = state.filters;
  
  state.filtered = state.books.filter(book => {
    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      const matchTitle = book.nhanDe?.toLowerCase().includes(searchLower);
      const matchCode = book.maTaiLieu?.toLowerCase().includes(searchLower);
      const matchAuthor = book.tacGia?.toLowerCase().includes(searchLower);
      if (!matchTitle && !matchCode && !matchAuthor) return false;
    }

    // Category filter
    if (chuDe && book.chuDe !== chuDe) return false;

    // Location filter
    if (location && book.location !== location) return false;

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
  const borrowed = filtered.filter(b => !b.available).length;
  const available = total - borrowed;
  const categories = new Set(filtered.map(b => b.chuDe).filter(Boolean)).size;

  setText(statEls.total, total);
  setText(statEls.available, available);
  setText(statEls.borrowed, borrowed);
  setText(statEls.categories, categories);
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
        <td colspan="8" style="text-align: center; padding: 2rem;">
          <p style="color: #6b7280; margin: 0;">Không có sách nào</p>
        </td>
      </tr>
    `;
    renderPagination({ currentPage: 1, totalPages: 1 });
    return;
  }

  tableBody.innerHTML = pageItems
    .map(book => `
      <tr>
        <td><strong>${escapeHtml(book.maTaiLieu || '')}</strong></td>
        <td>${escapeHtml(book.nhanDe || '')}</td>
        <td>${escapeHtml(book.tacGia || '')}</td>
        <td>${escapeHtml(book.chuDe || '')}</td>
        <td>${book.hinhAnh ? `<img src="${escapeHtml(book.hinhAnh)}" alt="Ảnh sách" style="max-width: 50px; height: 70px; border-radius: 2px; object-fit: cover;">` : '—'}</td>
        <td>${escapeHtml(book.location || '')}</td>
        <td>
          <span class="badge ${book.available ? 'badge-success' : 'badge-warning'}">
            ${book.quantity || 0} cuốn
          </span>
        </td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="editBook('${book._id}')">Sửa</button>
          <button class="btn btn-sm btn-danger" onclick="deleteBook('${book._id}')">Xóa</button>
        </td>
      </tr>
    `)
    .join('');

  renderPagination({ currentPage, totalPages });
}

// Render pagination
function renderPagination(meta) {
  if (!paginationEl) return;

  const { currentPage, totalPages } = meta;
  paginationEl.innerHTML = '';

  if (totalPages <= 1) return;

  // Previous button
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

  // Info text
  const info = document.createElement('span');
  info.textContent = `Trang ${currentPage}/${totalPages} · ${state.filtered.length} sách`;
  info.style.padding = '0 1rem';

  // Next button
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

// Form submit
if (bookForm) {
  bookForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(bookForm);
    const data = {
      maTaiLieu: formData.get('maTaiLieu'),
      nhanDe: formData.get('nhanDe'),
      tacGia: formData.get('tacGia'),
      chuDe: formData.get('chuDe'),
      noiXuatBan: formData.get('noiXuatBan'),
      namXuatBan: formData.get('namXuatBan'),
      dinhDang: formData.get('dinhDang') || 'Sách',
      ngonNgu: formData.get('ngonNgu') || 'Tiếng Việt',
      moTa: formData.get('moTa'),
      hinhAnh: formData.get('hinhAnh'),
      quantity: parseInt(formData.get('quantity')) || 1,
      location: formData.get('location')
    };

    try {
      toggleBusy(e.target.querySelector('button[type="submit"]'), true);
      const response = await apiRequest('/books', {
        method: 'POST',
        body: data,
        auth: true
      });

      if (response?._id || response?.id) {
        setStatus(bookFeedback, 'Thêm sách thành công!', 'success');
        bookForm.reset();
        setTimeout(() => {
          const modal = document.getElementById('add-book');
          if (modal) {
            modal.hidden = true;
          }
          loadBooks();
        }, 500);
      } else {
        setStatus(bookFeedback, 'Lỗi: ' + (response?.message || 'Không xác định'), 'error');
      }
    } catch (error) {
      setStatus(bookFeedback, `Lỗi: ${error.message}`, 'error');
    } finally {
      toggleBusy(e.target.querySelector('button[type="submit"]'), false);
    }
  });
}

// Edit form submit
const editForm = document.getElementById('form-edit-book');
const editFeedback = document.querySelector('[data-book-feedback-edit]');
if (editForm) {
  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(editForm);
    const bookId = formData.get('bookId');
    
    const data = {
      maTaiLieu: formData.get('maTaiLieu'),
      nhanDe: formData.get('nhanDe'),
      tacGia: formData.get('tacGia'),
      chuDe: formData.get('chuDe'),
      noiXuatBan: formData.get('noiXuatBan'),
      namXuatBan: formData.get('namXuatBan'),
      dinhDang: formData.get('dinhDang') || 'Sách',
      ngonNgu: formData.get('ngonNgu') || 'Tiếng Việt',
      moTa: formData.get('moTa'),
      hinhAnh: formData.get('hinhAnh'),
      quantity: parseInt(formData.get('quantity')) || 1,
      location: formData.get('location')
    };

    try {
      toggleBusy(e.target.querySelector('button[type="submit"]'), true);
      const response = await apiRequest(`/books/${bookId}`, {
        method: 'PATCH',
        body: data,
        auth: true
      });

      if (response?._id || response?.id) {
        setStatus(editFeedback, 'Cập nhật sách thành công!', 'success');
        editForm.reset();
        setTimeout(() => {
          const modal = document.getElementById('edit-book');
          if (modal) {
            modal.hidden = true;
          }
          loadBooks();
        }, 500);
      } else {
        setStatus(editFeedback, 'Lỗi: ' + (response?.message || 'Không xác định'), 'error');
      }
    } catch (error) {
      setStatus(editFeedback, `Lỗi: ${error.message}`, 'error');
    } finally {
      toggleBusy(e.target.querySelector('button[type="submit"]'), false);
    }
  });
}

// Delete book
window.deleteBook = async (bookId) => {
  if (!confirm('Bạn chắc chắn muốn xóa sách này?')) return;

  try {
    await apiRequest(`/books/${bookId}`, {
      method: 'DELETE',
      auth: true
    });
    setStatus(tableFeedback, 'Xóa sách thành công!', 'success');
    loadBooks();
  } catch (error) {
    setStatus(tableFeedback, `Lỗi xóa: ${error.message}`, 'error');
  }
};

// Edit book
window.editBook = async (bookId) => {
  try {
    // Get book data from state
    const book = state.books.find(b => b._id === bookId);
    if (!book) {
      setStatus(tableFeedback, 'Không tìm thấy sách', 'error');
      return;
    }

    // Populate form
    const editForm = document.getElementById('form-edit-book');
    if (editForm) {
      const bookIdInput = editForm.querySelector('input[name="bookId"]');
      const maTaiLieuInput = editForm.querySelector('input[name="maTaiLieu"]');
      const nhanDeInput = editForm.querySelector('input[name="nhanDe"]');
      const tacGiaInput = editForm.querySelector('input[name="tacGia"]');
      const chuDeInput = editForm.querySelector('input[name="chuDe"]');
      const noiXuatBanInput = editForm.querySelector('input[name="noiXuatBan"]');
      const namXuatBanInput = editForm.querySelector('input[name="namXuatBan"]');
      const dinhDangInput = editForm.querySelector('input[name="dinhDang"]');
      const ngonNguInput = editForm.querySelector('input[name="ngonNgu"]');
      const moTaInput = editForm.querySelector('textarea[name="moTa"]');
      const hinhAnhInput = editForm.querySelector('input[name="hinhAnh"]');
      const locationInput = editForm.querySelector('input[name="location"]');
      const quantityInput = editForm.querySelector('input[name="quantity"]');

      if (bookIdInput) bookIdInput.value = book._id || '';
      if (maTaiLieuInput) maTaiLieuInput.value = book.maTaiLieu || '';
      if (nhanDeInput) nhanDeInput.value = book.nhanDe || '';
      if (tacGiaInput) tacGiaInput.value = book.tacGia || '';
      if (chuDeInput) chuDeInput.value = book.chuDe || '';
      if (noiXuatBanInput) noiXuatBanInput.value = book.noiXuatBan || '';
      if (namXuatBanInput) namXuatBanInput.value = book.namXuatBan || '';
      if (dinhDangInput) dinhDangInput.value = book.dinhDang || 'Sách';
      if (ngonNguInput) ngonNguInput.value = book.ngonNgu || 'Tiếng Việt';
      if (moTaInput) moTaInput.value = book.moTa || '';
      if (hinhAnhInput) hinhAnhInput.value = book.hinhAnh || '';
      if (locationInput) locationInput.value = book.location || '';
      if (quantityInput) quantityInput.value = book.quantity || 1;
    }

    // Show modal
    const modal = document.getElementById('edit-book');
    if (modal) {
      modal.hidden = false;
    }
  } catch (error) {
    setStatus(tableFeedback, `Lỗi tải dữ liệu: ${error.message}`, 'error');
  }
};

// Helpers
function setText(el, value) {
  if (!el) return;
  el.textContent = value !== null && value !== undefined ? value : '—';
}
