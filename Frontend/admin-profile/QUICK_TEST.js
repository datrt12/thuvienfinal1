// Quick Test Script - Chạy trong console để kiểm tra
// Paste code này vào DevTools Console (F12) để test

console.log('🧪 LibAdmin Giao Diện - Quick Test');

// Test 1: Kiểm tra API Client
console.group('📡 API Client');
try {
  const token = localStorage.getItem('lib.auth.token');
  const role = localStorage.getItem('lib.auth.role');
  console.log('✅ Token:', token ? 'Có' : 'Không');
  console.log('✅ Role:', role || 'Không có');
} catch (e) {
  console.error('❌ Lỗi API Client:', e.message);
}
console.groupEnd();

// Test 2: Kiểm tra Common.js functions
console.group('🛠️ Common Functions');
try {
  // Check if functions exist
  console.log('✅ initCommonUI: ' + (typeof initCommonUI !== 'undefined' ? 'OK' : 'Missing'));
  console.log('✅ setStatus: ' + (typeof setStatus !== 'undefined' ? 'OK' : 'Missing'));
  console.log('✅ paginate: ' + (typeof paginate !== 'undefined' ? 'OK' : 'Missing'));
  console.log('✅ formatDate: ' + (typeof formatDate !== 'undefined' ? 'OK' : 'Missing'));
} catch (e) {
  console.error('❌ Lỗi Common Functions:', e.message);
}
console.groupEnd();

// Test 3: Kiểm tra DOM Elements
console.group('🎯 DOM Elements');
try {
  const tests = [
    { name: 'Logout buttons', selector: '[data-logout]' },
    { name: 'Modal triggers', selector: '[data-modal-target]' },
    { name: 'Modal close buttons', selector: '[data-modal-close]' },
    { name: 'Tables', selector: 'tbody[id*="body"]' },
    { name: 'Pagination', selector: '[id*="pagination"]' },
    { name: 'Feedback messages', selector: '[data-*-feedback]' }
  ];

  tests.forEach(test => {
    const count = document.querySelectorAll(test.selector).length;
    console.log(`✅ ${test.name}: ${count} found`);
  });
} catch (e) {
  console.error('❌ Lỗi DOM Elements:', e.message);
}
console.groupEnd();

// Test 4: Kiểm tra CSS
console.group('🎨 CSS Loading');
try {
  const stylesheets = document.styleSheets;
  const cssFiles = Array.from(stylesheets)
    .map(sheet => sheet.href)
    .filter(href => href && href.includes('css/'));
  
  console.log('✅ CSS Files loaded:', cssFiles.length);
  cssFiles.forEach(file => {
    console.log('  - ' + file.split('/').pop());
  });
} catch (e) {
  console.error('❌ Lỗi CSS:', e.message);
}
console.groupEnd();

// Test 5: Test API Connection
console.group('🌐 API Connection');
console.log('📍 Testing API endpoints...');
console.log('Chạy đoạn code dưới trong console:');
console.log(`
fetch('http://localhost:3000/books')
  .then(r => r.json())
  .then(data => console.log('✅ Books API OK:', data.length, 'items'))
  .catch(e => console.error('❌ Books API Error:', e.message));

fetch('http://localhost:3000/api/students')
  .then(r => r.json())
  .then(data => console.log('✅ Students API OK:', data.students?.length || 0, 'items'))
  .catch(e => console.error('❌ Students API Error:', e.message));

fetch('http://localhost:3000/borrows')
  .then(r => r.json())
  .then(data => console.log('✅ Borrows API OK:', data.length, 'items'))
  .catch(e => console.error('❌ Borrows API Error:', e.message));
`);
console.groupEnd();

// Test 6: Modal Test
console.group('🔳 Modal Test');
console.log('Chạy để test modal:');
console.log(`
// Open modal
document.getElementById('add-book')?.removeAttribute('hidden');
console.log('✅ Modal opened');

// Close modal
document.getElementById('add-book')?.setAttribute('hidden', '');
console.log('✅ Modal closed');
`);
console.groupEnd();

// Test 7: Form Submission
console.group('📝 Form Test');
console.log('Để test form submission, điền form và click submit');
console.log('Xem Network tab để kiểm tra requests');
console.groupEnd();

console.log('\n✅ Quick Test hoàn tất!\n');

// Utility: Test API endpoint
window.testAPI = async (endpoint) => {
  try {
    const response = await fetch(`http://localhost:3000${endpoint}`);
    const data = await response.json();
    console.log(`✅ ${endpoint}:`, data);
    return data;
  } catch (error) {
    console.error(`❌ ${endpoint}:`, error.message);
  }
};

console.log('💡 Gợi ý: Sử dụng testAPI("/books") để kiểm tra API');
