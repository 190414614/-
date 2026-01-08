/**
 * 树洞V2.0 后端服务器
 * Node.js + Express + sql.js (纯JS SQLite)
 */

const express = require('express');
const initSqlJs = require('sql.js');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const DB_PATH = './treehole.db';

let db;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
// 本地引用 node_modules 中的库
app.use('/lib', express.static(path.join(__dirname, 'node_modules')));

// 初始化数据库
async function initDatabase() {
    const SQL = await initSqlJs();
    
    // 尝试加载已有数据库
    if (fs.existsSync(DB_PATH)) {
        const buffer = fs.readFileSync(DB_PATH);
        db = new SQL.Database(buffer);
    } else {
        db = new SQL.Database();
    }
    
    // 创建表
    db.run(`
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL,
            likes INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // 插入示例数据（如果表为空）
    const result = db.exec('SELECT COUNT(*) as count FROM messages');
    const count = result[0]?.values[0][0] || 0;
    
    if (count === 0) {
        db.run("INSERT INTO messages (content, likes) VALUES ('这门课终于开始做项目了，有点期待！', 5)");
        db.run("INSERT INTO messages (content, likes) VALUES ('今天食堂的红烧肉不错，推荐大家去尝尝。', 12)");
        db.run("INSERT INTO messages (content, likes) VALUES ('Bootstrap 5 确实比手写 CSS 快多了！', 8)");
        db.run("INSERT INTO messages (content, likes) VALUES ('树洞真是个好地方，可以匿名说心里话~', 3)");
        saveDatabase();
    }
    
    console.log('✅ 数据库初始化完成');
}

// 保存数据库到文件
function saveDatabase() {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
}

// API路由

// 获取所有留言
app.get('/api/messages', (req, res) => {
    try {
        const result = db.exec(`
            SELECT id, content, likes, 
                   datetime(created_at, 'localtime') as time 
            FROM messages 
            ORDER BY created_at DESC
        `);
        
        const messages = result[0]?.values.map(row => ({
            id: row[0],
            content: row[1],
            likes: row[2],
            time: row[3]
        })) || [];
        
        res.json({ success: true, data: messages });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 发布新留言
app.post('/api/messages', (req, res) => {
    try {
        const { content } = req.body;
        if (!content || content.trim().length === 0) {
            return res.status(400).json({ success: false, error: '内容不能为空' });
        }
        if (content.length > 200) {
            return res.status(400).json({ success: false, error: '内容不能超过200字' });
        }
        
        db.run('INSERT INTO messages (content) VALUES (?)', [content.trim()]);
        saveDatabase();
        
        // 获取新插入的记录
        const result = db.exec('SELECT id, content, likes, datetime(created_at, "localtime") as time FROM messages ORDER BY id DESC LIMIT 1');
        const row = result[0]?.values[0];
        const newMsg = {
            id: row[0],
            content: row[1],
            likes: row[2],
            time: row[3]
        };
        
        res.json({ success: true, data: newMsg });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 点赞功能
app.post('/api/messages/:id/like', (req, res) => {
    try {
        const { id } = req.params;
        
        // 检查留言是否存在
        const check = db.exec('SELECT * FROM messages WHERE id = ?', [id]);
        if (!check[0]?.values.length) {
            return res.status(404).json({ success: false, error: '留言不存在' });
        }
        
        db.run('UPDATE messages SET likes = likes + 1 WHERE id = ?', [id]);
        saveDatabase();
        
        const result = db.exec('SELECT likes FROM messages WHERE id = ?', [id]);
        const likes = result[0]?.values[0][0];
        
        res.json({ success: true, likes });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 删除留言
app.delete('/api/messages/:id', (req, res) => {
    try {
        const { id } = req.params;
        
        // 检查留言是否存在
        const check = db.exec('SELECT * FROM messages WHERE id = ?', [id]);
        if (!check[0]?.values.length) {
            return res.status(404).json({ success: false, error: '留言不存在' });
        }
        
        db.run('DELETE FROM messages WHERE id = ?', [id]);
        saveDatabase();
        
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 启动服务器
initDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`🌲 树洞服务器已启动: http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('数据库初始化失败:', err);
    process.exit(1);
});
