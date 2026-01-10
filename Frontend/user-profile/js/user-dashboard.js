/**
 * USER DASHBOARD JAVASCRIPT - User Profile
 * Handles user dashboard functionality
 */

const API_BASE_URL = 'http://localhost:3000';
let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
  initializeDashboard();
});

function initializeDashboard() {
  checkAuthStatus();
  loadUserData();
  loadUserStats();
  loadCurrentBorrows();
  setupEventListeners();
}

function checkAuthStatus() {
  const token = localStorage.getItem('lib.auth.token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }
}

function loadUserData() {
  const user = JSON.parse(localStorage.getItem('lib.auth.user') || 'null');
  if (user) {
    currentUser = user;
    updateUserInfo(user);
  }
}

function updateUserInfo(user) {
  document.getElementById('user-name').textContent = user.username || 'Người dùng';
  document.getElementById('user-fullname').textContent = user.fullName || 'Chưa cập nhật';
  document.getElementById('user-email').textContent = user.email || 'N/A';
  document.getElementById('user-student-id').textContent = user.studentId || 'N/A';
  document.getElementById('user-role').textContent = user.role === 'admin' ? 'Quản trị viên' : 'Người dùng';
}

async function loadUserStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/borrows/stats/dashboard`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('lib.auth.token')}`
      }
    });
    
    if (response.ok) {
      const stats = await response.json();
      updateStatsDisplay(stats);
    }
  } catch (error) {
    console.error('Failed to load user stats:', error);
  }
}

function updateStatsDisplay(stats) {
  document.getElementById('borrowed-count').textContent = stats.currentBorrows || 0;
  document.getElementById('returned-count').textContent = stats.totalReturned || 0;
  document.getElementById('overdue-count').textContent = stats.overdueBooks || 0;
  document.getElementById('total-borrowed').textContent = stats.totalBorrowed || 0;
}

async function loadCurrentBorrows() {
  showLoading(true);
  try {
    const response = await fetch(`${API_BASE_URL}/borrows?status=active`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('lib.auth.token')}`
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      renderCurrentBorrows(data.data || []);
    }
  } catch (error) {
    console.error('Failed to load current borrows:', error);
    showError('Không thể tải danh sách sách đang mượn');
  } finally {
    showLoading(false);
  }
}

function renderCurrentBorrows(borrows) {
  const container = document.getElementById('borrows-list');
  
  if (!borrows.length) {
    showEmpty();
    return;
  }
  
  hideEmpty();
  container.innerHTML = borrows.map(borrow => createBorrowItem(borrow)).join('');
}

function createBorrowItem(borrow) {
  const borrowDate = new Date(borrow.borrowDate).toLocaleDateString('vi-VN');
  const dueDate = new Date(borrow.dueDate).toLocaleDateString('vi-VN');
  const isOverdue = new Date() > new Date(borrow.dueDate);
  
  return `
    <div class="borrow-item">
      <div class="borrow-cover">
        ${borrow.bookId?.hinhAnh ? 
          `<img src="${borrow.bookId.hinhAnh}" alt="${borrow.bookId.nhanDe}" />` :
          `<div class="borrow-cover-placeholder">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
          </div>`
        }
      </div>
      <div class="borrow-info">
        <h3 class="borrow-title">${borrow.bookId?.nhanDe || 'Sách không xác định'}</h3>
        <div class="borrow-meta">
          <span>Ngày mượn: ${borrowDate}</span>
          <span>Hạn trả: ${dueDate}</span>
        </div>
      </div>
      <div class="borrow-status ${isOverdue ? 'overdue' : 'active'}">
        ${isOverdue ? 'Quá hạn' : 'Đang mượn'}
      </div>
    </div>
  `;
}

function setupEventListeners() {
  // Logout button
  document.querySelector('[data-logout]')?.addEventListener('click', function() {
    localStorage.removeItem('lib.auth.token');
    localStorage.removeItem('lib.auth.role');
    localStorage.removeItem('lib.auth.user');
    window.location.href = 'login.html';
  });
  
  // Refresh button
  document.querySelector('[data-action="refresh"]')?.addEventListener('click', loadCurrentBorrows);
  
  // View history action
  document.querySelector('[data-action="view-history"]')?.addEventListener('click', function() {
    // TODO: Implement history view
    alert('Tính năng lịch sử sẽ được triển khai sớm!');
  });
  
  // Edit profile action
  document.querySelector('[data-action="edit-profile"]')?.addEventListener('click', function() {
    // TODO: Implement profile edit
    alert('Tính năng chỉnh sửa thông tin sẽ được triển khai sớm!');
  });
}

function showLoading(show) {
  document.getElementById('loading').style.display = show ? 'flex' : 'none';
}

function showEmpty() {
  document.getElementById('empty').style.display = 'flex';
  document.getElementById('borrows-list').innerHTML = '';
}

function hideEmpty() {
  document.getElementById('empty').style.display = 'none';
}

function showError(message) {
  alert(message); // Replace with better notification system
}
