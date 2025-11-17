import { apiRequest, getErrorMessage } from '../../shared/js/apiClient.js';
import { initCommonUI, formatDate, formatCurrency } from './common.js';

const statEls = {
  totalBooks: document.querySelector('[data-dashboard-stat="totalBooks"]'),
  activeReaders: document.querySelector('[data-dashboard-stat="activeReaders"]'),
  borrowedBooks: document.querySelector('[data-dashboard-stat="borrowedBooks"]'),
  pendingTickets: document.querySelector('[data-dashboard-stat="pendingTickets"]')
};

const warningEls = {
  overdueCount: document.querySelector('[data-dashboard-warning="overdueCount"]'),
  borrowedCount: document.querySelector('[data-dashboard-warning="borrowedCount"]'),
  adminCount: document.querySelector('[data-dashboard-warning="adminCount"]')
};

const tasksListEl = document.querySelector('[data-dashboard-tasks]');
const historyBody = document.getElementById('dashboard-history-body');
const DEFAULT_FINE_RATE = 5000;

initCommonUI();
loadDashboard();

async function loadDashboard() {
  try {
    const [booksResp, borrowsResp, studentsResp, usersResp] = await Promise.all([
      apiRequest('/books', { auth: false }),
      apiRequest('/borrows', { auth: false }),
      apiRequest('/api/students', { auth: false }),
      apiRequest('/api/users')
    ]);

    const books = Array.isArray(booksResp) ? booksResp : [];
    const borrows = Array.isArray(borrowsResp) ? borrowsResp.map(normalizeBorrow) : [];
    const students = Array.isArray(studentsResp?.students) ? studentsResp.students : [];
    const users = Array.isArray(usersResp) ? usersResp : [];

    updateStats({ books, borrows, students, users });
    renderWarnings({ borrows, users });
    renderTasks(borrows);
    renderHistory(borrows);
  } catch (err) {
    console.error(err);
    if (historyBody) {
      historyBody.innerHTML = `<tr><td colspan="7">${escapeHtml(getErrorMessage(err, 'Không thể tải dữ liệu bảng điều khiển'))}</td></tr>`;
    }
    if (tasksListEl && tasksListEl.children.length) {
      tasksListEl.innerHTML = '<li><span>Không thể tải việc ưu tiên</span><strong>—</strong></li>';
    }
  }
}

function updateStats({ books, borrows, students, users }) {
  setText(statEls.totalBooks, books.length);
  setText(statEls.activeReaders, students.length);
  const borrowedCount = borrows.filter((borrow) => borrow.status === 'borrowed' || borrow.status === 'overdue').length;
  setText(statEls.borrowedBooks, borrowedCount);
  const pendingTickets = borrows.filter((borrow) => borrow.status === 'overdue' || isDueSoon(borrow)).length;
  setText(statEls.pendingTickets, pendingTickets);
}

function renderWarnings({ borrows, users }) {
  const overdue = borrows.filter((borrow) => borrow.status === 'overdue').length;
  const borrowed = borrows.filter((borrow) => borrow.status === 'borrowed').length;
  const adminCount = users.filter((user) => user.role === 'admin').length;
  setText(warningEls.overdueCount, overdue);
  setText(warningEls.borrowedCount, borrowed);
  setText(warningEls.adminCount, adminCount);
}

function renderTasks(borrows) {
  if (!tasksListEl) return;
  const pending = borrows.filter((borrow) => borrow.status !== 'returned');
  if (!pending.length) {
    tasksListEl.innerHTML = '<li><span>Không có việc ưu tiên</span><strong>—</strong></li>';
    return;
  }
  const prioritized = pending
    .map((borrow) => ({
      ...borrow,
      urgency: borrow.status === 'overdue' ? 0 : borrow.dueDate ? borrow.dueDate - new Date() : Number.MAX_SAFE_INTEGER
    }))
    .sort((a, b) => a.urgency - b.urgency)
    .slice(0, 4);

  tasksListEl.innerHTML = prioritized
    .map((borrow) => {
      const title = borrow.book?.title || borrow.book?.bookID || 'Không rõ';
      const statusText = borrow.status === 'overdue'
        ? `Quá hạn ${borrow.fineDays} ngày`
        : borrow.dueDate
          ? `Hạn: ${formatDate(borrow.dueDate)}`
          : 'Chưa có hạn';
      return `
        <li>
          <span>${formatBorrowCode(borrow.id)} · ${escapeHtml(title)}</span>
          <strong>${escapeHtml(statusText)}</strong>
        </li>
      `;
    })
    .join('');
}

function renderHistory(borrows) {
  if (!historyBody) return;
  if (!borrows.length) {
    historyBody.innerHTML = '<tr><td colspan="7">Chưa có dữ liệu mượn trả</td></tr>';
    return;
  }
  const latest = [...borrows]
    .sort((a, b) => (b.borrowDate || 0) - (a.borrowDate || 0))
    .slice(0, 5);
  historyBody.innerHTML = latest
    .map((borrow) => {
      const statusPill = getStatusPill(borrow.status);
      const fineAmount = borrow.status === 'overdue' ? formatCurrency(borrow.fineDays * DEFAULT_FINE_RATE) : '0₫';
      return `
        <tr>
          <td>${formatBorrowCode(borrow.id)}</td>
          <td>${escapeHtml(borrow.user?.username || 'Không rõ')}</td>
          <td>${escapeHtml(borrow.book?.title || borrow.book?.bookID || 'Không rõ')}</td>
          <td>${formatDate(borrow.borrowDate)}</td>
          <td>${formatDate(borrow.dueDate)}</td>
          <td>${statusPill}</td>
          <td>${fineAmount}</td>
        </tr>
      `;
    })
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
  const fineDays = isOverdue ? Math.ceil((now - dueDate) / (24 * 60 * 60 * 1000)) : 0;
  return {
    ...record,
    id: record._id,
    borrowDate,
    dueDate,
    returnDate,
    status,
    fineDays
  };
}

function isDueSoon(borrow) {
  if (!borrow.dueDate) return false;
  const now = new Date();
  const windowMs = 3 * 24 * 60 * 60 * 1000;
  return borrow.status === 'borrowed' && borrow.dueDate - now <= windowMs && borrow.dueDate >= now;
}

function formatBorrowCode(id) {
  if (!id) return 'BR-???';
  return `BR-${String(id).slice(-6).toUpperCase()}`;
}

function getStatusPill(status) {
  switch (status) {
    case 'returned':
      return '<span class="pill pill-success">Đã trả</span>';
    case 'overdue':
      return '<span class="pill pill-warning">Quá hạn</span>';
    default:
      return '<span class="pill pill-info">Đang mượn</span>';
  }
}

function setText(el, value) {
  if (!el) return;
  if (value === undefined || value === null) {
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
