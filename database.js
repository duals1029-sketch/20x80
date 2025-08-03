// --- database.js: 데이터베이스 설정 및 초기화 ---
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./project_20x80.db', (err) => {
    if (err) {
        console.error('데이터베이스 연결 오류:', err.message);
    } else {
        console.log('SQLite 데이터베이스에 연결되었습니다.');
        
        // users 테이블 생성 (비밀번호는 해시 값 저장)
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            generation TEXT NOT NULL,
            name TEXT,
            age TEXT,
            phone TEXT,
            birthdate TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) { console.error('users 테이블 생성 오류:', err.message); }
        });

        // topics 테이블 생성 및 초기 데이터 추가
        db.run(`CREATE TABLE IF NOT EXISTS topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL
        )`, (err) => {
            if (err) {
                console.error('topics 테이블 생성 오류:', err.message);
            } else {
                db.get(`SELECT COUNT(*) as count FROM topics`, (err, row) => {
                    if (row && row.count === 0) {
                        const stmt = db.prepare(`INSERT INTO topics (title, description) VALUES (?, ?)`);
                        stmt.run('내가 어렸을 때 가장 좋아했던 놀이', '어르신들과 젊은 세대 모두 어린 시절의 추억을 공유하는 주제입니다.');
                        stmt.run('스마트폰 없이 보낸 하루', '디지털 기기가 없던 시절의 삶에 대해 이야기합니다.');
                        stmt.run('나에게 힘이 되어준 한마디', '서로에게 위로와 격려가 될 수 있는 이야기를 나눠보세요.');
                        stmt.finalize();
                        console.log('샘플 주제 데이터가 추가되었습니다.');
                    }
                });
            }
        });
        
        // letters 테이블 생성
        db.run(`CREATE TABLE IF NOT EXISTS letters (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sender_id INTEGER NOT NULL,
            receiver_id INTEGER,
            topic_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            is_read INTEGER DEFAULT 0,
            stationery_type TEXT DEFAULT 'classic',
            voice_enabled INTEGER DEFAULT 0,
            voice_type TEXT,
            has_photo INTEGER DEFAULT 0,
            photo_path TEXT,
            is_offline INTEGER DEFAULT 0,
            content_filtered INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (sender_id) REFERENCES users(id),
            FOREIGN KEY (receiver_id) REFERENCES users(id),
            FOREIGN KEY (topic_id) REFERENCES topics(id)
        )`, (err) => {
            if (err) { console.error('letters 테이블 생성 오류:', err.message); }
        });
    }
});

// 외부에서 db 객체를 사용할 수 있도록 export
module.exports = db;
