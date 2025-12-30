/**
 * Book Model Update - Verification Test
 * 
 * Chạy script này để xác nhận cập nhật mô hình sách đã được thực hiện đúng
 * 
 * Sử dụng:
 *   node verify-book-update.js
 */

import fs from 'fs';
import path from 'path';

const checks = [];

function addCheck(name, passed, details = '') {
  checks.push({ name, passed, details });
}

// 1. Check Book.js model
console.log('\n📋 Kiểm tra Book Model...');
try {
  const bookModelPath = './model/Book.js';
  const content = fs.readFileSync(bookModelPath, 'utf8');
  
  const hasNhanDe = content.includes('nhanDe');
  const hasMaTaiLieu = content.includes('maTaiLieu');
  const hasTacGia = content.includes('tacGia');
  const hasChuDe = content.includes('chuDe');
  const hasNoiXuatBan = content.includes('noiXuatBan');
  const hasNamXuatBan = content.includes('namXuatBan');
  const hasDinhDang = content.includes('dinhDang');
  const hasNgonNgu = content.includes('ngonNgu');
  const hasMoTa = content.includes('moTa');
  
  addCheck('nhanDe field', hasNhanDe);
  addCheck('maTaiLieu field', hasMaTaiLieu);
  addCheck('tacGia field', hasTacGia);
  addCheck('chuDe field', hasChuDe);
  addCheck('noiXuatBan field', hasNoiXuatBan);
  addCheck('namXuatBan field', hasNamXuatBan);
  addCheck('dinhDang field', hasDinhDang);
  addCheck('ngonNgu field', hasNgonNgu);
  addCheck('moTa field', hasMoTa);
} catch (error) {
  addCheck('Book.js exists', false, error.message);
}

// 2. Check bookController.js
console.log('📋 Kiểm tra Book Controller...');
try {
  const controllerPath = './controller/bookController.js';
  const content = fs.readFileSync(controllerPath, 'utf8');
  
  const hasGetAllBooks = content.includes('export const getAllBooks');
  const hasCreateBook = content.includes('export const createBook');
  const hasUpdateBook = content.includes('export const updateBook');
  const hasGetCategories = content.includes('export const getCategories');
  const hasGetLocations = content.includes('export const getLocations');
  const hasChuDeInGetAll = content.includes("book.chuDe") && content.includes("getAllBooks");
  const hasChuDeInCategories = content.includes("'chuDe'") && content.includes("getCategories");
  
  addCheck('getAllBooks method exists', hasGetAllBooks);
  addCheck('createBook method exists', hasCreateBook);
  addCheck('updateBook method exists', hasUpdateBook);
  addCheck('getCategories method exists', hasGetCategories);
  addCheck('getLocations method exists', hasGetLocations);
  addCheck('getAllBooks uses chuDe', hasChuDeInGetAll, 'Phải sử dụng chuDe thay vì category');
  addCheck('getCategories uses chuDe', hasChuDeInCategories, 'Phải query distinct chuDe');
} catch (error) {
  addCheck('bookController.js exists', false, error.message);
}

// 3. Check books-new.js
console.log('📋 Kiểm tra Frontend JS...');
try {
  const jsPath = '../Frontend/admin-profile/js/books-new.js';
  const content = fs.readFileSync(jsPath, 'utf8');
  
  const hasApplyFilters = content.includes('function applyFilters');
  const hasRenderTable = content.includes('function renderTable');
  const hasEditBook = content.includes('window.editBook');
  const hasNhanDeInFilter = content.includes('book.nhanDe');
  const hasMaTaiLieuInFilter = content.includes('book.maTaiLieu');
  const hasChuDeInFilter = content.includes("book.chuDe");
  const hasFormMapping = content.includes("formData.get('nhanDe')");
  
  addCheck('applyFilters exists', hasApplyFilters);
  addCheck('renderTable exists', hasRenderTable);
  addCheck('editBook exists', hasEditBook);
  addCheck('applyFilters uses new fields', hasNhanDeInFilter && hasMaTaiLieuInFilter && hasChuDeInFilter);
  addCheck('Form uses new field names', hasFormMapping);
} catch (error) {
  addCheck('books-new.js exists', false, error.message);
}

// 4. Check books.html
console.log('📋 Kiểm tra Frontend HTML...');
try {
  const htmlPath = '../Frontend/admin-profile/books.html';
  const content = fs.readFileSync(htmlPath, 'utf8');
  
  const hasAddForm = content.includes('id="form-add-book"');
  const hasEditForm = content.includes('id="form-edit-book"');
  const hasMaTaiLieuInput = content.includes('name="maTaiLieu"');
  const hasNhanDeInput = content.includes('name="nhanDe"');
  const hasTacGiaInput = content.includes('name="tacGia"');
  const hasChuDeInput = content.includes('name="chuDe"');
  const hasDinhDangSelect = content.includes('name="dinhDang"');
  const hasNoiXuatBanInput = content.includes('name="noiXuatBan"');
  const hasNamXuatBanInput = content.includes('name="namXuatBan"');
  const hasNgonNguInput = content.includes('name="ngonNgu"');
  const hasMoTaInput = content.includes('name="moTa"');
  
  addCheck('Add form exists', hasAddForm);
  addCheck('Edit form exists', hasEditForm);
  addCheck('maTaiLieu input', hasMaTaiLieuInput);
  addCheck('nhanDe input', hasNhanDeInput);
  addCheck('tacGia input', hasTacGiaInput);
  addCheck('chuDe input', hasChuDeInput);
  addCheck('noiXuatBan input', hasNoiXuatBanInput);
  addCheck('namXuatBan input', hasNamXuatBanInput);
  addCheck('dinhDang select', hasDinhDangSelect);
  addCheck('ngonNgu input', hasNgonNguInput);
  addCheck('moTa textarea', hasMoTaInput);
} catch (error) {
  addCheck('books.html exists', false, error.message);
}

// Print results
console.log('\n' + '='.repeat(60));
console.log('📊 KẾT QUẢ KIỂM TRA');
console.log('='.repeat(60));

let passedCount = 0;
let totalCount = 0;

checks.forEach(check => {
  totalCount++;
  const icon = check.passed ? '✅' : '❌';
  const details = check.details ? ` (${check.details})` : '';
  console.log(`${icon} ${check.name}${details}`);
  if (check.passed) passedCount++;
});

console.log('='.repeat(60));
console.log(`\n📈 Tổng kết: ${passedCount}/${totalCount} kiểm tra thành công`);

if (passedCount === totalCount) {
  console.log('\n✨ Tất cả kiểm tra đều THÀNH CÔNG! Hệ thống sẵn sàng.');
  process.exit(0);
} else {
  console.log('\n⚠️  Một số kiểm tra thất bại. Vui lòng kiểm tra lại.');
  process.exit(1);
}
