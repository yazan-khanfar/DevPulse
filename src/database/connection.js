
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');

const defaultPath = path.join(
    __dirname,
    '../../data/devpulse.db'
);

function initializeDatabase(filename = defaultPath) {
    // إنشاء مجلد التخزين إذا ما كان موجود
    if (filename !== ':memory:') {
        fs.mkdirSync(path.dirname(filename), {
            recursive: true
        });
    }

    const db = new DatabaseSync(filename);

    try {
        // تفعيل العلاقات بين الجداول
        db.exec('PRAGMA foreign_keys = ON');

        // قراءة تعريف قاعدة البيانات
        const schema = fs.readFileSync(
            path.join(__dirname, 'schema.sql'),
            'utf8'
        );

        // إنشاء الجداول ضمن عملية واحدة
        db.exec('BEGIN');
        db.exec(schema);
        db.exec('COMMIT');

        return db;
    } catch (error) {
        db.close();
        throw error;
    }
}

module.exports = { initializeDatabase };
