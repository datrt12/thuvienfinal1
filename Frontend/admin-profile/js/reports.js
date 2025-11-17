import { apiRequest, getErrorMessage } from '../../shared/js/apiClient.js';
import { initCommonUI, formatDate } from './common.js';

const reportStatEls = {
  totalBooks: document.querySelector('[data-report-stat="totalBooks"]'),
  borrowedBooks: document.querySelector('[data-report-stat="borrowedBooks"]'),
  onTimeRate: document.querySelector('[data-report-stat="onTimeRate"]'),
  totalReaders: document.querySelector('[data-report-stat="totalReaders"]'),
  readerClasses: document.querySelector('[data-report-stat="readerClasses"]'),
  averageAge: document.querySelector('[data-report-stat="averageAge"]')
};

const trendEl = document.querySelector('[data-report-trend]');
const topBooksEl = document.querySelector('[data-report-top-books]');
const lowStockEl = document.querySelector('[data-report-low-stock]');
const expiringEl = document.querySelector('[data-report-expiring]');

initCommonUI();
loadReports();

async function loadReports() {
  try {
    const [booksResp, borrowsResp, studentsResp] = await Promise.all([
      apiRequest('/books', { auth: false }),
      apiRequest('/borrows', { auth: false }),
      apiRequest('/api/students', { auth: false })
    ]);

    const books = Array.isArray(booksResp) ? booksResp : [];
    const borrows = Array.isArray(borrowsResp) ? borrowsResp.map(normalizeBorrow) : [];
    const students = Array.isArray(studentsResp?.students) ? studentsResp.students : [];

    updateStats({ books, borrows, students });
    renderTrend(borrows);
    renderTopBooks(borrows);
    renderLowStock(books);
    renderExpiring(borrows);
  } catch (err) {
    console.error(err);
    if (trendEl) {
      trendEl.innerHTML = `<p>${escapeHtml(getErrorMessage(err, 'Không thể tải báo cáo'))}</p>`;
    }
  }
}

function updateStats({ books, borrows, students }) {
  setText(reportStatEls.totalBooks, books.length);
  const activeBorrows = borrows.filter((borrow) => borrow.status === 'borrowed' || borrow.status === 'overdue').length;
  setText(reportStatEls.borrowedBooks, activeBorrows);
  const returned = borrows.filter((borrow) => borrow.returnDate);
  const onTime = returned.filter((borrow) => !borrow.dueDate || (borrow.returnDate && borrow.returnDate <= borrow.dueDate)).length;
  const onTimeRate = returned.length ? `${Math.round((onTime / returned.length) * 100)}%` : '—';
  setText(reportStatEls.onTimeRate, onTimeRate);

  setText(reportStatEls.totalReaders, students.length);
  const classes = Array.from(new Set(students.map((student) => student.class).filter(Boolean))).length;
  setText(reportStatEls.readerClasses, classes);
  const ages = students.map((student) => Number(student.age)).filter((age) => Number.isFinite(age));
  const averageAge = ages.length ? (ages.reduce((sum, age) => sum + age, 0) / ages.length).toFixed(1) : '—';
  setText(reportStatEls.averageAge, averageAge);
}

function renderTrend(borrows) {
  if (!trendEl) return;
  const borrowed = borrows.filter((borrow) => borrow.status === 'borrowed').length;
  const overdue = borrows.filter((borrow) => borrow.status === 'overdue').length;
  const returned = borrows.filter((borrow) => borrow.status === 'returned').length;
  trendEl.innerHTML = `
    <ul class="stats-list">
      <li><span>Đang mượn</span><strong>${borrowed}</strong></li>
      <li><span>Quá hạn</span><strong>${overdue}</strong></li>
      <li><span>Đã trả</span><strong>${returned}</strong></li>
    </ul>
  `;
}

function renderTopBooks(borrows) {
  if (!topBooksEl) return;
  const counts = borrows.reduce((acc, borrow) => {
    const key = borrow.book?.title || borrow.book?.bookID;
    if (!key) return acc;
    acc.set(key, (acc.get(key) || 0) + 1);
    return acc;
  }, new Map());
  if (!counts.size) {
    topBooksEl.innerHTML = '<li>Chưa có dữ liệu mượn</li>';
    return;
  }
  const topFive = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  topBooksEl.innerHTML = topFive
    .map(([title, count]) => `<li>${escapeHtml(title)} · ${count} lượt</li>`)
    .join('');
}

function renderLowStock(books) {
  if (!lowStockEl) return;
  const busy = books.filter((book) => book.available === false);
  if (!busy.length) {
    lowStockEl.innerHTML = '<li><div><p>Hiện không có sách nào đang giữ hết bản.</p><small>Mọi tựa sách đều có sẵn.</small></div></li>';
    return;
  }
  lowStockEl.innerHTML = busy
    .slice(0, 5)
    .map(
      (book) => `
        <li>
          <div>
            <p>${escapeHtml(book.title || book.bookID || 'Không rõ')}</p>
            <small>Đang được mượn · Mã: ${escapeHtml(book.bookID || 'N/A')}</small>
          </div>
          <button class="btn btn-outline" type="button">Theo dõi</button>
        </li>
      `
    )
    .join('');
}

function renderExpiring(borrows) {
  if (!expiringEl) return;
  const windowMs = 3 * 24 * 60 * 60 * 1000;
  const now = new Date();
  const expiring = borrows
    .filter((borrow) => borrow.status !== 'returned' && borrow.dueDate && borrow.dueDate - now <= windowMs)
    .sort((a, b) => (a.dueDate || 0) - (b.dueDate || 0))
    .slice(0, 5);
  if (!expiring.length) {
    expiringEl.innerHTML = '<p>Chưa có phiếu nào sắp đến hạn.</p>';
    return;
  }
  expiringEl.innerHTML = expiring
    .map(
      (borrow) => `
        <div class="return-list">
          <div>
            <p>${escapeHtml(borrow.book?.title || borrow.book?.bookID || 'Không rõ')}</p>
            <small>Độc giả: ${escapeHtml(borrow.user?.username || 'Không rõ')}</small>
          </div>
          <div>
            <strong>${formatDate(borrow.dueDate)}</strong>
          </div>
        </div>
      `
    )
    .join('');
}

function normalizeBorrow(record) {
  const borrowDate = record.borrowDate ? new Date(record.borrowDate) : null;
  let dueDate = record.dueDate ? new Date(record.dueDate) : null;
  if (!dueDate && borrowDate) {
    dueDate = new Date(borrowDate);
    dueDate.setDate(dueDate.getDate() + 14);
  }
  const returnDate = record.returnDate ? new Date(record.returnDate) : null;
  const now = new Date();
  const isOverdue = !returnDate && dueDate && dueDate < now;
  const status = returnDate ? 'returned' : isOverdue ? 'overdue' : 'borrowed';
  return { ...record, borrowDate, dueDate, returnDate, status };
}

function setText(el, value) {
  if (!el) return;
  if (value === undefined || value === null || value === '—') {
    el.textContent = '—';
    return;
  }
  el.textContent = value;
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
