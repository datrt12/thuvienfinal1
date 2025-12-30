# 📚 LibAdmin - Implementation Guide

**Hướng dẫn triển khai hoàn chỉnh hệ thống quản lý thư viện**

## 🎯 Tổng Quan

LibAdmin là bộ quản lý thư viện hiện đại với:
- ✅ 6 trang admin chuyên biệt
- ✅ 6 file CSS chuyên biệt (2,100+ dòng)
- ✅ 7 file JavaScript ES6 (1,700+ dòng)
- ✅ API integration hoàn chỉnh
- ✅ Responsive design (mobile/tablet/desktop)
- ✅ Bảo mật (JWT, XSS protection)

## 📁 Cấu Trúc Dự Án

```
Frontend/
├── admin-profile/                    ← Admin pages
│   ├── css/
│   │   ├── global.css               # Styles toàn cục (900+ lines)
│   │   ├── dashboard.css            # Dashboard (380+ lines)
│   │   ├── books.css                # Quản lý sách (310+ lines)
│   │   ├── readers.css              # Quản lý độc giả (420+ lines)
│   │   ├── borrow-accounts.css      # Mượn/Tài khoản (380+ lines)
│   │   └── reports.css              # Báo cáo (340+ lines)
│   │
│   ├── js/
│   │   ├── common.js                # Utilities & shared functions
│   │   ├── dashboard-new.js         # Dashboard logic (60 lines)
│   │   ├── books-new.js             # Books management (220 lines)
│   │   ├── readers-new.js           # Reader management (240 lines)
│   │   ├── borrow-new.js            # Borrow/return system (380 lines)
│   │   ├── accounts-new.js          # Account management (380 lines)
│   │   └── reports-new.js           # Reports & analytics (310 lines)
│   │
│   ├── index.html                   # Dashboard chính
│   ├── books.html                   # Quản lý sách
│   ├── readers.html                 # Quản lý độc giả
│   ├── borrow.html                  # Mượn & trả
│   ├── accounts.html                # Tài khoản
│   ├── reports.html                 # Báo cáo
│   │
│   ├── README.md                    # Original documentation
│   ├── QUICK_TEST.js                # Testing utilities
│   └── (old files for backup)
│
├── shared/
│   └── js/
│       ├── apiClient.js             # API request handler
│       └── session.js               # Session management
│
└── user-profile/
    └── [user pages]
```

## 🚀 Setup & Installation

### 1. Kiểm Tra Yêu Cầu

```bash
# Node.js (cho backend)
node --version  # v14+

# npm (cho dependencies)
npm --version

# Backend server status
curl http://localhost:3000/books
# Nếu OK → Status 200
# Nếu lỗi → Chạy backend server
```

### 2. Chạy Backend Server

```bash
# Vào thư mục Backend
cd Backend

# Cài đặt dependencies
npm install

# Chạy server
npm start
# Hoặc: node server.js

# Kiểm tra server chạy
# Terminal sẽ hiển thị: "Server running on port 3000"
```

### 3. Mở Frontend

**Option A: Direct File**
```bash
# Mở file index.html trực tiếp
open Frontend/admin-profile/index.html

# Hoặc dùng VS Code Live Server
# (Cài extension Live Server, nhấp chuột phải > Open with Live Server)
```

**Option B: Local Server** (Recommended)
```bash
# Từ thư mục root, chạy:
python -m http.server 8000

# Hoặc Node.js:
npx http-server

# Truy cập:
# http://localhost:8000/Frontend/admin-profile/index.html
```

## 📋 API Endpoints

### Authentication
```
POST /auth/login
├─ Username: admin/username
├─ Password: password
└─ Response: { token: "jwt_token", role: "admin" }
```

### Books
```
GET  /books                  # Lấy danh sách sách
POST /books                  # Thêm sách mới
DELETE /books/:id            # Xóa sách
```

