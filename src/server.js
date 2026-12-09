require('dotenv').config();

const app = require('./app');
const {
    initializeDatabase
} = require('./database/connection');

const PORT = process.env.PORT || 3000;

// تجهيز قاعدة البيانات قبل تشغيل السيرفر
const db = initializeDatabase();

app.locals.db = db;

console.log('Database initialized successfully');

const server = app.listen(PORT, '127.0.0.1', () => {
    console.log('DevPulse is running');
    console.log(`http://localhost:${PORT}`);
});

// إغلاق الاتصال بقاعدة البيانات عند إيقاف السيرفر
process.on('SIGINT', () => {
    server.close(() => {
        db.close();
        process.exit(0);
    });
});
