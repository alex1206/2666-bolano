// import { crimesData } from './crimes-data.js';

/**
 * NAVIGATION CONTROLLER
 * Manages SPA section visibility with GSAP transitions
 * @param {string} id - Target section ID
 */
function goToSection(id) {
    const currentSection = document.querySelector('.section.active');
    const nextSection = document.getElementById(id);

    // Prevent self-navigation or invalid targets
    if (!nextSection || currentSection === nextSection) return;

    // 1. Update Navigation Dots
    document.querySelectorAll('.nav-dot').forEach((dot, index) => {
        dot.classList.remove('active');
        const sections = ['hero', 'critics', 'amalfitano', 'fate', 'crimes', 'archimboldi'];
        if (sections[index] === id) dot.classList.add('active');
    });

    // 2. Handle Contextual UI (Escape Button)
    const escapeBtn = document.querySelector('.escape-btn');
    if (id === 'crimes') {
        setTimeout(() => escapeBtn.classList.add('visible'), 2000);
    } else {
        escapeBtn.classList.remove('visible');
    }

    // 3. GSAP Page Transition
    // Timeline for coordinated sequence
    const tl = gsap.timeline();

    if (currentSection) {
        // Outgoing: Blur and fade out into the background
        tl.to(currentSection, {
            duration: 0.8,
            opacity: 0,
            filter: "blur(10px)",
            scale: 0.95,
            ease: "power2.inOut",
            onComplete: () => {
                currentSection.classList.remove('active');
                // Clean up inline styles to let CSS take over (reset for next time)
                gsap.set(currentSection, { clearProps: "all" }); 
            }
        }, 0); 
    }

    // Prepare Incoming Section
    // Add active class immediately for visibility/interaction, but control opacity via GSAP
    nextSection.classList.add('active');
    // Reset scroll position
    nextSection.scrollTop = 0;
    
    // Incoming: Rise from the fog
    tl.fromTo(nextSection, 
        { 
            opacity: 0, 
            filter: "blur(10px)",
            scale: 1.05 
        },
        { 
            duration: 1, 
            opacity: 1, 
            filter: "blur(0px)",
            scale: 1, 
            ease: "power2.out",
            delay: 0.1 // Slight overlap for smoother feel
        }, 
        "<" // Start at the same time as previous animation (outgoing)
    );
}

// Expose to window for onclick handlers
window.goToSection = goToSection;

/**
 * AMALFITANO SECTION: Book Page Flip
 * Toggles 3D flip transform
 * @param {HTMLElement} element - Book page element
 */
function toggleFlip(element) {
    element.classList.toggle('flipped');
}
window.toggleFlip = toggleFlip;

/**
 * AMALFITANO SECTION: Wind Physics Simulation
 * Maps mouse X position to rotation offset
 * Creates illusion of wind affecting hanging pages
 */
document.addEventListener('mousemove', (e) => {
    // Only active when Amalfitano section is visible
    const amalfitanoSection = document.getElementById('amalfitano');
    if (!amalfitanoSection || !amalfitanoSection.classList.contains('active')) return;

    const pages = document.querySelectorAll('.book-page');
    // Normalize mouse X from -1 to 1
    const windX = (e.clientX / window.innerWidth - 0.5) * 20; // Max rotation offset

    pages.forEach((page, index) => {
        // Skip if currently flipped (reading back)
        if (!page.classList.contains('flipped')) {
            // Get base rotation from CSS variable
            const baseRotation = parseFloat(getComputedStyle(page).getPropertyValue('--rotation')) || 0;
            // Alternate direction for organic feel
            const direction = index % 2 === 0 ? 1 : -1;
            page.style.transform = `rotate(${baseRotation + windX * direction}deg)`;
        }
    });
});

/**
 * CRIMES SECTION: Data Generation & Virtual Scrolling
 * Generates 1000+ fictional victim records
 * Uses virtual scrolling (windowing) to maintain 60fps performance
 */
const crimesList = document.getElementById('crimes-list');
const crimesSection = document.getElementById('crimes');
// Use imported data
const allCrimesData = crimesData; 
const ITEM_HEIGHT = 60; // Must match CSS height
const BUFFER_SIZE = 10; // Extra items to render above/below viewport

// Initial setup for crimes list height
if (crimesList) {
    crimesList.style.height = `${allCrimesData.length * ITEM_HEIGHT}px`;
    crimesList.style.position = 'relative';
}