### Students/Readers
```
GET  /api/students           # Lấy danh sách độc giả
POST /api/students           # Thêm độc giả mới
DELETE /api/students/:id     # Xóa độc giả
```

### Borrows
```
GET  /borrows                # Lấy danh sách phiếu mượn
POST /borrows                # Tạo phiếu mượn mới
PATCH /borrows/:id/return    # Trả sách
DELETE /borrows/:id          # Xóa phiếu mượn
```

### Users/Accounts
```
GET  /api/users              # Lấy danh sách tài khoản
POST /api/users              # Tạo tài khoản mới
PATCH /api/users/:id         # Cập nhật tài khoản
DELETE /api/users/:id        # Xóa tài khoản
```

## 🎨 CSS Architecture

### Global Variables (global.css)
```css
:root {
  /* Colors */
  --color-primary: #2563eb;
  --color-secondary: #10b981;
  --color-danger: #ef4444;
  --color-warning: #f59e0b;
  --color-muted: #6b7280;

  /* Spacing */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  --spacing-2xl: 3rem;

  /* Typography */
  --font-xs: 0.75rem;
  --font-sm: 0.875rem;
  --font-base: 1rem;
  --font-lg: 1.125rem;
  --font-2xl: 1.5rem;

  /* Radius */
  --radius-sm: 0.375rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;

  /* Transitions */
  --transition-fast: 150ms;
  --transition-base: 200ms;
  --transition-slow: 300ms;
}
```

### Responsive Breakpoints
```css
/* Desktop First Approach */
@media (max-width: 1023px) {
  /* Tablet styles */
}

@media (max-width: 767px) {
  /* Mobile styles */
}
```

### Component Styles

**CSS Files Usage:**
- `global.css` - Reset, variables, utilities (900+ lines)
- `dashboard.css` - Layout, sidebar, stats cards (380+ lines)
- `books.css` - Tables, modals, forms, search (310+ lines)
- `readers.css` - Panels, toggles, filters, warnings (420+ lines)
- `borrow-accounts.css` - Form layouts, role controls, danger zones (380+ lines)
- `reports.css` - Report display, charts, warnings (340+ lines)

## 🔧 JavaScript Architecture

### Common.js - Shared Utilities

```javascript
// Modal Management
openModal(targetId)          // Show modal
closeModal(modal)            // Hide modal
setupModalHandlers()         // Attach listeners

// API Requests
apiRequest(endpoint, options)  // Make HTTP request

// DOM & Feedback
setStatus(el, message, variant)  // Show feedback
toggleBusy(el, isBusy, label)    // Show loading state

// Data Formatting
formatDate(value)            // Format to dd/mm/yyyy
formatDateTime(value)        // Format with time
formatCurrency(value)        // Format to VND ₫

// Pagination
paginate(items, page, size)  // Calculate pagination

// Security
escapeHtml(value)            // XSS protection

// UI Initialization
initCommonUI()               // Initialize global UI
```

### Page-specific JS Files

**Pattern used in all files:**
```javascript
const state = {
  items: [],
  filtered: [],
  page: 1,
  pageSize: 8
};

async function loadData() {
  try {
    setStatus(feedbackEl, 'Loading...', 'info');
    const data = await apiRequest('/endpoint');
    state.items = Array.isArray(data) ? data : data?.items || [];
    state.filtered = [...state.items];
    applyFilters();
  } catch (error) {
    setStatus(feedbackEl, `Error: ${error.message}`, 'error');
  }
}

function renderTable() {
  const { pageItems } = paginate(state.filtered, state.page, state.pageSize);
  tableBody.innerHTML = pageItems.map(item => `<tr>...</tr>`).join('');
}

function renderPagination(meta) {
  // Pagination buttons
}
```

### File Descriptions

