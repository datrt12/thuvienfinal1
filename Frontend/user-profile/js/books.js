/**
 * BOOKS PAGE JAVASCRIPT - User Profile
 */

const API_BASE_URL = 'http://localhost:3000';
let currentPage = 1;
let currentView = 'grid';
let selectedBooks = new Set();
let allBooks = [];

document.addEventListener('DOMContentLoaded', function() {
  initializeBooksPage();
});

function initializeBooksPage() {
  loadBooks();
  setupEventListeners();
  loadFilters();
}

function setupEventListeners() {
  document.querySelector('[data-book-search]')?.addEventListener('input', debounce(handleSearch, 300));
  document.querySelector('[data-action="search"]')?.addEventListener('click', handleSearch);
  
  document.querySelectorAll('[data-book-filter]').forEach(select => {
    select.addEventListener('change', handleFilter);
  });
}

async function loadBooks() {
  showLoading(true);
  try {
    const params = buildQueryParams();
    const response = await fetch(`${API_BASE_URL}/books/books?${params}`);
    const data = await response.json();
    
    allBooks = data || [];
    renderBooks(allBooks);
    updateStats();
  } catch (error) {
    showError('Không thể tải danh sách sách');
  } finally {
    showLoading(false);
  }
}

function buildQueryParams() {
  const params = new URLSearchParams();
  const search = document.querySelector('[data-book-search]')?.value;
  if (search) params.append('search', search);
  
  document.querySelectorAll('[data-book-filter]').forEach(select => {
    if (select.value) params.append(select.dataset.bookFilter, select.value);
  });
  
  return params.toString();
}

function renderBooks(books) {
  const container = document.getElementById('books-grid');
  if (!books.length) {
    showEmpty();
    return;
  }
  
  hideEmpty();
  container.innerHTML = books.map(book => createBookCard(book)).join('');
}

function createBookCard(book) {
  return `
    <div class="book-card" data-book-id="${book._id}">
      <div class="book-cover">
        <div class="book-status ${book.available ? 'available' : 'borrowed'}">
          ${book.available ? 'Có sẵn' : 'Đang mượn'}
        </div>
      </div>
      <div class="book-info">
        <h3 class="book-title">${book.nhanDe}</h3>
        <p class="book-author">${book.tacGia}</p>
      </div>
    </div>
  `;
}

function handleSearch() {
  currentPage = 1;
  loadBooks();
}

function handleFilter() {
  currentPage = 1;
  loadBooks();
}

function showLoading(show) {
  document.getElementById('loading').style.display = show ? 'flex' : 'none';
}

function showEmpty() {
  document.getElementById('empty').style.display = 'flex';
}

function hideEmpty() {
  document.getElementById('empty').style.display = 'none';
}

function showError(message) {
  alert(message);
}

function updateStats() {
  const total = allBooks.length;
  const available = allBooks.filter(book => book.available).length;
  
  document.querySelector('[data-books-stat="total"]').textContent = total;
  document.querySelector('[data-books-stat="available"]').textContent = available;
}

// Borrow book function
async function borrowBook(bookId) {
  if (!bookId) return;
  
  try {
    const response = await fetch(`${API_BASE_URL}/borrows`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('lib.auth.token')}`
      },
      body: JSON.stringify({ bookId })
    });
    
    if (response.ok) {
      alert('Mượn sách thành công!');
      loadBooks();
    } else {
      const error = await response.json();
      alert(error.message || 'Mượn sách thất bại');
    }
  } catch (error) {
    alert('Không thể mượn sách. Vui lòng thử lại.');
  }
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

async function loadFilters() {
  try {
    const [categoriesRes, locationsRes] = await Promise.all([
      fetch(`${API_BASE_URL}/books/filter/categories`),
      fetch(`${API_BASE_URL}/books/filter/locations`)
    ]);
    
    const categories = await categoriesRes.json();
    const locations = await locationsRes.json();
    
    const categorySelect = document.querySelector('[data-book-filter="chuDe"]');
    const locationSelect = document.querySelector('[data-book-filter="location"]');
    
    // Handle categories response
    if (categories.success && categories.data) {
      categories.data.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categorySelect.appendChild(option);
      });
    }
    
    // Handle locations response  
    if (locations.success && locations.data) {
      locations.data.forEach(loc => {
        const option = document.createElement('option');
        option.value = loc;
        option.textContent = loc;
        locationSelect.appendChild(option);
      });
    }
  } catch (error) {
    console.error('Failed to load filters:', error);
  }
}
