import { apiRequest } from '../../shared/js/apiClient.js';
import { initCommonUI, escapeHtml, formatDate } from './common.js';

// Elements
const statEls = {
  totalBooks: document.querySelector('[data-report-stat="totalBooks"]'),
  borrowedBooks: document.querySelector('[data-report-stat="borrowedBooks"]'),
  onTimeRate: document.querySelector('[data-report-stat="onTimeRate"]'),
  totalReaders: document.querySelector('[data-report-stat="totalReaders"]'),
  readerClasses: document.querySelector('[data-report-stat="readerClasses"]'),
  averageAge: document.querySelector('[data-report-stat="averageAge"]')
};

const topBooksEl = document.querySelector('[data-report-top-books]');
const trendEl = document.querySelector('[data-report-trend]');
const lowStockEl = document.querySelector('[data-report-low-stock]');
const expiringEl = document.querySelector('[data-report-expiring]');

// Init
initCommonUI();
loadReports();

// Load reports
async function loadReports() {
  try {
    const [booksRes, studentsRes, borrowsRes] = await Promise.all([
      apiRequest('/books', { auth: false }),
      apiRequest('/api/students', { auth: false }),
      apiRequest('/borrows', { auth: false })
    ]);

    const books = Array.isArray(booksRes) ? booksRes : [];
    const students = Array.isArray(studentsRes?.data) ? studentsRes.data : (Array.isArray(studentsRes) ? studentsRes : []);
    const borrows = Array.isArray(borrowsRes) ? borrowsRes : [];

    updateStats(books, students, borrows);
    renderTrend(borrows);
    renderTopBooks(borrows);
    renderLowStock(books, borrows);
    renderExpiring(borrows);
  } catch (error) {
    console.error('Reports load error:', error);
  }
}

// Update stats
function updateStats(books, students, borrows) {
  const totalBooks = books.length;
  const activeBorrows = borrows.filter(b => !b.returnDate).length;
  
  const returned = borrows.filter(b => b.returnDate);
  const now = new Date();
  const onTime = returned.filter(b => {
    const dueDate = b.dueDate ? new Date(b.dueDate) : null;
    const returnDate = b.returnDate ? new Date(b.returnDate) : null;
    return !dueDate || (returnDate && returnDate <= dueDate);
  }).length;
  const onTimeRate = returned.length ? `${Math.round((onTime / returned.length) * 100)}%` : '—';

  const totalStudents = students.length;
  const classes = new Set(students.map(s => s.class).filter(Boolean)).size;
  const ages = students.map(s => Number(s.age)).filter(Number.isFinite);
  const avgAge = ages.length ? (ages.reduce((sum, age) => sum + age, 0) / ages.length).toFixed(1) : '—';

  setText(statEls.totalBooks, totalBooks);
  setText(statEls.borrowedBooks, activeBorrows);
  setText(statEls.onTimeRate, onTimeRate);
  setText(statEls.totalReaders, totalStudents);
  setText(statEls.readerClasses, classes);
  setText(statEls.averageAge, avgAge);
}

// Render trend
function renderTrend(borrows) {
  if (!trendEl) return;

  const now = new Date();
  const borrowed = borrows.filter(b => !b.returnDate).length;
  const overdue = borrows.filter(b => {
    const dueDate = b.dueDate ? new Date(b.dueDate) : null;
    return !b.returnDate && dueDate && dueDate < now;
  }).length;
  const returned = borrows.filter(b => b.returnDate).length;

  trendEl.innerHTML = `
    <ul class="stats-list">
      <li><span>Đang mượn</span><strong>${borrowed}</strong></li>
      <li><span>Quá hạn</span><strong>${overdue}</strong></li>
      <li><span>Đã trả</span><strong>${returned}</strong></li>
    </ul>
  `;
}

// Render top books
function renderTopBooks(borrows) {
  if (!topBooksEl) return;

  const counts = new Map();
  borrows.forEach(b => {
    const bookTitle = b.book?.title || b.book?.bookID || 'Unknown';
    counts.set(bookTitle, (counts.get(bookTitle) || 0) + 1);
  });

  if (!counts.size) {
    topBooksEl.innerHTML = '<li>Chưa có dữ liệu</li>';
    return;
  }

  const topFive = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  topBooksEl.innerHTML = topFive
    .map(([title, count]) => `<li>${escapeHtml(title)} · ${count} lượt</li>`)
    .join('');
}

// Render low stock
function renderLowStock(books, borrows) {
  if (!lowStockEl) return;

  const borrowedBooks = new Set(borrows.filter(b => !b.returnDate).map(b => b.book?._id));
  const busyBooks = books.filter(b => borrowedBooks.has(b._id)).slice(0, 5);

  if (!busyBooks.length) {
    lowStockEl.innerHTML = `
      <li>
        <div>
          <p>Tất cả sách đều sẵn</p>
          <small>Kho sách hiện có đủ lượng</small>
        </div>
      </li>
    `;
    return;
  }

  lowStockEl.innerHTML = busyBooks
    .map(book => `
      <li>
        <div>
          <p>${escapeHtml(book.nhanDe || book.maTaiLieu || 'Unknown')}</p>
          <small>Đang được mượn · Mã: ${escapeHtml(book.code || book.maTaiLieu || 'N/A')}</small>
        </div>
      </li>
    `)
    .join('');
}

// Render expiring
function renderExpiring(borrows) {
  if (!expiringEl) return;

  const now = new Date();
  const windowMs = 3 * 24 * 60 * 60 * 1000;
  
  const expiring = borrows
    .filter(b => {
      const dueDate = b.dueDate ? new Date(b.dueDate) : null;
      return !b.returnDate && dueDate && 
             (dueDate - now) <= windowMs && 
             (dueDate - now) >= 0;
    })
    .sort((a, b) => {
      const dateA = a.dueDate ? new Date(a.dueDate) : new Date(0);
      const dateB = b.dueDate ? new Date(b.dueDate) : new Date(0);
      return dateA - dateB;
    })
    .slice(0, 5);

  if (!expiring.length) {
    expiringEl.innerHTML = '<p style="padding: 1rem; color: #6b7280;">Không có phiếu sắp hết hạn</p>';
    return;
  }

  expiringEl.innerHTML = expiring
    .map(b => `
      <div class="return-list">
        <div>
          <p>${escapeHtml(b.book?.title || b.book?.bookID || 'Unknown')}</p>
          <small>Độc giả: ${escapeHtml(b.user?.username || 'Unknown')}</small>
        </div>
        <div>
          <strong>${b.dueDate ? formatDate(b.dueDate) : '—'}</strong>
        </div>
      </div>
    `)
    .join('');
}

// Helpers
function setText(el, value) {
  if (!el) return;
  el.textContent = value !== null && value !== undefined ? value : '—';
}
