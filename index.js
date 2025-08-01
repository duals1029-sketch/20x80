// --- index.js: Express 서버 설정 및 라우팅 ---
const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// EJS를 뷰 엔진으로 설정
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 정적 파일(public 폴더) 서빙 설정
app.use(express.static(path.join(__dirname, 'public')));

// JSON 및 URL-encoded 데이터 파싱 미들웨어
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 메인 페이지 라우트
app.get('/', (req, res) => {
    // topics 테이블의 모든 주제 목록을 조회
    db.all('SELECT * FROM topics', [], (err, topics) => {
        if (err) {
            console.error('데이터 조회 오류:', err.message);
            return res.status(500).render('error', { 
                message: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
                error: err.message 
            });
        }
        
        // 조회한 주제 데이터를 EJS 템플릿으로 전달하여 렌더링
        res.render('index', { topics: topics || [] });
    });
});

// 에러 핸들링 미들웨어
app.use((err, req, res, next) => {
    console.error('서버 에러:', err.stack);
    res.status(500).send('서버 내부 오류가 발생했습니다.');
});

// 404 핸들링
app.use((req, res) => {
    res.status(404).send('요청하신 페이지를 찾을 수 없습니다.');
});

// 서버 시작 - 컨테이너 환경을 위해 0.0.0.0에 바인딩
app.listen(PORT, '0.0.0.0', () => {
    console.log(`서버가 http://0.0.0.0:${PORT} 에서 실행 중입니다.`);
});
