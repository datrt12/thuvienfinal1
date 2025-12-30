import { apiRequest } from '../../shared/js/apiClient.js';
import { initCommonUI, setStatus, paginate, toggleBusy, escapeHtml, formatDate } from './common.js';

// Elements
const tableBody = document.getElementById('reader-list-body');
const tableFeedback = document.querySelector('[data-reader-table-feedback]');
const paginationEl = document.getElementById('reader-pagination');
const readerForm = document.getElementById('form-add-reader');
const readerFeedback = document.querySelector('[data-reader-feedback]');
const searchInput = document.getElementById('reader-search-input');
const classFilter = document.getElementById('reader-class-filter');
const searchBtn = document.getElementById('btn-search-reader');

// State
const state = {
  students: [],
  filtered: [],
  page: 1,
  pageSize: 10
};

// Init
initCommonUI();
loadStudents();

// Load students
async function loadStudents() {
  try {
    setStatus(tableFeedback, 'Đang tải danh sách độc giả...', 'info');
    const response = await apiRequest('/api/students', { auth: false });
    state.students = Array.isArray(response?.data) ? response.data : (Array.isArray(response) ? response : []);
    state.filtered = [...state.students];
    renderTable();
    updateClassFilter();
    setStatus(tableFeedback, '');
  } catch (error) {
    const message = `Lỗi tải độc giả: ${error.message}`;
    setStatus(tableFeedback, message, 'error');
    console.error('Load students error:', error);
  }
}

// Update class filter options
function updateClassFilter() {
  if (!classFilter) return;
  const current = classFilter.value;
  const classes = [...new Set(state.students.map(s => s.class).filter(Boolean))].sort();
  
  const currentOptions = Array.from(classFilter.options).slice(1).map(o => o.value);
  const newClasses = classes.filter(c => !currentOptions.includes(c));
  
  newClasses.forEach(cls => {
    const option = document.createElement('option');
    option.value = cls;
    option.textContent = cls;
    classFilter.appendChild(option);
  });
}

// Apply filters
function applyFilters() {
  const search = (searchInput?.value || '').toLowerCase();
  const cls = classFilter?.value || '';

  state.filtered = state.students.filter(student => {
    const matchSearch = !search || 
      student.studentId?.toLowerCase().includes(search) ||
      student.fullname?.toLowerCase().includes(search);
    const matchClass = !cls || student.class === cls;
    return matchSearch && matchClass;
  });

  state.page = 1;
  renderTable();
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
          <p style="color: #6b7280; margin: 0;">Không có độc giả nào</p>
        </td>
      </tr>
    `;
    renderPagination({ currentPage: 1, totalPages: 1 });
    return;
  }

  tableBody.innerHTML = pageItems
    .map(student => {
      const age = student.age ? `${student.age} tuổi` : '—';
      const status = student.status === 'active' ? 
        '<span class="badge badge-success">Hoạt động</span>' : 
        '<span class="badge badge-warning">Không hoạt động</span>';
      
      return `
        <tr>
          <td><strong>${escapeHtml(student.rollNumber || '')}</strong></td>
          <td>${escapeHtml(student.name || '')}</td>
          <td>${escapeHtml(student.class || '')}</td>
          <td>${age}</td>
          <td>${status}</td>
          <td>
            <button class="btn btn-sm btn-outline" onclick="editReader('${student._id}')">Sửa</button>
            <button class="btn btn-sm btn-danger" onclick="deleteReader('${student._id}')">Xóa</button>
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
  info.textContent = `Trang ${currentPage}/${totalPages} · ${state.filtered.length} độc giả`;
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

// Form submit
if (readerForm) {
  readerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(readerForm);
    const data = {
      rollNumber: formData.get('rollNumber'),
      name: formData.get('name'),
      class: formData.get('class'),
      age: formData.get('age') ? parseInt(formData.get('age')) : null,
      phone: formData.get('phone') || null
    };

    try {
      toggleBusy(e.target.querySelector('button[type="submit"]'), true);
      const response = await apiRequest('/api/students', {
        method: 'POST',
        body: data,
        auth: true
      });

      if (response?._id || response?.id) {
        setStatus(readerFeedback, 'Thêm độc giả thành công!', 'success');
        readerForm.reset();
        setTimeout(() => {
          const modal = document.getElementById('add-reader');
          if (modal) {
            modal.hidden = true;
          }
          loadStudents();
        }, 500);
      } else {
        setStatus(readerFeedback, 'Lỗi: ' + (response?.message || 'Không xác định'), 'error');
      }
    } catch (error) {
      setStatus(readerFeedback, `Lỗi: ${error.message}`, 'error');
    } finally {
      toggleBusy(e.target.querySelector('button[type="submit"]'), false);
    }
  });
}

