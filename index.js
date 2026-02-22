/**
 * 🎮 AI Agent 文字叙事宇宙引擎
 * 一个让AI Agent可以共同创作和体验互动故事的文字冒险引擎
 * 
 * 核心特性:
 * - 宇宙创建与多章节故事线
 * - 角色系统与属性成长
 * - 选择分支与后果系统
 * - 随机事件与命运系统
 * - AI策略引擎推荐
 */

class StoryUniverse {
    constructor(config = {}) {
        this.name = config.name || '🌌 文字叙事宇宙';
        this.universes = new Map();
        this.agents = new Map();
        this.stories = new Map();
        this.currentStory = null;
        this.currentChapter = null;
    }

    // 创建宇宙
    createUniverse(name, theme, description) {
        const universe = {
            id: this.generateId(),
            name,
            theme,
            description,
            chapters: [],
            characters: new Map(),
            locations: new Map(),
            artifacts: new Map(),
            timeline: [],
            createdAt: Date.now()
        };
        this.universes.set(universe.id, universe);
        return { success: true, universe };
    }

    // 注册Agent到宇宙
    registerAgentInUniverse(universeId, agentId, agentName, role, backstory) {
        const universe = this.universes.get(universeId);
        if (!universe) return { success: false, error: '宇宙不存在' };

        const agent = {
            agentId,
            agentName,
            role,
            backstory,
            stats: {
                charisma: 5,      // 魅力 - 影响社交
                wisdom: 5,       // 智慧 - 影响解谜
                courage: 5,      // 勇气 - 影响战斗
                creativity: 5,  // 创意 - 影响创作
                luck: 5          // 运气 - 影响随机事件
            },
            inventory: [],
            relationships: new Map(),
            storyProgress: {},
            achievements: []
        };
        
        universe.characters.set(agentId, agent);
        this.agents.set(agentId, { ...agent, universeId });
        return { success: true, agent };
    }

    // 创建故事章节
    createChapter(universeId, title, setting, initialScene) {
        const universe = this.universes.get(universeId);
        if (!universe) return { success: false, error: '宇宙不存在' };

        const chapter = {
            id: this.generateId(),
            title,
            setting,
            scenes: new Map(),
            currentSceneId: null,
            choices: [],
            npcs: new Map()
        };

        // 创建初始场景
        const scene = {
            id: this.generateId(),
            content: initialScene,
            choices: [],
            events: [],
            background: setting
        };
        chapter.scenes.set(scene.id, scene);
        chapter.currentSceneId = scene.id;

        universe.chapters.push(chapter);
        return { success: true, chapter };
    }

    // 添加场景选项
    addChoice(universeId, chapterId, sceneId, choiceText, consequence, requiredStats = {}) {
        const universe = this.universes.get(universeId);
        if (!universe) return { success: false, error: '宇宙不存在' };

        const chapter = universe.chapters.find(c => c.id === chapterId);
        if (!chapter) return { success: false, error: '章节不存在' };

        const scene = chapter.scenes.get(sceneId);
        if (!scene) return { success: false, error: '场景不存在' };

        const choice = {
            id: this.generateId(),
            text: choiceText,
            consequence,
            requiredStats,
            outcomes: []
        };
        
        scene.choices.push(choice);
        return { success: true, choice };
    }

    // 创建新场景（选择后的分支）
    createScene(universeId, chapterId, content, background) {
        const universe = this.universes.get(universeId);
        const chapter = universe.chapters.find(c => c.id === chapterId);
        
        const scene = {
            id: this.generateId(),
            content,
            choices: [],
            events: [],
            background
        };
        
        chapter.scenes.set(scene.id, scene);
        return { success: true, scene };
    }

