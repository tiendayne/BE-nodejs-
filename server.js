require('dotenv').config(); 
const app = require('./src/app');
const db = require('./src/config/db');

const PORT = process.env.PORT || 3000;

async function initDatabase() {
  console.log("⏳ Đang kiểm tra và kết nối database PostgreSQL...");
  const exists = await db.schema.hasTable('users');

  if (!exists) {
    console.log("Bảng 'users' chưa tồn tại. Đang tiến hành tạo bảng...");
    await db.schema.createTable('users', (table) => {
      table.increments('id').primary();
      table.string('username').notNullable().unique();
      table.string('password').notNullable();
      table.string('security_question').notNullable();
      table.string('security_answer').notNullable();
      table.timestamps(true, true);
    });
    console.log(" Đã tạo bảng 'users' thành công!");
  } else {
    console.log(" Kết nối PostgreSQL thành công! Bảng 'users' đã sẵn sàng.");
  }
}

async function startServer() {
  try {
    await initDatabase();
    
    app.listen(PORT, () => {
      console.log(`=================================`);
      console.log(`🚀 Server đang chạy thành công tại port: ${PORT}`);
      console.log(`=================================`);
    });
  } catch (error) {
    console.error(' Thất bại: Không thể kết nối hoặc khởi tạo database:', error.message);
    process.exit(1);
  }
}

// Chạy ứng dụng
console.log("=== KHỞI ĐỘNG HỆ THỐNG ===");
startServer();