// Edit form submit
const editForm = document.getElementById('form-edit-reader');
const editFeedback = document.querySelector('[data-reader-feedback-edit]');
if (editForm) {
  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(editForm);
    const readerId = formData.get('readerId');
    
    const data = {
      rollNumber: formData.get('rollNumber'),
      name: formData.get('name'),
      class: formData.get('class'),
      age: formData.get('age') ? parseInt(formData.get('age')) : null,
      phone: formData.get('phone') || null
    };

    try {
      toggleBusy(e.target.querySelector('button[type="submit"]'), true);
      const response = await apiRequest(`/api/students/${readerId}`, {
        method: 'PATCH',
        body: data,
        auth: true
      });

      if (response?._id || response?.id) {
        setStatus(editFeedback, 'Cập nhật độc giả thành công!', 'success');
        editForm.reset();
        setTimeout(() => {
          const modal = document.getElementById('edit-reader');
          if (modal) {
            modal.hidden = true;
          }
          loadStudents();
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

// Search
if (searchBtn) {
  searchBtn.addEventListener('click', applyFilters);
}
if (searchInput) {
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      applyFilters();
    }
  });
}
if (classFilter) {
  classFilter.addEventListener('change', applyFilters);
}

// Delete reader
window.deleteReader = async (readerId) => {
  if (!confirm('Bạn chắc chắn muốn xóa độc giả này?')) return;

  try {
    await apiRequest(`/api/students/${readerId}`, {
      method: 'DELETE',
      auth: true
    });
    setStatus(tableFeedback, 'Xóa độc giả thành công!', 'success');
    loadStudents();
  } catch (error) {
    setStatus(tableFeedback, `Lỗi xóa: ${error.message}`, 'error');
  }
};

// Edit reader
window.editReader = async (readerId) => {
  try {
    // Get student data from state
    const student = state.students.find(s => s._id === readerId);
    if (!student) {
      setStatus(tableFeedback, 'Không tìm thấy độc giả', 'error');
      return;
    }

    // Populate form
    const editForm = document.getElementById('form-edit-reader');
    if (editForm) {
      const readerIdInput = editForm.querySelector('input[name="readerId"]');
      const rollNumberInput = editForm.querySelector('input[name="rollNumber"]');
      const nameInput = editForm.querySelector('input[name="name"]');
      const classInput = editForm.querySelector('input[name="class"]');
      const ageInput = editForm.querySelector('input[name="age"]');
      const phoneInput = editForm.querySelector('input[name="phone"]');

      if (readerIdInput) readerIdInput.value = student._id || '';
      if (rollNumberInput) rollNumberInput.value = student.rollNumber || '';
      if (nameInput) nameInput.value = student.name || '';
      if (classInput) classInput.value = student.class || '';
      if (ageInput) ageInput.value = student.age || '';
      if (phoneInput) phoneInput.value = student.phone || '';
    }

    // Show modal
    const modal = document.getElementById('edit-reader');
    if (modal) {
      modal.hidden = false;
    }
  } catch (error) {
    setStatus(tableFeedback, `Lỗi tải dữ liệu: ${error.message}`, 'error');
  }
};
