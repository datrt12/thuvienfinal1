import { apiRequest } from '../../shared/js/apiClient.js';
import { initCommonUI, setStatus, paginate, toggleBusy, escapeHtml, formatDate } from './common.js';

// Elements
const tableBody = document.getElementById('borrow-history-body');
const tableFeedback = document.querySelector('[data-borrow-table-feedback]');
const paginationEl = document.getElementById('borrow-pagination');
const borrowForm = document.getElementById('borrow-form');
const borrowFeedback = document.querySelector('[data-borrow-feedback]');
const filterStatus = document.getElementById('filter-status');
const searchReaderInput = document.getElementById('search-reader');
const searchBookInput = document.getElementById('search-book');
const btnVerifyReader = document.getElementById('btn-verify-reader');
const btnVerifyBook = document.getElementById('btn-verify-book');
const borrowDateInput = document.getElementById('borrowDate');
const dueDateInput = document.getElementById('dueDate');
const readerInfoDisplay = document.getElementById('reader-info-display');
const bookInfoDisplay = document.getElementById('book-info-display');
const borrowingStat = document.querySelector('[data-stat="borrowing"]');
const overdueStat = document.querySelector('[data-stat="overdue"]');
const selectAllCheckbox = document.getElementById('select-all-borrows');
const btnDeleteSelected = document.getElementById('btn-delete-selected');

// State
const state = {
  borrows: [],
  filtered: [],
  page: 1,
  pageSize: 8,
  selectedReader: null,
  selectedBook: null,
  books: [],
  students: [],
  selectedBorrows: new Set()
};

// Init
initCommonUI();
setDefaultDates();
loadAllData();

// Set default dates
function setDefaultDates() {
  const today = new Date();
  const due = new Date(today);
  due.setDate(due.getDate() + 14);

  if (borrowDateInput) {
    borrowDateInput.value = formatInputDate(today);
  }
  if (dueDateInput) {
    dueDateInput.value = formatInputDate(due);
  }
}

function formatInputDate(date) {
  return date.toISOString().split('T')[0];
}

// Load all data
async function loadAllData() {
  try {
    const [booksRes, studentsRes, borrowsRes] = await Promise.all([
      apiRequest('/books', { auth: false }),
      apiRequest('/api/students', { auth: false }),
      apiRequest('/borrows', { auth: false })
    ]);

    state.books = Array.isArray(booksRes?.data) ? booksRes.data : (Array.isArray(booksRes) ? booksRes : []);
    state.students = Array.isArray(studentsRes?.data) ? studentsRes.data : (Array.isArray(studentsRes) ? studentsRes : []);
    state.borrows = Array.isArray(borrowsRes?.data) ? borrowsRes.data.map(normalizeBorrow) : (Array.isArray(borrowsRes) ? borrowsRes.map(normalizeBorrow) : []);
    state.filtered = [...state.borrows];

    // Debug logging
    console.log('📚 Books loaded:', state.books.length);
    console.log('👥 Students loaded:', state.students.length);
    console.log('📋 Borrows loaded:', state.borrows.length, state.borrows);

    applyFilters();
    updateStats();
    setStatus(tableFeedback, '');
  } catch (error) {
    const message = `Lỗi tải dữ liệu: ${error.message}`;
    setStatus(tableFeedback, message, 'error');
    console.error('Load data error:', error);
  }
}

// Normalize borrow data
function normalizeBorrow(borrow) {
  const borrowDate = borrow.borrowDate ? new Date(borrow.borrowDate) : null;
  const dueDate = borrow.dueDate ? new Date(borrow.dueDate) : null;
  const returnDate = borrow.returnDate ? new Date(borrow.returnDate) : null;
  const now = new Date();

  let status = 'borrowed';
  if (returnDate) {
    status = 'returned';
  } else if (dueDate && dueDate < now) {
    status = 'overdue';
  }

  return {
    ...borrow,
    borrowDate,
    dueDate,
    returnDate,
    status
  };
}

// Apply filters
function applyFilters() {
  const filterValue = filterStatus?.value || 'all';

  state.filtered = state.borrows.filter(borrow => {
    if (filterValue === 'all') return true;
    return borrow.status === filterValue;
  });

  state.page = 1;
  renderTable();
}