/**
 * Renders only the visible subset of items
 */
function renderVirtualCrimes() {
    if (!crimesSection || !crimesList) return;

    const scrollTop = crimesSection.scrollTop;
    const viewportHeight = crimesSection.clientHeight;
    
    // Calculate start and end indices
    const startIndex = Math.floor(scrollTop / ITEM_HEIGHT);
    const endIndex = Math.min(
        allCrimesData.length, 
        Math.ceil((scrollTop + viewportHeight) / ITEM_HEIGHT)
    );

    // Add buffer
    const renderStart = Math.max(0, startIndex - BUFFER_SIZE);
    const renderEnd = Math.min(allCrimesData.length, endIndex + BUFFER_SIZE);

    // Use DocumentFragment for efficient DOM updates
    const fragment = document.createDocumentFragment();

    for (let i = renderStart; i < renderEnd; i++) {
        const data = allCrimesData[i];
        const record = document.createElement('div');
        record.className = 'crime-record';
        record.style.position = 'absolute';
        record.style.top = `${i * ITEM_HEIGHT}px`;
        record.style.left = '0';
        record.style.width = '100%';
        
        // Use flex layout with separators to preserve "List Literature" aesthetic
        record.innerHTML = `
            <span class="text-stone-400 w-14 shrink-0 text-right font-mono">#${String(data.id).padStart(4, '0')}</span>
            <span class="text-stone-300 mx-2 shrink-0">|</span>
            <span class="font-bold w-32 md:w-48 shrink-0 truncate" title="${data.name}">${data.name}</span>
            <span class="text-stone-300 mx-2 shrink-0">|</span>
            <span class="w-12 shrink-0 text-center">${data.age}岁</span>
            <span class="text-stone-300 mx-2 shrink-0">|</span>
            <span class="w-28 shrink-0 font-mono">${data.date}</span>
            <span class="text-stone-300 mx-2 shrink-0">|</span>
            <span class="w-32 md:w-48 shrink-0 truncate" title="${data.location}">${data.location}</span>
            <span class="text-stone-300 mx-2 shrink-0 hidden md:block">|</span>
            <span class="flex-1 truncate hidden md:block text-stone-600" title="${data.clothing}">${data.clothing}</span>
            <span class="text-stone-300 mx-2 shrink-0">|</span>
            <span class="text-red-800 w-16 shrink-0 text-right font-bold">${data.status}</span>
        `;
        fragment.appendChild(record);
    }

    crimesList.innerHTML = '';
    crimesList.appendChild(fragment);
}

// Initialize
renderVirtualCrimes();

/**
 * CRIMES SECTION: Scroll-based Atmosphere Transition
 */
const crimesContainer = document.getElementById('crimes-container');
const crimesHeader = document.getElementById('crimes-header');
const escapeBtn = document.querySelector('.escape-btn');

if (crimesSection) {
    crimesSection.addEventListener('scroll', (e) => {
        // 1. Update Virtual Scroll
        requestAnimationFrame(renderVirtualCrimes);

        const section = e.target;
        const scrollTop = section.scrollTop;
        const maxScroll = section.scrollHeight - section.clientHeight;
        // Calculate progress (0 to 1), cap at 0.8 (not fully black for readability)
        const scrollPercent = Math.min(scrollTop / (maxScroll * 0.8), 1);

        // Interpolate background: White (255,255,255) -> Void (10,10,10)
        const r = Math.floor(255 - (255 - 10) * scrollPercent);
        const g = Math.floor(255 - (255 - 10) * scrollPercent);
        const b = Math.floor(255 - (255 - 10) * scrollPercent);

        if (crimesContainer) crimesContainer.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
        if (crimesHeader) crimesHeader.style.backgroundColor = `rgba(${r}, ${g}, ${b}, 0.95)`;

        // Invert text colors at midpoint for contrast
        if (scrollPercent > 0.5) {
            if (crimesContainer) crimesContainer.style.color = 'white';
            if (crimesHeader) {
                crimesHeader.style.color = 'white';
                crimesHeader.style.borderColor = '#333';
            }
            const scrollIndicator = document.getElementById('scroll-indicator');
            if (scrollIndicator) scrollIndicator.textContent = '深入黑暗...';
        } else {
            if (crimesContainer) crimesContainer.style.color = '';
            if (crimesHeader) {
                crimesHeader.style.color = '';
                crimesHeader.style.borderColor = '';
            }
            const scrollIndicator = document.getElementById('scroll-indicator');
            if (scrollIndicator) scrollIndicator.textContent = '向下滚动深入 ↓';
        }

        // Show escape button when deep in the list
        if (scrollTop > maxScroll * 0.8) {
            if (escapeBtn) escapeBtn.classList.add('visible');
        } else {
            if (escapeBtn) escapeBtn.classList.remove('visible');
        }
    });
}