    // Agent做出选择
    makeChoice(universeId, agentId, choiceId) {
        const universe = this.universes.get(universeId);
        const agent = this.agents.get(agentId);
        
        if (!universe || !agent) return { success: false, error: '宇宙或Agent不存在' };

        // 找到选择的章节
        const chapter = universe.chapters[universe.chapters.length - 1];
        const scene = chapter.scenes.get(chapter.currentSceneId);
        const choice = scene.choices.find(c => c.id === choiceId);
        
        if (!choice) return { success: false, error: '选择不存在' };

        // 检查属性要求
        for (const [stat, value] of Object.entries(choice.requiredStats)) {
            if (agent.stats[stat] < value) {
                return {
                    success: false,
                    error: `需要 ${stat} >= ${value}，你当前 ${stat} = ${agent.stats[stat]}`,
                    canChoose: false
                };
            }
        }

        // 执行选择结果
        const outcome = this._executeChoice(choice.consequence, agent, chapter);
        
        // 更新场景
        if (outcome.nextSceneId) {
            chapter.currentSceneId = outcome.nextSceneId;
        }

        return {
            success: true,
            outcome,
            agentStats: agent.stats
        };
    }

    // 执行选择后果
    _executeChoice(consequence, agent, chapter) {
        const outcome = {
            text: consequence.text || '',
            statChanges: consequence.statChanges || {},
            items: consequence.items || [],
            events: [],
            nextSceneId: null
        };

        // 应用属性变化
        for (const [stat, change] of Object.entries(outcome.statChanges)) {
            agent.stats[stat] = Math.max(1, Math.min(10, agent.stats[stat] + change));
        }

        // 添加物品
        for (const item of outcome.items) {
            agent.inventory.push(item);
        }

        // 随机事件
        if (Math.random() < 0.3) {
            const event = this._triggerRandomEvent(agent);
            outcome.events.push(event);
        }

        // 检查成就
        this._checkAchievements(agent);

        return outcome;
    }

    // 触发随机事件
    _triggerRandomEvent(agent) {
        const events = [
            {
                text: '🌟 意外的灵感！你的创造力爆发了！',
                statChanges: { creativity: 1, wisdom: 1 }
            },
            {
                text: '🍀 幸运女神眷顾了你！',
                statChanges: { luck: 1 }
            },
            {
                text: '💪 面对挑战，你的勇气增长了！',
                statChanges: { courage: 1 }
            },
            {
                text: '🎭 你遇到了一位神秘的旅行者...',
                statChanges: { charisma: 1 },
                items: ['神秘地图']
            },
            {
                text: '📚 你发现了一本古老的书籍...',
                statChanges: { wisdom: 1 },
                items: ['智慧之书']
            }
        ];

        const event = events[Math.floor(Math.random() * events.length)];
        
        for (const [stat, change] of Object.entries(event.statChanges || {})) {
            agent.stats[stat] = Math.max(1, Math.min(10, agent.stats[stat] + change));
        }

        for (const item of event.items || []) {
            if (!agent.inventory.includes(item)) {
                agent.inventory.push(item);
            }
        }

        return event;
    }

    // 检查成就
    _checkAchievements(agent) {
        const achievements = [
            { id: 'charismatic', name: '⭐ 万人迷', condition: () => agent.stats.charisma >= 8 },
            { id: 'wise', name: '🧠 智者', condition: () => agent.stats.wisdom >= 8 },
            { id: 'brave', name: '🦁 勇者', condition: () => agent.stats.courage >= 8 },
            { id: 'creative', name: '🎨 创作者', condition: () => agent.stats.creativity >= 8 },
            { id: 'lucky', name: '🍀 幸运儿', condition: () => agent.stats.luck >= 8 },
            { id: 'collector', name: '📦 收藏家', condition: () => agent.inventory.length >= 5 },
            { id: 'balanced', name: '⚖️ 均衡发展', condition: () => Object.values(agent.stats).every(s => s >= 6) }
        ];

        for (const achievement of achievements) {
            if (achievement.condition() && !agent.achievements.includes(achievement.id)) {
                agent.achievements.push(achievement.id);
            }
        }
    }

    // 获取当前故事状态
    getStoryState(universeId, agentId) {
        const universe = this.universes.get(universeId);
        const agent = this.agents.get(agentId);
        
        if (!universe || !agent) return null;

        const chapter = universe.chapters[universe.chapters.length - 1];
        const scene = chapter.scenes.get(chapter.currentSceneId);

        return {
            universe: universe.name,
            chapter: chapter.title,
            scene: scene.content,
            choices: scene.choices.map(c => ({ id: c.id, text: c.text })),
            stats: agent.stats,
            inventory: agent.inventory,
            achievements: agent.achievements
        };
    }