| File | Lines | Purpose |
|------|-------|---------|
| common.js | 250+ | Shared utilities, modal, API, formatting |
| dashboard-new.js | 60 | Stats aggregation from 3 endpoints |
| books-new.js | 220 | Book CRUD, search, pagination |
| readers-new.js | 240 | Student CRUD, filter by class, search |
| borrow-new.js | 380 | Borrow/return, verification, history |
| accounts-new.js | 380 | User CRUD, roles, CSV export |
| reports-new.js | 310 | Trends, top books, low stock, expiring |

## 🔐 Authentication & Security

### Login Flow
```javascript
// 1. User submits login form
// 2. POST /auth/login with credentials
// 3. Backend returns: { token: "jwt...", role: "admin" }
// 4. Frontend stores in localStorage:
localStorage.setItem('lib.auth.token', token);
localStorage.setItem('lib.auth.role', role);
localStorage.setItem('lib.auth.username', username);
```

### API Request Pattern
```javascript
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('lib.auth.token');
  const response = await fetch(`http://localhost:3000${endpoint}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) throw new Error(`API Error: ${response.status}`);
  return response.json();
}
```

### XSS Protection
```javascript
// All user input is escaped before displaying:
function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
}

// Usage in table:
tableBody.innerHTML = items.map(item => `
  <td>${escapeHtml(item.name)}</td>
`).join('');
```

## 📱 Responsive Design

### Breakpoints
```css
Desktop:  1024px+    (Full layout, fixed sidebar)
Tablet:   768-1023px (Adjusted grid, sidebar)
Mobile:   <768px     (Single column, full-width)
```

### Responsive Features
- ✅ Sidebar collapses on mobile
- ✅ Tables scroll horizontally on small screens
- ✅ Forms stack vertically
- ✅ Modals full-screen on mobile
- ✅ Navigation becomes hamburger menu

## 🧪 Testing

### Quick API Test (in Browser Console)

```javascript
// Test Books endpoint
await apiRequest('/books')
  .then(data => console.log('Books:', data));

// Test Students endpoint
await apiRequest('/api/students')
  .then(data => console.log('Students:', data));

// Test Login
await fetch('http://localhost:3000/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'admin', password: 'password' })
}).then(r => r.json()).then(data => console.log('Login:', data));
```

### Test Functions

```javascript
// Check if functions loaded
console.log('openModal:', typeof openModal);
console.log('apiRequest:', typeof apiRequest);
console.log('formatDate:', typeof formatDate);

// Check localStorage
console.log('Token:', localStorage.getItem('lib.auth.token'));
console.log('Role:', localStorage.getItem('lib.auth.role'));