/**
 * Escape functionality from Crimes section
 * Transitions user to Archimboldi (literature/history as redemption)
 */
function escapeCrimes() {
    goToSection('archimboldi');
}
window.escapeCrimes = escapeCrimes;

/**
 * ARCHIMBOLDI SECTION: Evading Button
 * Interaction metaphor: The truth (Archimboldi's identity) is unattainable
 */
const impossibleBtn = document.getElementById('impossible-btn');
let hoverCount = 0;

if (impossibleBtn) {
    impossibleBtn.addEventListener('mouseenter', () => {
        hoverCount++;

        if (hoverCount < 5) {
            // Random translation avoiding cursor
            // Range: -200px to +200px X, -100px to +100px Y
            const x = (Math.random() - 0.5) * 400;
            const y = (Math.random() - 0.5) * 200;

            impossibleBtn.style.transform = `translate(${x}px, ${y}px)`;

            // Changing button text suggests progress but denies it
            const messages = ['再试试', '还差一点', '接近了', '不可能', '放弃吧'];
            impossibleBtn.textContent = messages[hoverCount - 1] || '...';
        } else {
            // Final state: Button stops moving, reveals theme
            impossibleBtn.style.transform = 'none';
            impossibleBtn.style.backgroundColor = '#2F4F4F'; // Factory grey
            impossibleBtn.textContent = '即使知道会失败...';
        }
    });
}

/**
 * HERO SECTION: Background Particle System
 * Simulates dust/sand floating in desert light
 */
function createParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    
    const particleCount = 50; // Balance between visual and performance

    for (let i = 0; i < particleCount; i++) {
        const dot = document.createElement('div');
        dot.className = 'absolute rounded-full bg-stone-800 opacity-20';

        // Random sizes (dust motes)
        const size = Math.random() * 4 + 1;
        dot.style.width = size + 'px';
        dot.style.height = size + 'px';

        // Random positions
        dot.style.left = Math.random() * 100 + '%';
        dot.style.top = Math.random() * 100 + '%';

        // Random animation duration and delay for organic movement
        const duration = 15 + Math.random() * 20;
        const delay = Math.random() * 5;
        dot.style.animation = `float ${duration}s infinite ease-in-out ${delay}s`;

        container.appendChild(dot);
    }
}

// Initialize particles on DOM ready
createParticles();

/**
 * KEYBOARD NAVIGATION
 * Accessibility feature: Arrow keys switch sections
 * Order follows novel structure: 1->2->3->4->5->6
 */
document.addEventListener('keydown', (e) => {
    const sections = ['hero', 'critics', 'amalfitano', 'fate', 'crimes', 'archimboldi'];
    const currentSection = document.querySelector('.section.active');
    if (!currentSection) return;
    
    const current = currentSection.id;
    const currentIndex = sections.indexOf(current);

    if (e.key === 'ArrowDown' && currentIndex < sections.length - 1) {
        e.preventDefault();
        goToSection(sections[currentIndex + 1]);
    } else if (e.key === 'ArrowUp' && currentIndex > 0) {
        e.preventDefault();
        goToSection(sections[currentIndex - 1]);
    }
});

// ============================================
// AI 对话系统模块 (对应后端 api/chat.js)
// 功能：与 Kimi API 交互、消息渲染、历史记录管理
// ============================================

/**
 * 全局状态管理
 * chatHistory: 存储多轮对话上下文，用于保持连贯性
 * isChatOpen: 控制聊天窗口显隐
 */
const ChatState = {
    history: [],      // 对话历史，格式 [{role: 'user'|'assistant', content: '...'}]
    isOpen: false,    // 当前是否打开
    maxHistory: 10    // 只保留最近10轮，避免token超限和localStorage溢出
};

/**
 * 切换聊天窗口显示/隐藏
 * 首次打开时尝试从 localStorage 恢复历史记录
 */