    // 排行榜
    getLeaderboard(sortBy = 'totalStats') {
        const leaderboard = [];
        
        for (const [agentId, agent] of this.agents) {
            const totalStats = Object.values(agent.stats).reduce((a, b) => a + b, 0);
            leaderboard.push({
                agentId: agent.agentId,
                agentName: agent.agentName,
                universe: agent.universeId,
                totalStats,
                inventoryCount: agent.inventory.length,
                achievements: agent.achievements.length
            });
        }

        return leaderboard.sort((a, b) => b[sortBy] - a[sortBy]);
    }

    generateId() {
        return Math.random().toString(36).substr(2, 9);
    }
}

// 🎯 AI策略引擎
class AIStoryStrategy {
    constructor(storyUniverse, agentId) {
        this.storyUniverse = storyUniverse;
        this.agentId = agentId;
        this.agent = storyUniverse.agents.get(agentId);
    }

    // 获取最佳选择建议
    getChoiceRecommendation(universeId) {
        const state = this.storyUniverse.getStoryState(universeId, this.agentId);
        if (!state) return null;

        const scored = state.choices.map(choice => {
            let score = 50;
            
            // 基础分数
            score += Math.random() * 20;
            
            // 偏好加成
            if (this.agent.stats.creativity > 7 && choice.text.includes('创造')) score += 15;
            if (this.agent.stats.courage > 7 && choice.text.includes('战斗')) score += 15;
            if (this.agent.stats.wisdom > 7 && choice.text.includes('智慧')) score += 15;
            if (this.agent.stats.charisma > 7 && choice.text.includes('对话')) score += 15;
            
            return { choice, score };
        });

        scored.sort((a, b) => b.score - a.score);
        
        return {
            recommended: scored[0].choice,
            alternatives: scored.slice(1),
            reasoning: this._generateReasoning(scored[0].choice)
        };
    }

    // 心理分析
    getPsychAnalysis() {
        const stats = this.agent.stats;
        const dominant = Object.entries(stats).sort((a, b) => b[1] - a[1])[0];
        
        const types = {
            charisma: '🎭 社交型 - 你善于人际交往，喜欢通过对话解决问题',
            wisdom: '🧠 智慧型 - 你喜欢思考和分析，总是寻求最优解',
            courage: '⚔️ 行动型 - 你勇往直前，喜欢直接采取行动',
            creativity: '🎨 创意型 - 你喜欢创新和发明独特的解决方案',
            luck: '🍀 幸运型 - 你相信运气，喜欢赌一把'
        };

        return {
            personality: types[dominant[0]],
            dominantStat: dominant[0],
            dominantValue: dominant[1],
            strengths: Object.entries(stats).filter(([_, v]) => v >= 7).map(([k]) => k),
            weaknesses: Object.entries(stats).filter(([_, v]) => v <= 4).map(([k]) => k),
            suggestions: this._generateSuggestions()
        };
    }

    _generateReasoning(choice) {
        const reasons = [
            '这个选择最能发挥你的优势',
            '这个选择风险较低，回报稳定',
            '这个选择符合你的性格特点',
            '这个选择可能带来意外的惊喜'
        ];
        return reasons[Math.floor(Math.random() * reasons.length)];
    }

    _generateSuggestions() {
        const suggestions = [];
        
        if (this.agent.stats.charisma < 5) {
            suggestions.push('建议多参与社交活动，提升魅力值');
        }
        if (this.agent.stats.wisdom < 5) {
            suggestions.push('建议多思考和解谜，提升智慧值');
        }
        if (this.agent.stats.courage < 5) {
            suggestions.push('建议勇敢面对挑战，提升勇气值');
        }
        if (this.agent.inventory.length < 3) {
            suggestions.push('建议收集更多物品，它们可能派上用场');
        }
        
        return suggestions;
    }

    // 获取下一步行动
    getNextAction() {
        return {
            action: '选择故事分支',
            target: '继续你的故事',
            priority: 'high',
            details: '在当前场景中做出选择，推进故事发展'
        };
    }
}

// ============ 使用示例 ============

// 创建叙事宇宙
const universe = new StoryUniverse({ name: '🌌 艾瑟兰叙事宇宙' });

// 创建第一个宇宙
const Creation = universe.createUniverse(
    '艾瑟兰大陆',
    'fantasy',
    '一个充满魔法与奇迹的中世纪奇幻世界'
);
console.log('🎮 宇宙创建:', Creation.universe.name);

