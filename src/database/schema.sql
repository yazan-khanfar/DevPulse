
-- المواقع والخدمات اللي بدنا نراقبها
CREATE TABLE IF NOT EXISTS monitors (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    url TEXT NOT NULL UNIQUE,

    interval_seconds INTEGER NOT NULL DEFAULT 60
        CHECK (interval_seconds >= 30),

    timeout_ms INTEGER NOT NULL DEFAULT 5000
        CHECK (timeout_ms BETWEEN 1000 AND 30000),

    is_active INTEGER NOT NULL DEFAULT 1
        CHECK (is_active IN (0, 1)),

    created_at TEXT NOT NULL DEFAULT (
        strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    )
);

-- نتائج عمليات الفحص
CREATE TABLE IF NOT EXISTS checks (
    id INTEGER PRIMARY KEY,
    monitor_id INTEGER NOT NULL,

    status TEXT NOT NULL
        CHECK (status IN ('up', 'down')),

    status_code INTEGER
        CHECK (status_code BETWEEN 100 AND 599),

    response_time_ms INTEGER
        CHECK (response_time_ms >= 0),

    error_message TEXT,

    checked_at TEXT NOT NULL DEFAULT (
        strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    ),

    FOREIGN KEY (monitor_id)
        REFERENCES monitors(id) ON DELETE CASCADE
);

-- سجل الأعطال وفترات توقف الخدمات
CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY,
    monitor_id INTEGER NOT NULL,

    started_at TEXT NOT NULL DEFAULT (
        strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    ),

    resolved_at TEXT
        CHECK (resolved_at >= started_at),

    reason TEXT,

    FOREIGN KEY (monitor_id)
        REFERENCES monitors(id) ON DELETE CASCADE
);

-- تسريع الوصول لنتائج الفحص والأعطال
CREATE INDEX IF NOT EXISTS idx_checks_monitor_date
    ON checks (monitor_id, checked_at DESC);

CREATE INDEX IF NOT EXISTS idx_incidents_monitor_date
    ON incidents (monitor_id, started_at DESC);

-- منع وجود أكثر من عطل مفتوح لنفس الموقع
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_open_incident
    ON incidents (monitor_id)
    WHERE resolved_at IS NULL;