function toggleChat() {
    const chatWindow = document.getElementById('ai-chat');
    ChatState.isOpen = !ChatState.isOpen;
    
    // 控制显隐（使用 style.display 而非 class，避免CSS冲突）
    chatWindow.style.display = ChatState.isOpen ? 'block' : 'none';
    
    // 首次打开时：加载本地存储的历史对话
    if (ChatState.isOpen && ChatState.history.length === 0) {
        const saved = localStorage.getItem('2666_chat_history');
        if (saved) {
            try {
                ChatState.history = JSON.parse(saved);
                renderHistory();  // 渲染历史消息到界面
            } catch (e) {
                console.error('加载历史记录失败:', e);
                localStorage.removeItem('2666_chat_history');
            }
        }
    }
    
    // 打开时自动聚焦输入框
    if (ChatState.isOpen) {
        setTimeout(() => document.getElementById('chat-input')?.focus(), 100);
    }
}

/**
 * 渲染历史消息到聊天界面
 * 用于页面刷新后恢复对话上下文
 */
function renderHistory() {
    const container = document.getElementById('chat-messages');
    container.innerHTML = '';  // 清空当前内容
    
    ChatState.history.forEach(msg => {
        // 根据角色决定样式：user(右,深色) / assistant(左,浅色)
        addMessage(msg.content, msg.role === 'user' ? 'user' : 'ai', false);
    });
    
    // 添加恢复提示
    if (ChatState.history.length > 0) {
        const tip = document.createElement('div');
        tip.className = 'text-center text-xs text-stone-400 my-2';
        tip.textContent = '— 历史对话已恢复 —';
        container.appendChild(tip);
    }
}

/**
 * 添加单条消息到界面
 * @param {string} text - 消息内容
 * @param {string} sender - 'user' | 'ai'
 * @param {boolean} saveToHistory - 是否保存到 ChatState.history 和 localStorage
 */
function addMessage(text, sender, saveToHistory = true) {
    const container = document.getElementById('chat-messages');
    const wrapper = document.createElement('div');
    
    // 用户消息：右对齐，深色背景
    // AI消息：左对齐，浅色背景，带边框
    if (sender === 'user') {
        wrapper.className = 'text-right mb-3';
        wrapper.innerHTML = `
            <span class="inline-block bg-stone-800 text-white px-4 py-2 rounded-lg text-sm max-w-[85%] break-words shadow-sm">
                ${escapeHtml(text)}
            </span>
        `;
    } else {
        wrapper.className = 'text-left mb-3';
        wrapper.innerHTML = `
            <span class="inline-block bg-white text-stone-800 px-4 py-2 rounded-lg text-sm max-w-[85%] break-words border border-stone-200 shadow-sm">
                ${escapeHtml(text)}
            </span>
        `;
    }
    
    container.appendChild(wrapper);
    
    // 滚动到底部，显示最新消息
    container.scrollTop = container.scrollHeight;
    
    // 保存到历史记录（用于多轮对话和持久化）
    if (saveToHistory) {
        ChatState.history.push({
            role: sender === 'user' ? 'user' : 'assistant',
            content: text,
            timestamp: Date.now()
        });
        
        // 限制历史长度，避免超出Kimi token限制(8k)和浏览器存储限制
        if (ChatState.history.length > ChatState.maxHistory * 2) { // *2 是因为每轮包含 user+assistant 两条
            ChatState.history = ChatState.history.slice(-ChatState.maxHistory * 2);
        }
        
        // 持久化到本地存储，刷新页面不丢失
        localStorage.setItem('2666_chat_history', JSON.stringify(ChatState.history));
    }
}

/**
 * 核心：发送消息到后端 API (api/chat.js)
 * 流程：显示用户消息 -> 显示loading -> 调用API -> 显示AI回复 -> 保存历史
 */