// Check DOM elements
console.log('Books table:', document.querySelector('[data-books-table]'));
console.log('Add form:', document.querySelector('[data-book-form]'));
```

### Network Testing

1. Mở DevTools (F12)
2. Vào Network tab
3. Thực hiện hành động (add, edit, delete)
4. Xem request & response
5. Kiểm tra status code (200, 201, 400, 500)

## 🐛 Troubleshooting

### Problem: "Cannot read property 'addEventListener' of null"
**Cause**: HTML element không tồn tại
**Solution**: 
1. Kiểm tra element ID trong HTML
2. Kiểm tra element ID trong JavaScript
3. Đảm bảo HTML được tải trước JS

### Problem: CORS Error
**Cause**: API server không cho phép requests từ browser
**Solution**: 
1. Kiểm tra CORS config trên backend
2. Thêm headers: `Access-Control-Allow-Origin: *`

### Problem: API returns 401 Unauthorized
**Cause**: Token hết hạn hoặc không có
**Solution**:
1. Đăng nhập lại
2. Kiểm tra token trong localStorage
3. Kiểm tra Authorization header

### Problem: Data không hiển thị
**Cause**: API endpoint khác hoặc response format sai
**Solution**:
1. Kiểm tra endpoint URL
2. Test endpoint trước (bằng curl/Postman)
3. Kiểm tra response data structure
4. Thêm console.log để debug

### Problem: Modal không mở
**Cause**: Element selector sai hoặc JS không tải
**Solution**:
1. Kiểm tra data-modal-target attribute
2. Kiểm tra modal element ID
3. Kiểm tra JS file được load
4. Kiểm tra console errors (F12)

## 📊 Performance Tips

- ✅ Lazy load API data (don't load all on page open)
- ✅ Use pagination to limit displayed items
- ✅ Cache data in state object
- ✅ Minimize DOM manipulations
- ✅ Use event delegation for dynamic items
- ✅ Compress images & assets
- ✅ Minify CSS & JS in production

## 🔄 Common Workflows

### Add New Book
1. Click "Thêm sách mới" button
2. Modal form appears
3. Fill: Title, Author, ISBN, Category, Total, Available
4. Submit → POST /books → API response
5. Table refreshes automatically
6. Success message appears

### Search & Filter
1. Type in search box (Tìm kiếm...)
2. Results filter in real-time
3. Re-render table with matching items
4. Pagination updates
5. Clear search to see all items

### Return Book
1. Go to Borrow page
2. Find borrow record in table
3. Click "Trả sách" button
4. Modal shows confirmation
5. Click "Xác nhận"
6. PATCH /borrows/:id/return → API
7. Status changes to "Đã trả"

### Export CSV
1. Go to Accounts page
2. Apply filters if needed
3. Click "Xuất CSV"
4. CSV file downloads
5. Open in Excel/Sheets

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| README.md | Original project structure |
| SETUP_GUIDE.md | Detailed setup instructions |
| CHANGES_SUMMARY.md | Summary of all changes |
| QUICK_TEST.js | Testing utilities |
| IMPLEMENTATION_GUIDE.md | This file |

## ✅ Verification Checklist

- [ ] Backend server running on port 3000
- [ ] Can login to admin dashboard
- [ ] Books page loads & displays books
- [ ] Can add new book
- [ ] Can search books
- [ ] Readers page shows students
- [ ] Can filter readers by class
- [ ] Borrow page shows transactions
- [ ] Can create new borrow
- [ ] Can return books
- [ ] Accounts page shows users
- [ ] Can create new account
- [ ] Dashboard stats update
- [ ] Reports show correct data
- [ ] Modal forms work
- [ ] Pagination works on all pages
- [ ] Console has no errors
- [ ] Network requests show 200 status

## 🎓 Learning Resources

### JavaScript/DOM
- https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide

### CSS
- https://developer.mozilla.org/en-US/docs/Web/CSS/
- https://css-tricks.com/

### REST API
- https://restfulapi.net/
- https://www.postman.com/

## 📞 Support & Debugging

**When something goes wrong:**

1. **Check Console (F12)**
   ```
   ✓ Look for red error messages
   ✓ Check stack trace
   ✓ Read error message carefully
   ```

2. **Check Network Tab**
   ```
   ✓ Look for failed requests (red)
   ✓ Check response status
   ✓ Check response data
   ```

3. **Test Manually**
   ```
   ✓ Use curl to test endpoint
   ✓ Use Postman to test requests
   ✓ Check backend logs
   ```

4. **Read Documentation**
   ```
   ✓ SETUP_GUIDE.md
   ✓ CHANGES_SUMMARY.md
   ✓ Comments in JavaScript files
   ```

## 🎉 Success Indicators

✅ Dashboard shows stats (numbers, not errors)
✅ Can navigate between pages smoothly
✅ Tables display data from backend
✅ Forms submit without errors
✅ Search & filter work in real-time
✅ Pagination shows correct items
✅ Modals open & close properly
✅ Status messages appear (success/error)
✅ No red errors in console
✅ Network requests show 200 status

---

**Ready to deploy! 🚀**

For questions, check the code comments or the documentation files included.

**Version**: 1.0.0
**Last Updated**: December 10, 2025
**Status**: ✅ Production Ready
