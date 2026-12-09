const express = require("express");
const helmet = require("helmet");
const app = express();
const path = require('node:path');

app.get("/api/monitors", (req, res) => {
  const db = req.app.locals.db;

  const statement = db.prepare("SELECT * FROM monitors");
  const monitors = statement.all();
  res.status(200).json(monitors);
});

app.use(express.static(
    path.join(__dirname , '../public')
));
//Middleware
app.use((req, res, next) => {
  console.log(req.method);
  console.log(req.url);
  next();
});

// إعدادات الحماية وقراءة البيانات القادمة من الطلبات
app.use(helmet());
app.use(express.json({ limit: "100kb" }));

// مسار رئيسي للتأكد إن السيرفر شغال
app.get("/", (req, res) => {
  res.json({
    name: "DevPulse",
    version: "1.0.0",
    message: "DevPulse API is running",
  });
});

// مسار لفحص حالة النظام
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.post("/api/monitors", (req, res) => {
  const { name, url } = req.body ?? {};
  // التحقق من نوع البيانات
  if (typeof name !== "string" || typeof url !== "string") {
    return res.status(400).json({
      error: "Name and URL must be strings",
    });
  }
  // إزالة المسافات الزائدة
  const cleanName = name.trim();
  const cleanUrl = url.trim();

  // التحقق من الحقول الفارغة
  if (!cleanName || !cleanUrl) {
    return res.status(400).json({
      error: "Name and URL are required",
    });
  }

  // التحقق من صحة الرابط
  try {
    const parsedUrl = new URL(cleanUrl);

    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      return res.status(400).json({
        error: "Only HTTP and HTTPS are allowed",
      });
    }

    if (parsedUrl.username || parsedUrl.password) {
      return res.status(400).json({
        error: "URL credentials are not allowed",
      });
    }
  } catch {
    return res.status(400).json({
      error: "Invalid URL",
    });
  }

const db = req.app.locals.db;
// تجهيز استعلام إضافة الموقع
const statement = db.prepare(`
    INSERT INTO monitors (name, url)
    VALUES (?, ?)
    ON CONFLICT(url) DO NOTHING
`);
const result = statement.run(cleanName, cleanUrl);
// التأكد إن الرابط مش موجود مسبقاً
if (result.changes === 0 ){
    return res.status(409).json({
        error: 'URL already exists'
    });
}
  // جلب بيانات الموقع بعد إضافته
const monitor = db.prepare (`
    SELECT * FROM monitors
    WHERE id =?
    `).get(result.lastInsertRowid);
    return res.status(201).json(monitor);

});




app.delete('/api/monitors/:id', (req, res) => {

    const id = Number(req.params.id);

    // التأكد من صحة معرّف الموقع
    if (!Number.isSafeInteger(id) || id <= 0) {

        return res.status(400).json({
            error: 'Invalid monitor ID'
        });

    }

    const db = req.app.locals.db;

    // حذف الموقع المطلوب
    const statement = db.prepare(`
        DELETE FROM monitors
        WHERE id = ?
    `);

    const result = statement.run(id);

    // التأكد إن الموقع موجود
    if (result.changes === 0) {

        return res.status(404).json({
            error: 'Monitor not found'
        });

    }

    return res.status(204).end();

});





// التعامل مع المسارات غير الموجودة
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

module.exports = app;