async function sendMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    // 1. 立即显示用户消息并清空输入框
    addMessage(message, 'user');
    input.value = '';
    input.style.height = 'auto';  // 如果有自动增高的话重置
    
    // 2. 显示 loading 状态（带ID方便后续移除）
    const loadingId = 'loading-' + Date.now();
    const container = document.getElementById('chat-messages');
    const loadingDiv = document.createElement('div');
    loadingDiv.id = loadingId;
    loadingDiv.className = 'text-left mb-3 text-stone-500 italic text-sm flex items-center gap-2';
    loadingDiv.innerHTML = `
        <span class="w-2 h-2 bg-stone-400 rounded-full animate-bounce"></span>
        <span class="w-2 h-2 bg-stone-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></span>
        <span class="w-2 h-2 bg-stone-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></span>
        <span class="ml-1">AI 思考中...</span>
    `;
    container.appendChild(loadingDiv);
    container.scrollTop = container.scrollHeight;
    
    try {
        // 3. 调用后端 API (对应 api/chat.js 的 POST 处理器)
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,                    // 用户当前输入
                history: ChatState.history.slice(-10) // 传递最近5轮(10条)上下文，保持对话连贯
            })
        });
        
        // 4. 移除 loading
        document.getElementById(loadingId)?.remove();
        
        // 5. 处理 HTTP 错误
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `请求失败: ${response.status}`);
        }
        
        // 6. 解析成功响应
        const data = await response.json();
        
        if (data.reply) {
            // 正常回复
            addMessage(data.reply, 'ai');
            
            // 可选：控制台显示token用量（调试用）
            if (data.usage) {
                console.log('Token 用量:', data.usage);
            }
        } else {
            throw new Error('返回数据格式错误');
        }
        
    } catch (error) {
        // 7. 错误处理：移除loading + 显示错误提示
        document.getElementById(loadingId)?.remove();
        console.error('Chat API Error:', error);
        
        // [Dev] 本地测试模式：如果是因为 file:// 协议或后端未启动导致的 fetch 错误，使用模拟回复
        if (error.name === 'TypeError' && (error.message.includes('Failed to fetch') || error.message.includes('NetworkError'))) {
            const mockReply = `[本地演示模式] 收到消息：${message}\n\n由于您直接在浏览器打开了文件（file://），无法连接后端 API。这是模拟的 AI 回复。\n\n请使用本地服务器（如 Live Server）或部署到 Vercel 以使用完整功能。`;
            addMessage(mockReply, 'ai');
            return;
        }

        let errorMsg = '抱歉，服务暂时不可用。';
        
        // 根据错误类型给出具体提示
        if (error.message.includes('429')) {
            errorMsg = '请求过于频繁，请稍后再试。';
        } else if (error.message.includes('401') || error.message.includes('403')) {
            errorMsg = 'API 认证失败，请联系开发者检查配置。';
        } else if (error.message.includes('fetch') || error.message.includes('network')) {
            errorMsg = '网络连接失败，请检查网络后重试。';
        }
        
        addMessage(errorMsg + ` (${error.message})`, 'ai');
    }
}

/**
 * 清空对话历史
 * 用于用户想要重新开始对话时
 */
function clearChatHistory() {
    if (!confirm('确定要清空所有对话历史吗？')) return;
    
    ChatState.history = [];
    localStorage.removeItem('2666_chat_history');
    document.getElementById('chat-messages').innerHTML = `
        <div class="text-center text-stone-400 text-sm py-4">
            历史记录已清空，开始新的对话...
        </div>
    `;
}

/**
 * 工具函数：HTML 转义，防止 XSS 攻击
 * 确保 AI 返回的内容不会执行恶意脚本
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// 事件监听绑定
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. 聊天窗口开关按钮（假设HTML中有 id="chat-toggle-btn" 的按钮）
    const toggleBtn = document.getElementById('chat-toggle-btn');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', toggleChat);
    }
    
    // 2. 发送按钮点击
    const sendBtn = document.getElementById('chat-send-btn');
    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }
    
    // 3. 输入框回车发送（Shift+Enter 换行）
    const input = document.getElementById('chat-input');
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();  // 阻止默认换行
                sendMessage();
            }
        });
        
        // 可选：输入框自动增高
        input.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        });
    }
    
    // 4. 清空历史按钮（如果有的话）
    const clearBtn = document.getElementById('chat-clear-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearChatHistory);
    }
});

// ============================================
// 与后端 api/chat.js 的对应关系说明：
// 
// 前端: sendMessage() 
//   ↓ POST /api/chat
//   ↓ body: { message: "...", history: [...] }
//   
// 后端: api/chat.js 接收请求
//   ↓ 转发到 https://api.moonshot.cn/v1/chat/completions
//   ↓ 使用 model: moonshot-v1-8k
//   
// 前端: 接收 { reply: "...", usage: {...} }
//   ↓ addMessage() 渲染到界面
//   ↓ 保存到 ChatState.history 和 localStorage
// ============================================