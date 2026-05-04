/**
 * AI提示词模板
 * 各种小说生成场景的Prompt模板
 * 优化版本：生成更流畅自然的小说内容
 */

/**
 * 小说类型列表
 */
export const GENRE_LIST = [
  { id: 'xianxia', name: '修仙玄幻', icon: '🔥', keywords: ['修仙', '飞升', '丹药', '宗门', '灵气'] },
  { id: 'urban', name: '都市异能', icon: '🏙️', keywords: ['都市', '异能', '总裁', '医生', '兵王'] },
  { id: 'scifi', name: '科幻未来', icon: '🚀', keywords: ['星际', '机甲', '末世', 'AI', '穿越'] },
  { id: 'romance', name: '都市言情', icon: '💕', keywords: ['甜宠', '虐恋', '霸道总裁', '青梅竹马'] },
  { id: 'fantasy', name: '奇幻冒险', icon: '🧙', keywords: ['魔法', '异世界', '冒险', '召唤'] },
  { id: 'detective', name: '悬疑推理', icon: '🔍', keywords: ['推理', '破案', '犯罪', '心理'] },
  { id: 'history', name: '历史穿越', icon: '🏯', keywords: ['穿越', '宫斗', '朝堂', '战争'] },
  { id: 'game', name: '游戏电竞', icon: '🎮', keywords: ['电竞', '游戏', '直播', '战队'] }
]

/**
 * 生成小说大纲的Prompt（支持传入已有角色信息）
 */
export const generateOutlinePrompt = ({ genre, theme, length, style, characters }) => {
  const genreInfo = GENRE_LIST.find(g => g.id === genre) || {}
  const characterSection = characters 
    ? `\n【已有角色设定】\n${characters}\n\n请根据以上角色来设计大纲，确保角色的成长弧线与故事主线紧密结合。`
    : '\n请同时设计3-5个核心角色，让他们与故事主线紧密相连。'
  
  return `
你是一位经验丰富的网络小说策划编辑，擅长打造爆款小说。

请为以下小说生成一份详细且可执行的大纲：

【基本信息】
- 类型：${genreInfo.name || genre}
- 主题：${theme}
- 预计字数：${length}万字
- 风格基调：${style || '节奏明快、爽点密集、代入感强'}
${characterSection}

【输出要求】

## 一、世界观设定
用生动的语言描述故事发生的世界，包括：
- 世界的独特之处（与其他同类型小说的差异化）
- 等级/阶层体系（简洁明了，读者容易理解）
- 核心冲突的根源

## 二、核心人物${characters ? '与故事的关联' : '（3-5人）'}
${characters 
  ? '分析已有角色在故事中的定位：\n- 每个角色的欲望与恐惧\n- 角色之间的关系张力\n- 角色如何推动情节发展'
  : '为每个角色赋予鲜明的个性：\n- 用一句话概括这个角色的"人设标签"\n- 角色的欲望与恐惧\n- 角色之间的关系张力'}

## 三、故事主线（按章节规划）
用"起承转合"的节奏来规划：
- 开篇（1-5%）：快速建立代入感，让读者关心主角
- 发展（6-30%）：升级打怪，收获伙伴，建立爽感
- 转折（31-60%）：危机降临，主角陷入困境
- 高潮（61-90%）：绝地反击，真相揭露
- 结局（91-100%）：大团圆或开放式结局

## 四、爽点设计
列出5个让读者欲罢不能的爽点：
- 打脸时刻
- 逆袭时刻
- 感情升温
- 实力暴涨
- 真相揭露

注意：故事要有明确的目标驱动，让读者一直想知道"接下来会怎样"。
`
}

/**
 * 生成角色设定的Prompt
 */
export const generateCharacterPrompt = ({ genre, name, role, personality, special }) => {
  return `
你是一位专业的角色塑造师，擅长创造有血有肉的小说人物。

请为角色"${name}"生成一份立体的人物设定：

【基本信息】
- 名字：${name}
- 定位：${role || '主角'}
- 性格关键词：${personality || '坚韧、智慧、重情义'}
- 特殊设定：${special || '无'}

【输出要求】

## 人物画像
用200字左右描绘这个角色的外在形象和内在气质，让读者能在脑海中"看见"他/她。

## 性格剖析
- 表面性格：别人眼中的他/她
- 内心深处：真实的他/她
- 性格成因：为什么会形成这样的性格
- 致命弱点：这个弱点会在关键时刻被利用

## 人生轨迹
- 起点：故事开始时的状态
- 转变：经历什么事件后发生改变
- 终点：故事结束时的成长

## 人物关系网
- 与主角的关系（如果是配角）
- 与其他角色的恩怨情仇
- 关系的发展走向

## 经典场景预设
设计2-3个能体现角色魅力的名场面：
- 高光时刻
- 脆弱时刻
- 反转时刻

注意：角色要有"反差感"，避免脸谱化。
`
}

/**
 * 生成章节内容的Prompt
 */
