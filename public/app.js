/**
 * 树洞V2.0 前端逻辑
 * 连接后端API，支持点赞功能
 */

const API_BASE = '/api';

// DOM元素
const msgInput = document.getElementById('msgInput');
const sendBtn = document.getElementById('sendBtn');
const msgList = document.getElementById('msgList');
const charCount = document.getElementById('charCount');
const loadingSpinner = document.getElementById('loadingSpinner');

// 存储已点赞的消息ID（使用localStorage持久化）
let likedMessages = JSON.parse(localStorage.getItem('likedMessages') || '[]');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadMessages();
    setupEventListeners();
    updateOnlineStatus();
});

// 设置事件监听
function setupEventListeners() {
    // 发送按钮
    sendBtn.addEventListener('click', sendMessage);
    
    // 回车发送（Ctrl+Enter）
    msgInput.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // 字数统计
    msgInput.addEventListener('input', updateCharCount);
}

// 加载留言列表
async function loadMessages() {
    try {
        const response = await fetch(`${API_BASE}/messages`);
        const result = await response.json();
        
        if (result.success) {
            renderMessages(result.data);
        } else {
            showToast('加载失败: ' + result.error, 'error');
        }
    } catch (err) {
        console.error('加载失败:', err);
        showToast('网络错误，请检查服务器是否启动', 'error');
        msgList.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-wifi-off"></i>
                <p>无法连接服务器</p>
                <small>请确保已运行 npm start</small>
            </div>
        `;
    }
}

// 渲染留言列表
function renderMessages(messages) {
    if (messages.length === 0) {
        msgList.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-chat-square-heart"></i>
                <p>还没有留言</p>
                <small>来发布第一条树洞吧~</small>
            </div>
        `;
        return;
    }
    
    msgList.innerHTML = messages.map(msg => createMessageCard(msg)).join('');
}

// 创建留言卡片HTML
function createMessageCard(msg) {
    const isLiked = likedMessages.includes(msg.id);
    const likedClass = isLiked ? 'liked' : '';
    const heartIcon = isLiked ? 'bi-heart-fill' : 'bi-heart';
    
    return `
        <div class="msg-card" data-id="${msg.id}">
            <div class="card-body">
                <p class="msg-content">${escapeHtml(msg.content)}</p>
                <div class="msg-footer">
                    <span class="msg-time">
                        <i class="bi bi-clock"></i>${formatTime(msg.time)}
                    </span>
                    <div class="d-flex align-items-center gap-2">
                        <button class="btn-like ${likedClass}" onclick="toggleLike(${msg.id}, this)" ${isLiked ? 'disabled' : ''}>
                            <i class="bi ${heartIcon}"></i>
                            <span>${msg.likes}</span>
                        </button>
                        <button class="btn-delete" onclick="deleteMessage(${msg.id})" title="删除">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// 发送留言
async function sendMessage() {
    const content = msgInput.value.trim();
    
    if (!content) {
        showToast('请输入内容后再发送~', 'error');
        msgInput.focus();
        return;
    }
    
    // 禁用按钮，显示加载状态
    const originalHTML = sendBtn.innerHTML;
    sendBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>发送中';
    sendBtn.disabled = true;
    
    try {
        const response = await fetch(`${API_BASE}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content })
        });
        
        const result = await response.json();
        
        if (result.success) {
            msgInput.value = '';
            updateCharCount();
            showToast('发送成功！', 'success');
            loadMessages(); // 重新加载列表
        } else {
            showToast('发送失败: ' + result.error, 'error');
        }
    } catch (err) {
        console.error('发送失败:', err);
        showToast('网络错误，请稍后重试', 'error');
    } finally {
        sendBtn.innerHTML = originalHTML;
        sendBtn.disabled = false;
    }
}

// 点赞功能
async function toggleLike(id, btn) {
    if (likedMessages.includes(id)) {
        showToast('你已经点过赞了~', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/messages/${id}/like`, {
            method: 'POST'
        });
        
        const result = await response.json();
        
        if (result.success) {
            // 更新UI
            btn.classList.add('liked');
            btn.disabled = true;
            btn.querySelector('i').className = 'bi bi-heart-fill';
            btn.querySelector('span').textContent = result.likes;
            
            // 保存到本地
            likedMessages.push(id);
            localStorage.setItem('likedMessages', JSON.stringify(likedMessages));
            
            showToast('点赞成功 ❤️', 'success');
        } else {
            showToast('点赞失败', 'error');
        }
    } catch (err) {
        console.error('点赞失败:', err);
        showToast('网络错误', 'error');
    }
}

// 删除留言
async function deleteMessage(id) {
    if (!confirm('确定要删除这条树洞吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/messages/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            // 动画删除
            const card = document.querySelector(`.msg-card[data-id="${id}"]`);
            if (card) {
                card.style.transform = 'translateX(100%)';
                card.style.opacity = '0';
                setTimeout(() => loadMessages(), 300);
            }
            showToast('删除成功', 'success');
        } else {
            showToast('删除失败: ' + result.error, 'error');
        }
    } catch (err) {
        console.error('删除失败:', err);
        showToast('网络错误', 'error');
    }
}

// 更新字数统计
function updateCharCount() {
    const len = msgInput.value.length;
    charCount.textContent = `${len}/200`;
    
    if (len >= 180) {
        charCount.classList.add('warning');
    } else {
        charCount.classList.remove('warning');
    }
}

// 格式化时间
function formatTime(timeStr) {
    if (!timeStr) return '';
    // 简化显示
    return timeStr.replace(/-/g, '/');
}

// XSS防护
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Toast提示（兼容无Bootstrap情况）
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastBody = document.getElementById('toastBody');
    
    toast.className = `toast align-items-center border-0 ${type}`;
    toastBody.textContent = message;
    
    // 检查 Bootstrap 是否加载
    if (typeof bootstrap !== 'undefined') {
        const bsToast = new bootstrap.Toast(toast, { delay: 2500 });
        bsToast.show();
    } else {
        // 降级方案：使用简单的显示/隐藏
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
    }
}

// 模拟在线状态
function updateOnlineStatus() {
    const onlineCount = document.getElementById('onlineCount');
    const count = Math.floor(Math.random() * 10) + 5;
    onlineCount.textContent = `${count}人在线`;
}

// 暴露全局函数
window.toggleLike = toggleLike;
window.deleteMessage = deleteMessage;
