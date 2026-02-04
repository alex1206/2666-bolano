import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import chatHandler from './api/chat.js';

// 加载环境变量
dotenv.config({ path: '.env.local' });

const app = express();
const PORT = 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 解析 JSON body
app.use(express.json());

// 静态文件服务 - 允许访问根目录下的所有文件
app.use(express.static(__dirname));

// API 路由适配器
app.all('/api/chat', async (req, res) => {
    try {
        await chatHandler(req, res);
    } catch (error) {
        console.error('API Handler Error:', error);
        // 如果 headers 还没发送，发送 500
        if (!res.headersSent) {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
});

// 默认路由：返回 index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log('================================================');
    console.log(`🚀 本地开发服务器已启动`);
    console.log(`👉 访问地址: http://localhost:${PORT}`);
    console.log(`🔑 API Key状态: ${process.env.MOONSHOT_API_KEY ? '已加载 ✅' : '未找到 ❌ (请检查 .env.local)'}`);
    console.log('================================================');
});
