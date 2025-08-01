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

// 편지 쓰기 페이지 라우트
app.get('/write/:topicId', (req, res) => {
    const topicId = req.params.topicId;
    
    // 해당 주제 정보를 조회
    db.get('SELECT * FROM topics WHERE id = ?', [topicId], (err, topic) => {
        if (err) {
            console.error('주제 조회 오류:', err.message);
            return res.status(500).send('서버 오류가 발생했습니다.');
        }
        
        if (!topic) {
            return res.status(404).send('존재하지 않는 주제입니다.');
        }
        
        res.render('write', { topic: topic });
    });
});

// 편지 저장 라우트
app.post('/write/:topicId', (req, res) => {
    const topicId = req.params.topicId;
    const { title, content, generation } = req.body;
    
    if (!title || !content || !generation) {
        return res.status(400).json({ 
            success: false, 
            message: '모든 필드를 입력해주세요.' 
        });
    }
    
    // 편지를 데이터베이스에 저장 (임시로 sender_id는 1로 설정)
    db.run(`INSERT INTO letters (sender_id, topic_id, title, content) VALUES (?, ?, ?, ?)`,
        [1, topicId, title, content], 
        function(err) {
            if (err) {
                console.error('편지 저장 오류:', err.message);
                return res.status(500).json({ 
                    success: false, 
                    message: '편지 저장에 실패했습니다.' 
                });
            }
            
            res.json({ 
                success: true, 
                message: '편지가 성공적으로 전달되었습니다!',
                letterId: this.lastID
            });
        });
});

// 주제별 편지 목록 조회 라우트
app.get('/letters/:topicId', (req, res) => {
    const topicId = req.params.topicId;
    
    // 주제 정보와 해당 주제의 편지들을 조회
    db.get('SELECT * FROM topics WHERE id = ?', [topicId], (err, topic) => {
        if (err || !topic) {
            return res.status(404).send('존재하지 않는 주제입니다.');
        }
        
        db.all('SELECT * FROM letters WHERE topic_id = ? ORDER BY created_at DESC', 
            [topicId], (err, letters) => {
                if (err) {
                    console.error('편지 조회 오류:', err.message);
                    return res.status(500).send('서버 오류가 발생했습니다.');
                }
                
                res.render('letters', { topic: topic, letters: letters || [] });
            });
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
