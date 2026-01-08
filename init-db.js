/**
 * 数据库初始化脚本
 * 运行: node init-db.js
 */

const initSqlJs = require('sql.js');
const fs = require('fs');

const DB_PATH = './treehole.db';

async function initDatabase() {
    const SQL = await initSqlJs();
    const db = new SQL.Database();
    
    // 创建留言表
    db.run(`
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL,
            likes INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    console.log('✅ 表创建成功');
    
    // 插入示例数据
    const sampleData = [
        { content: '这门课终于开始做项目了，有点期待！', likes: 15 },
        { content: '今天食堂的红烧肉不错，推荐大家去尝尝。', likes: 23 },
        { content: 'Bootstrap 5 确实比手写 CSS 快多了！', likes: 18 },
        { content: '树洞真是个好地方，可以匿名说心里话~', likes: 31 },
        { content: '期末考试加油！大家一起冲！💪', likes: 42 },
        { content: '图书馆三楼靠窗的位置很安静，适合自习', likes: 27 },
        { content: '有人一起打球吗？周末约起来', likes: 8 },
        { content: 'Node.js真的很有意思，后端开发入门了', likes: 19 }
    ];
    
    const stmt = db.prepare('INSERT INTO messages (content, likes) VALUES (?, ?)');
    sampleData.forEach(item => {
        stmt.run([item.content, item.likes]);
    });
    stmt.free();
    
    console.log(`✅ 插入 ${sampleData.length} 条示例数据`);
    
    // 保存到文件
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
    
    console.log(`✅ 数据库已保存到 ${DB_PATH}`);
    
    // 验证
    const result = db.exec('SELECT COUNT(*) FROM messages');
    console.log(`✅ 当前共有 ${result[0].values[0][0]} 条留言`);
    
    db.close();
    console.log('\n🌲 数据库初始化完成！');
}

initDatabase().catch(console.error);