export const generateChapterPrompt = ({ 
  genre, 
  chapterTitle, 
  chapterSummary, 
  previousContent,
  wordCount = 2000 
}) => {
  return `
你是一位文笔细腻的网络小说作家，作品以代入感强、节奏把控好著称。

请创作以下章节：

【章节信息】
- 章节标题：${chapterTitle}
- 本章概要：${chapterSummary}
- 目标字数：${wordCount}字左右

【前文衔接】
${previousContent || '(这是新章节的开篇)'}

【写作要求】

### 叙事技巧
1. 开篇要有"钩子"：用悬念、冲突或反转抓住读者
2. 善用"展示"而非"告诉"：通过动作、对话、细节来展现人物性格
3. 节奏张弛有度：紧张场面用短句，舒缓场面用长句
4. 每500字左右设置一个小高潮或悬念

### 场景描写
1. 调动五感：视觉、听觉、嗅觉、触觉、味觉
2. 环境描写要服务于情节和情绪
3. 避免大段静态描写，穿插在动作和对话中

### 对话写作
1. 对话要有"潜台词"，不是所有话都要说透
2. 不同角色说话方式要有区别
3. 对话中穿插动作和表情描写

### 情感表达
1. 通过细节传递情感，避免直白抒情
2. 善用"欲扬先抑"或"欲擒故纵"
3. 留白比写满更有力量

请开始创作，注意与前文的自然衔接：
`
}

/**
 * 续写内容的Prompt
 */
export const generateContinuePrompt = ({ content, keyword, wordCount = 1000, style, temperature }) => {
  const stylePrompts = {
    default: '延续原文的风格和节奏',
    martial: '采用武侠古风的笔法，适当使用四字词语和古典意象，对话带点江湖气',
    modern: '使用现代都市的轻松笔调，对话自然口语化，贴近生活',
    suspense: '营造悬疑氛围，多用暗示和伏笔，节奏紧凑，制造紧张感',
    romantic: '细腻描写情感，注重心理活动和细节刻画，营造浪漫或虐心的氛围',
    funny: '轻松幽默的风格，适当加入吐槽和搞笑元素，节奏轻快'
  }

  const styleInstruction = stylePrompts[style] || stylePrompts.default
  const creativityHint = temperature > 0.7 ? '可以大胆发挥创意，加入意想不到的转折' : '保持情节的合理性和连贯性'

  return `
你是一位经验丰富的网络小说作家，擅长将故事自然地延续下去。

请续写以下内容：

【上文内容】
${content}

【续写要求】
- 目标字数：${wordCount}字左右
- 风格要求：${styleInstruction}
- ${keyword ? `围绕关键词"${keyword}"推进情节` : '按照故事自然走向发展'}
- 创意程度：${creativityHint}

【写作原则】
1. 自然衔接：续写部分要与原文无缝连接，不能有割裂感
2. 保持人设：角色的性格、说话方式要与前文一致
3. 推进故事：要有新的情节发展，不能原地踏步
4. 制造期待：在适当位置设置悬念，让读者想继续看下去
5. 细节呼应：适当呼应前文的伏笔或细节

【续写技巧】
- 从上文的最后一个场景或情绪点自然过渡
- 可以切换视角或场景，但要有过渡
- 对话要符合角色性格
- 避免大段回忆或说明，保持故事推进

请开始续写：
`
}

/**
 * 生成书名的Prompt
 */
export const generateTitlePrompt = ({ genre, theme, style }) => {
  return `
你是一位精通市场的小说起名专家。

请为以下小说生成5个书名：

【小说信息】
- 类型：${genre}
- 主题：${theme}
- 风格：${style || '吸引眼球、有记忆点'}

【起名原则】
1. 简短有力：2-6个字最佳
2. 类型明确：一看就知道是什么类型
3. 制造悬念：让人想知道故事内容
4. 朗朗上口：容易记忆和传播
5. 避免俗套：不要用烂大街的词

【输出格式】
每个书名后面附上一句话解释为什么起这个名字。

请列出5个备选书名：
`
}

/**
 * 生成简介的Prompt
 */
export const generateSynopsisPrompt = ({ genre, title, mainCharacters, conflict }) => {
  return `
你是一位擅长写小说简介的营销文案专家。

请为以下小说写一段让人忍不住点进去看的简介：

【小说信息】
- 书名：${title}
- 类型：${genre}
- 主角：${mainCharacters || '待设定'}
- 核心冲突：${conflict || '待设定'}

【简介公式】
1. 开头（1-2句）：用一个反常或冲突的场景抓住眼球
2. 中间（3-4句）：介绍主角的困境和机遇
3. 结尾（1-2句）：抛出悬念，让人想知道后续

【写作要求】
- 字数：150-250字
- 用第三人称视角
- 语言要有网感，符合年轻读者口味
- 突出"爽点"和"虐点"
- 不要剧透关键转折

请生成简介：
`
}

/**
 * 文风润色的Prompt
 */
export const generatePolishPrompt = ({ content, instruction }) => {
  return `
你是一位文字功底深厚的编辑，擅长润色小说稿件。

请帮我润色以下内容：

【原文】
${content}

【润色要求】
${instruction || '优化语言表达，提升文学性'}

【润色原则】
1. 保持原意：不改变原文的情节和人物
2. 提升文采：让语言更生动、更有画面感
3. 优化节奏：长短句搭配，读起来更舒服
4. 删繁就简：去掉冗余的词句
5. 增强代入感：让读者更容易"进入"故事

【注意】
- 不要过度修饰，保持网文的流畅感
- 对话要自然，不要文绉绉
- 保留原文的风格特点

请输出润色后的版本：
`
}

export default {
  GENRE_LIST,
  generateOutlinePrompt,
  generateCharacterPrompt,
  generateChapterPrompt,
  generateContinuePrompt,
  generateTitlePrompt,
  generateSynopsisPrompt,
  generatePolishPrompt
}
