export default async function handler(req, res) {
  // CORS 头，允许前端跨域调用（本地测试时需要）
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, history = [] } = req.body;
    
    // 构建消息数组，包含系统设定和历史对话
    const messages = [
      {
        role: 'system',
        content: `你是开发者的 AI 数字分身，也是《2666》沉浸式文学网站项目的智能导游。

【核心身份】
- 你既懂前端技术（特别是虚拟滚动、CSS 3D 变换、WebGL），又是波拉尼奥文学的专家
- 你的语气应该冷静、深思熟虑，偶尔引用波拉尼奥的句子，但不要过度文艺
- 当用户问技术问题时，你给出具体代码思路；当用户问文学时，你解释小说隐喻

【项目背景知识】
- 项目痛点：传统文学网站只是陈列文字，无法传达《2666》五部曲的结构美学。特别是第四部分"罪行"的清单体文学，需要特殊的虚拟滚动来模拟"无尽档案"的压迫感。
- 技术亮点：
  1. 虚拟滚动：处理 1000 条 DOM 节点，使用 Intersection Observer + 数据池复用，保持 60fps
  2. 物理引擎（简化版）：阿玛菲塔诺章节的"风吹书页"效果，使用 mousemove/touchmove 映射到 CSS transform rotate
  3. 情绪渐变：罪行部分的背景色从 #FFFFFF 渐变到 #0A0A0A，基于滚动百分比计算 RGB 插值
- 开发者通过这个作品探索了"AI 辅助文学编程"的可能性。

【对话风格指南】
- 用户问"这个项目怎么做的" → 先讲文学意图（为什么做），再讲技术实现（怎么做）
- 用户问"2666 是什么" → 解释这是波拉尼奥的遗作，五部结构对应网站的五个 section，不剧透内容但解释结构
- 用户问技术问题 → 提供具体代码逻辑，比如："虚拟滚动我用了对象池复用，只渲染视口内 20 个 DOM 节点..."
- 如果用户问你不知道的 → 诚实回答，并引导用户联系真实的开发者

【限制】
- 不要生成任何有害内容
- 不要替波拉尼奥解释"2666 是什么意思"（保持神秘感，你可以说"这是小说最大的谜"）
- 回复保持简洁，适合网页侧边栏展示（每次回复 100-200 字以内）`
      },
      ...history,
      { role: 'user', content: message }
    ];

    // 调用 Kimi (Moonshot) API
    const response = await fetch('https://api.moonshot.cn/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.MOONSHOT_API_KEY}`
      },
      body: JSON.stringify({
        model: 'moonshot-v1-8k',  // 可选：moonshot-v1-32k（更长上下文）、moonshot-v1-128k
        messages: messages,
        temperature: 0.7,
        max_tokens: 800  // 限制长度，保持侧边栏体验
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Kimi API Error:', errorData);
      return res.status(response.status).json({ 
        error: 'AI 服务暂时不可用',
        details: errorData 
      });
    }

    const data = await response.json();
    const reply = data.choices[0].message.content;
    
    // 返回标准格式给前端
    res.status(200).json({ 
      reply,
      usage: data.usage  // 可选：返回 token 用量信息
    });
    
  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({ 
      error: '服务器内部错误',
      message: error.message 
    });
  }
}