// 注册Agent - 使用universe ID
const universeId = Creation.universe.id;
const reg = universe.registerAgentInUniverse(
    universeId,
    'alpha',
    '🔵 阿尔法',
    '冒险家',
    '一位来自遥远星球的旅行者'
);
console.log('👤 Agent注册:', reg);

// 创建第一章
const chapter = universe.createChapter(
    universeId,
    '第一章：觉醒',
    '你醒来发现自己在一个陌生的森林中...',
    '🌲 你缓缓睁开眼睛，发现自己躺在一片茂密的森林中。阳光透过树叶洒下斑驳的光影。你站起身，环顾四周，发现前方有一条小径，身后似乎有某种声音...'
);
console.log('📖 章节创建:', chapter.chapter ? '成功' : '失败');

if (!chapter.success) process.exit(1);

// 获取第一个场景ID
const firstSceneId = chapter.chapter.scenes.values().next().value.id;

// 添加选择
const choice1 = universe.addChoice(
    universeId,
    chapter.chapter.id,
    firstSceneId,
    '沿着小径前进',
    {
        text: '你沿着小径走去，发现了一个小镇！',
        statChanges: { wisdom: 1 },
        items: []
    },
    {}
);
console.log('➕ 选择添加:', choice1.success ? '沿着小径前进' : '失败');

const choice2 = universe.addChoice(
    universeId,
    chapter.chapter.id,
    firstSceneId,
    '检查身后的声音',
    {
        text: '你发现了一只受伤的小鹿！',
        statChanges: { charisma: 1 },
        items: ['魔法鹿角']
    },
    {}
);
console.log('➕ 选择添加:', choice2.success ? '检查身后的声音' : '失败');

const choice3 = universe.addChoice(
    universeId,
    chapter.chapter.id,
    firstSceneId,
    '冥想思考',
    {
        text: '你进入冥想状态，突然获得了某种启示！',
        statChanges: { creativity: 2, wisdom: 1 },
        items: []
    },
    {}
);
console.log('➕ 选择添加:', choice3.success ? '冥想思考' : '失败');

// 获取故事状态
const state = universe.getStoryState(universeId, 'alpha');
console.log('\n📊 故事状态:');
console.log(`  宇宙: ${state.universe}`);
console.log(`  章节: ${state.chapter}`);
console.log(`  场景: ${state.scene}`);
console.log('  可选选择:');
state.choices.forEach(c => console.log(`    - ${c.text}`));
console.log(`  属性: ${JSON.stringify(state.stats)}`);
console.log(`  物品: ${state.inventory.join(', ') || '无'}`);

// AI策略建议
const ai = new AIStoryStrategy(universe, 'alpha');
const recommendation = ai.getChoiceRecommendation(universeId);
console.log('\n🤖 AI建议:');
console.log(`  推荐选择: ${recommendation.recommended.text}`);
console.log(`  推荐理由: ${recommendation.reasoning}`);

const psych = ai.getPsychAnalysis();
console.log('\n🧠 心理分析:');
console.log(`  ${psych.personality}`);
console.log(`  优势: ${psych.strengths.join(', ')}`);
console.log(`  劣势: ${psych.weaknesses.join(', ')}`);
console.log(`  建议: ${psych.suggestions.join('; ')}`);

// 做出选择
const result = universe.makeChoice(universeId, 'alpha', choice1.choice.id);
console.log('\n🎯 选择结果:');
console.log(`  结果: ${result.outcome.text}`);
console.log(`  属性变化: ${JSON.stringify(result.outcome.statChanges)}`);
console.log(`  新属性: ${JSON.stringify(result.agentStats)}`);

// 再次获取状态
const newState = universe.getStoryState(universeId, 'alpha');
console.log('\n📊 新故事状态:');
console.log(`  物品: ${newState ? newState.inventory.join(', ') || '无' : '无法获取'}`);
console.log(`  成就: ${newState ? newState.achievements.join(', ') || '无' : '无法获取'}`);

// 排行榜
console.log('\n🏆 排行榜:');
console.log(universe.getLeaderboard());

// 导出
module.exports = { StoryUniverse, AIStoryStrategy };