// Update stats
function updateStats() {
  const borrowing = state.borrows.filter(b => b.status === 'borrowed').length;
  const overdue = state.borrows.filter(b => b.status === 'overdue').length;

  if (borrowingStat) borrowingStat.textContent = borrowing;
  if (overdueStat) overdueStat.textContent = overdue;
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
        <td colspan="7" style="text-align: center; padding: 2rem;">
          <p style="color: #6b7280; margin: 0;">Không có phiếu mượn nào</p>
        </td>
      </tr>
    `;
    renderPagination({ currentPage: 1, totalPages: 1 });
    return;
  }

  tableBody.innerHTML = pageItems
    .map(borrow => {
      const statusBadge = getStatusBadge(borrow.status);
      const borrowDateStr = borrow.borrowDate ? formatDate(borrow.borrowDate) : '—';
      const dueDateStr = borrow.dueDate ? formatDate(borrow.dueDate) : '—';

      return `
        <tr>
          <td><input type="checkbox" class="borrow-checkbox" data-borrow-id="${borrow._id}"></td>
          <td><strong>${escapeHtml(borrow._id?.slice(-6) || '')}</strong></td>
          <td>${escapeHtml(borrow.studentId?.name || borrow.studentId?.rollNumber || borrow.userId?.username || '—')}</td>
          <td>${escapeHtml(borrow.bookId?.title || borrow.bookId?.bookID || '—')}</td>
          <td>${borrowDateStr}</td>
          <td>${dueDateStr}</td>
          <td>${statusBadge}</td>
          <td>
            ${borrow.status !== 'returned' ? `
              <button class="btn btn-sm btn-secondary" onclick="returnBook('${borrow._id}')">Trả</button>
            ` : ''}
            <button class="btn btn-sm btn-danger" onclick="deleteBorrow('${borrow._id}')">Xóa</button>
          </td>
        </tr>
      `;
    })
    .join('');

  renderPagination({ currentPage, totalPages });
}

function getStatusBadge(status) {
  const badges = {
    borrowed: '<span class="badge badge-info">Đang mượn</span>',
    returned: '<span class="badge badge-success">Đã trả</span>',
    overdue: '<span class="badge badge-danger">Quá hạn</span>'
  };
  return badges[status] || '<span class="badge">Unknown</span>';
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
  info.textContent = `Trang ${currentPage}/${totalPages} · ${state.filtered.length} phiếu`;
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

// Verify reader
if (btnVerifyReader) {
  btnVerifyReader.addEventListener('click', () => {
    const search = (searchReaderInput?.value || '').toLowerCase().trim();
    
    if (!search) {
      state.selectedReader = null;
      if (readerInfoDisplay) {
        readerInfoDisplay.textContent = '✗ Vui lòng nhập mã hoặc tên độc giả';
        readerInfoDisplay.style.color = '#ef4444';
      }
      return;
    }

    const found = state.students.find(s => {
      const rollNum = (s.rollNumber || '').toLowerCase();
      const fullName = (s.name || '').toLowerCase();
      return rollNum.includes(search) || fullName.includes(search);
    });

    if (found) {
      state.selectedReader = found;
      if (readerInfoDisplay) {
        readerInfoDisplay.textContent = `✓ ${found.name} (${found.rollNumber})`;
        readerInfoDisplay.style.color = '#10b981';
      }
    } else {
      state.selectedReader = null;
      if (readerInfoDisplay) {
        readerInfoDisplay.textContent = '✗ Không tìm thấy độc giả';
        readerInfoDisplay.style.color = '#ef4444';
      }
    }
  });
}

// Verify book
if (btnVerifyBook) {
  btnVerifyBook.addEventListener('click', () => {
    const search = (searchBookInput?.value || '').toLowerCase().trim();
    
    if (!search) {
      state.selectedBook = null;
      if (bookInfoDisplay) {
        bookInfoDisplay.textContent = '✗ Vui lòng nhập tên hoặc mã sách';
        bookInfoDisplay.style.color = '#ef4444';
      }
      return;
    }

    const found = state.books.find(b => {
      const title = (b.title || '').toLowerCase();
      const code = (b.bookID || '').toLowerCase();
      return title.includes(search) || code.includes(search);
    });

    if (found && found.quantity > 0) {
      state.selectedBook = found;
      if (bookInfoDisplay) {
        bookInfoDisplay.textContent = `✓ ${found.title} (${found.quantity} cuốn)`;
        bookInfoDisplay.style.color = '#10b981';
      }
    } else {
      state.selectedBook = null;
      if (bookInfoDisplay) {
        bookInfoDisplay.textContent = found ? '✗ Sách không còn' : '✗ Không tìm thấy sách';
        bookInfoDisplay.style.color = '#ef4444';
      }
    }
  });
}

// Form submit
if (borrowForm) {
  borrowForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!state.selectedReader || !state.selectedBook) {
      setStatus(borrowFeedback, 'Vui lòng chọn độc giả và sách', 'error');
      return;
    }

    const data = {
      userId: state.selectedReader._id,
      studentId: state.selectedReader._id,
      bookId: state.selectedBook._id,
      borrowDate: borrowDateInput?.value,
      dueDate: dueDateInput?.value
    };

    try {
      toggleBusy(e.target.querySelector('button[type="submit"]'), true);
      const response = await apiRequest('/borrows', {
        method: 'POST',
        body: data,
        auth: true
      });

      if (response?._id || response?.id) {
        setStatus(borrowFeedback, 'Tạo phiếu mượn thành công!', 'success');
        borrowForm.reset();
        state.selectedReader = null;
        state.selectedBook = null;
        if (readerInfoDisplay) readerInfoDisplay.textContent = 'Chưa chọn độc giả';
        if (bookInfoDisplay) bookInfoDisplay.textContent = 'Chưa chọn sách';
        setDefaultDates();
        setTimeout(loadAllData, 500);
      } else {
        setStatus(borrowFeedback, 'Lỗi: ' + (response?.message || 'Không xác định'), 'error');
      }
    } catch (error) {
      setStatus(borrowFeedback, `Lỗi: ${error.message}`, 'error');
    } finally {
      toggleBusy(e.target.querySelector('button[type="submit"]'), false);
    }
  });
}

// Filter change
if (filterStatus) {
  filterStatus.addEventListener('change', applyFilters);
}

// Return book
window.returnBook = async (borrowId) => {
  if (!confirm('Xác nhận trả sách?')) return;

  try {
    await apiRequest(`/borrows/${borrowId}/return`, {
      method: 'PUT',
      auth: true
    });
    setStatus(tableFeedback, 'Trả sách thành công!', 'success');
    loadAllData();
  } catch (error) {
    setStatus(tableFeedback, `Lỗi: ${error.message}`, 'error');
  }
};

// Delete borrow
window.deleteBorrow = async (borrowId) => {
  if (!confirm('Xóa phiếu mượn này?')) return;

  try {
    await apiRequest(`/borrows/${borrowId}`, {
      method: 'DELETE',
      auth: true
    });
    setStatus(tableFeedback, 'Xóa phiếu thành công!', 'success');
    loadAllData();
  } catch (error) {
    setStatus(tableFeedback, `Lỗi: ${error.message}`, 'error');
  }
};

// Checkbox handling
if (tableBody) {
  tableBody.addEventListener('change', (e) => {
    if (e.target.classList.contains('borrow-checkbox')) {
      const borrowId = e.target.dataset.borrowId;
      if (e.target.checked) {
        state.selectedBorrows.add(borrowId);
      } else {
        state.selectedBorrows.delete(borrowId);
      }
      updateDeleteButtonVisibility();
    }
  });
}

// Select all checkbox
if (selectAllCheckbox) {
  selectAllCheckbox.addEventListener('change', (e) => {
    const checkboxes = document.querySelectorAll('.borrow-checkbox');
    checkboxes.forEach(checkbox => {
      checkbox.checked = e.target.checked;
      const borrowId = checkbox.dataset.borrowId;
      if (e.target.checked) {
        state.selectedBorrows.add(borrowId);
      } else {
        state.selectedBorrows.delete(borrowId);
      }
    });
    updateDeleteButtonVisibility();
  });
}

// Delete selected borrows
if (btnDeleteSelected) {
  btnDeleteSelected.addEventListener('click', async () => {
    if (state.selectedBorrows.size === 0) {
      setStatus(tableFeedback, 'Vui lòng chọn ít nhất một phiếu', 'warning');
      return;
    }

    const count = state.selectedBorrows.size;
    if (!confirm(`Bạn chắc chắn muốn xóa ${count} phiếu mượn?`)) return;

    try {
      toggleBusy(btnDeleteSelected, true);
      setStatus(tableFeedback, `Đang xóa ${count} phiếu...`, 'info');

      // Delete all selected in parallel
      const deletePromises = Array.from(state.selectedBorrows).map(borrowId =>
        apiRequest(`/borrows/${borrowId}`, {
          method: 'DELETE',
          auth: true
        })
      );

      await Promise.all(deletePromises);

      state.selectedBorrows.clear();
      setStatus(tableFeedback, `Đã xóa ${count} phiếu thành công!`, 'success');
      if (selectAllCheckbox) selectAllCheckbox.checked = false;
      updateDeleteButtonVisibility();
      loadAllData();
    } catch (error) {
      setStatus(tableFeedback, `Lỗi xóa: ${error.message}`, 'error');
    } finally {
      toggleBusy(btnDeleteSelected, false);
    }
  });
}

// Update delete button visibility
function updateDeleteButtonVisibility() {
  if (btnDeleteSelected) {
    btnDeleteSelected.style.display = state.selectedBorrows.size > 0 ? 'inline-block' : 'none';
  }
}
