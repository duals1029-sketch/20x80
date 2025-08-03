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

// 로그인/회원가입 페이지 라우트
app.get('/auth', (req, res) => {
    res.render('auth');
});

// 회원가입 API
app.post('/api/register', (req, res) => {
    const { name, phone, password, birthdate, age, generation } = req.body;
    
    if (!name || !phone || !password || !birthdate || !generation) {
        return res.status(400).json({ 
            success: false, 
            message: '모든 필드를 입력해주세요.' 
        });
    }
    
    // 전화번호 중복 확인
    db.get('SELECT * FROM users WHERE username = ?', [phone], (err, existingUser) => {
        if (err) {
            console.error('사용자 조회 오류:', err.message);
            return res.status(500).json({ 
                success: false, 
                message: '서버 오류가 발생했습니다.' 
            });
        }
        
        if (existingUser) {
            return res.status(400).json({ 
                success: false, 
                message: '이미 등록된 전화번호입니다.' 
            });
        }
        
        // 간단한 비밀번호 해싱 (실제로는 bcrypt 사용 권장)
        const hashedPassword = Buffer.from(password).toString('base64');
        
        // 새 사용자 등록
        db.run(`INSERT INTO users (username, password_hash, generation, name, age, phone, birthdate) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [phone, hashedPassword, generation, name, age, phone, birthdate], 
            function(err) {
                if (err) {
                    console.error('사용자 등록 오류:', err.message);
                    return res.status(500).json({ 
                        success: false, 
                        message: '회원가입에 실패했습니다.' 
                    });
                }
                
                res.json({ 
                    success: true, 
                    message: '회원가입이 완료되었습니다!',
                    userId: this.lastID
                });
            });
    });
});

// 로그인 API
app.post('/api/login', (req, res) => {
    const { phone, password } = req.body;
    
    if (!phone || !password) {
        return res.status(400).json({ 
            success: false, 
            message: '전화번호와 비밀번호를 입력해주세요.' 
        });
    }
    
    // 사용자 조회
    db.get('SELECT * FROM users WHERE username = ?', [phone], (err, user) => {
        if (err) {
            console.error('로그인 오류:', err.message);
            return res.status(500).json({ 
                success: false, 
                message: '서버 오류가 발생했습니다.' 
            });
        }
        
        if (!user) {
            return res.status(401).json({ 
                success: false, 
                message: '등록되지 않은 전화번호입니다.' 
            });
        }
        
        // 비밀번호 확인 (간단한 방식, 실제로는 bcrypt 사용 권장)
        const storedPassword = Buffer.from(user.password_hash, 'base64').toString();
        
        if (password !== storedPassword) {
            return res.status(401).json({ 
                success: false, 
                message: '비밀번호가 일치하지 않습니다.' 
            });
        }
        
        res.json({ 
            success: true, 
            message: '로그인되었습니다!',
            user: {
                id: user.id,
                name: user.name,
                phone: user.phone,
                generation: user.generation
            }
        });
    });
});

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
    const { 
        title, 
        content, 
        generation, 
        stationeryType = 'classic',
        voiceEnabled = 0,
        voiceType = null,
        hasPhoto = 0,
        photoPath = null,
        isOffline = 0
    } = req.body;
    
    if (!title || !content || !generation) {
        return res.status(400).json({ 
            success: false, 
            message: '모든 필드를 입력해주세요.' 
        });
    }

    // 언어 필터링 검사
    const inappropriatePatterns = [
        /\d{2,3}-\d{3,4}-\d{4}/, // 전화번호
        /\d{5}-\d{3}/, // 우편번호
        /(만나|만남|데이트|연애)/i, // 만남 관련
        /(주소|집|댁|거주지)/i, // 주소 관련
        /(성적|섹스|몸|은밀)/i, // 성적 콘텐츠
        /(돈|금액|계좌|송금)/i // 금전 관련
    ];
    
    let contentFiltered = 0;
    for (let pattern of inappropriatePatterns) {
        if (pattern.test(title) || pattern.test(content)) {
            contentFiltered = 1;
            break;
        }
    }
    
    // 편지를 데이터베이스에 저장 (임시로 sender_id는 1로 설정)
    db.run(`INSERT INTO letters (
        sender_id, topic_id, title, content, stationery_type, 
        voice_enabled, voice_type, has_photo, photo_path, 
        is_offline, content_filtered
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            1, topicId, title, content, stationeryType,
            voiceEnabled, voiceType, hasPhoto, photoPath,
            isOffline, contentFiltered
        ], 
        function(err) {
            if (err) {
                console.error('편지 저장 오류:', err.message);
                return res.status(500).json({ 
                    success: false, 
                    message: '편지 저장에 실패했습니다.' 
                });
            }
            
            let message = '편지가 성공적으로 전달되었습니다!';
            if (contentFiltered) {
                message += ' (내용 검토가 필요한 부분이 있어 검수 후 전달됩니다)';
            }
            
            res.json({ 
                success: true, 
                message: message,
                letterId: this.lastID,
                contentFiltered: contentFiltered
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
