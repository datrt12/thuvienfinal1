import { apiRequest } from '../../shared/js/apiClient.js';
import { initCommonUI, formatDate, escapeHtml } from './common.js';

// Elements
const statEls = {
  totalBooks: document.querySelector('[data-stat="totalBooks"]'),
  activeReaders: document.querySelector('[data-stat="activeReaders"]'),
  borrowedBooks: document.querySelector('[data-stat="borrowedBooks"]'),
  overdueTickets: document.querySelector('[data-stat="overdueTickets"]')
};

// Init
initCommonUI();
loadDashboard();

// Load dashboard data
async function loadDashboard() {
  try {
    const [dashboardRes, studentsRes] = await Promise.all([
      apiRequest('/borrows/stats/dashboard', { auth: false }),
      apiRequest('/api/students', { auth: false })
    ]);

    const stats = dashboardRes?.data || {
      totalBooks: 0,
      availableBooks: 0,
      borrowedBooks: 0,
      overdueBooks: 0
    };
    
    const students = Array.isArray(studentsRes?.data) ? studentsRes.data : (Array.isArray(studentsRes) ? studentsRes : []);

    updateStats(stats, students);
  } catch (error) {
    console.error('Dashboard load error:', error);
  }
}

// Update stats
function updateStats(stats, students) {
  const totalBooks = stats.totalBooks || 0;
  const activeReaders = students.length;
  const borrowedBooks = stats.borrowedBooks || 0;
  const overdueBooks = stats.overdueBooks || 0;

  setText(statEls.totalBooks, totalBooks);
  setText(statEls.activeReaders, activeReaders);
  setText(statEls.borrowedBooks, borrowedBooks);
  setText(statEls.overdueTickets, overdueBooks);
}

// Helpers
function setText(el, value) {
  if (!el) return;
  el.textContent = value !== null && value !== undefined ? value : '—';
}
