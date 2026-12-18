import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

async function ensureBase(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const p = await db.select().from(schema.profile);
  if (p.length === 0) await db.insert(schema.profile).values({ id: 1 });
  const s = await db.select().from(schema.charStats);
  if (s.length === 0) {
    await db.insert(schema.charStats).values([
      { charKey: "a" },
      { charKey: "b" },
    ]);
  }
}

const stateResponse = z.object({
  profile: z.object({ nickname: z.string(), charA: z.string(), charB: z.string(), onboarded: z.boolean() }),
  stats: z.array(z.object({ charKey: z.string(), affection: z.number(), mood: z.number(), energy: z.number(), visits: z.number() })),
  games: z.array(z.object({ id: z.number(), difficulty: z.string(), moves: z.number(), seconds: z.number(), pairs: z.number(), isSample: z.boolean(), createdAt: z.string() })),
  collection: z.array(z.string()),
  chats: z.array(z.object({ id: z.number(), room: z.string(), role: z.string(), text: z.string(), topic: z.string(), isSample: z.boolean() })),
  fortunes: z.array(z.object({ id: z.number(), kind: z.string(), title: z.string(), text: z.string(), isSample: z.boolean(), createdAt: z.string() })),
  quizzes: z.array(z.object({ id: z.number(), correct: z.number(), total: z.number(), isSample: z.boolean() })),
  hasSample: z.boolean(),
});

async function loadState(ctx: Ctx): Promise<z.infer<typeof stateResponse>> {
  await ensureBase(ctx);
  const db = ctx.db<typeof schema>();
  const [p] = await db.select().from(schema.profile);
  const stats = await db.select().from(schema.charStats);
  const games = await db.select().from(schema.gameRecords).orderBy(desc(schema.gameRecords.id)).limit(30);
  const col = await db.select().from(schema.collection);
  const chats = await db.select().from(schema.chatMessages).orderBy(asc(schema.chatMessages.id)).limit(200);
  const fortunes = await db.select().from(schema.fortunes).orderBy(desc(schema.fortunes.id)).limit(30);
  const quizzes = await db.select().from(schema.quizResults).orderBy(desc(schema.quizResults.id)).limit(30);
  const hasSample = [...games, ...chats, ...fortunes, ...quizzes].some((r) => r.isSample === 1) || col.some((c) => c.isSample === 1);
  return {
    profile: { nickname: p?.nickname ?? "", charA: p?.charA ?? "阿葵", charB: p?.charB ?? "星遥", onboarded: (p?.onboarded ?? 0) === 1 },
    stats: stats.map((s) => ({ charKey: s.charKey, affection: s.affection, mood: s.mood, energy: s.energy, visits: s.visits })),
    games: games.map((g) => ({ id: g.id, difficulty: g.difficulty, moves: g.moves, seconds: g.seconds, pairs: g.pairs, isSample: g.isSample === 1, createdAt: g.createdAt.toISOString() })),
    collection: col.map((c) => c.paintingId),
    chats: chats.map((c) => ({ id: c.id, room: c.room, role: c.role, text: c.text, topic: c.topic, isSample: c.isSample === 1 })),
    fortunes: fortunes.map((f) => ({ id: f.id, kind: f.kind, title: f.title, text: f.text, isSample: f.isSample === 1, createdAt: f.createdAt.toISOString() })),
    quizzes: quizzes.map((q) => ({ id: q.id, correct: q.correct, total: q.total, isSample: q.isSample === 1 })),
    hasSample,
  };
}

const FORTUNES: Record<string, { title: string; text: string }[]> = {
  daily: [
    { title: "上上签 · 云开月明", text: "心里挂着的那件事，今天会有个小小的转机。宜主动开口，忌闷头猜测。幸运色：星月黄。" },
    { title: "上签 · 顺水推舟", text: "别和流程较劲，顺着已有的节奏走反而更快。下午适合处理拖了很久的小事。" },
    { title: "中上签 · 慢工出细活", text: "今天的运气藏在细节里。检查一遍再提交，惊喜往往来自认真。" },
    { title: "中签 · 静观其变", text: "先别急着下结论，信息还没到齐。喝杯热饮，傍晚再做决定也不迟。" },
    { title: "上签 · 贵人敲门", text: "一句无心的话可能帮你打开新思路。宜社交、宜请教，忌独处钻牛角尖。" },
    { title: "中上签 · 小步快跑", text: "把大目标拆成十分钟能做完的小块，今天完成三块就是大胜。" },
  ],
  tarot: [
    { title: "星星 · 正位", text: "希望与灵感正在回潮。适合许愿、做计划、把想法画下来。别怕开始得小。" },
    { title: "太阳 · 正位", text: "明朗、坦率、好消息。适合展示自己、约人见面、把快乐分享出去。" },
    { title: "月亮 · 正位", text: "情绪与直觉被放大。梦里或直觉里有线索，但重大决定请等天亮再确认。" },
    { title: "魔术师 · 正位", text: "工具都在你手边了，缺的只是动手。今天适合启动新项目、学新技能。" },
    { title: "节制 · 正位", text: "调和与耐心是关键词。工作与休息、付出与索取，都找找中间点。" },
    { title: "世界 · 正位", text: "一个阶段圆满收尾。适合复盘、归档、庆祝，然后轻装上路。" },
  ],
  love: [
    { title: "桃花签 · 微风", text: "好感藏在日常小事里：一句问候、一次顺路。真诚比技巧管用。" },
    { title: "桃花签 · 暖阳", text: "适合把心里话说得具体一点。对方在意的，是你有没有认真听。" },
    { title: "桃花签 · 细雨", text: "先照顾好自己的节奏。舒服的关系，不需要时刻在线证明。" },
  ],
};

function replyFor(room: string, topic: string, text: string, nickname: string): string {
  const name = nickname ? `${nickname}，` : "";
  const t = text;
  if (/累|困|忙|压力/.test(t)) return room === "a" ? `${name}先坐下歇会儿。画室的窗边有热茶，今天不赶进度，陪你把烦恼画成一朵云，飘走就好。` : `${name}星星说，累的时候不用硬撑。今晚早点休息，明天的运势会替你把路照亮一点。`;
  if (/开心|高兴|好消息|成功/.test(t)) return room === "a" ? `太好了！${name}这份开心值得裱起来挂墙上。快说说，是哪一笔先落下的？` : `${name}我替你记在星图边上了——好事要留痕。接下来想把这份运气用在哪儿？`;
  if (topic === "AI 新进展") return room === "a" ? `${name}最近 AI 画图、写歌、做视频都越来越顺手了。我好奇的是：工具越强，人的审美是不是越重要？你平时会用 AI 帮你做什么？` : `${name}AI 像一颗新星，亮得快，轨迹还在变。我的看法是先学会提问，再谈替代。你最近试过什么新工具吗？`;
  if (topic === "艺术与展览") return room === "a" ? `${name}说到展览，我最爱看原作的笔触——照片里看不到的厚度，站在画前全有了。你最近有想看的展吗？` : `${name}夜里看画别有一番味道。星空、睡莲、海浪……你最想把哪幅名画挂进自己房间？`;
  if (topic === "天气与出行") return room === "a" ? `${name}出门前我总看窗外：云的颜色就是今天的调色盘。你那边今天是什么天气，适合散步吗？` : `${name}出行宜看天时。晴天适合远行，雨天适合窝在屋里读书。你下一次想去哪儿？`;
  if (topic === "电影与音乐") return room === "a" ? `${name}电影的画面感和绘画是亲戚。最近有没有哪一幕，让你想截图当壁纸？` : `${name}音乐是看不见的星图。睡前听慢歌，梦都会排版得整齐一点。你最近单曲循环什么？`;
  if (topic === "生活小事") return room === "a" ? `${name}生活小事最值得画：早餐的热气、楼下的猫。今天有什么小确幸想分享吗？` : `${name}把小事说给我听吧。占卜师的秘密是：认真过日子的人，运气通常不会太差。`;
  const genericA = [`${name}嗯，我在听。刚才那句让我想到一幅画——你继续说，我边听边在心里上色。`, `${name}有意思。要是把这件事画成四格漫画，第一格你会画什么？`, `${name}我记下了。画室的规矩是：烦恼进门先放下，灵感出门再带走。`];
  const genericB = [`${name}星盘转了一小格。我的直觉是：这件事值得你多给它一点时间。你自己怎么想？`, `${name}嗯……水晶球里雾气散了些。把问题说得再具体一点，我陪你一起拆。`, `${name}收到。今晚的星星说，答案往往藏在你已经知道、却没说出口的那部分里。`];
  const pool = room === "a" ? genericA : genericB;
  return pool[Math.floor(Math.random() * pool.length)] ?? pool[0] ?? "嗯，我在听。";
}

export const Actions = {
  getState: defineAction({
    description: "读取双箱庭的全部状态：资料、角色状态、游戏记录、收藏、聊天、占卜与问答成绩。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx) { return loadState(ctx); },
  }),

  saveProfile: defineAction({
    description: "保存首次引导或修改后的资料：你的昵称与两位房间角色的名字。",
    request: z.object({
      nickname: z.string().trim().max(20),
      charA: z.string().trim().min(1).max(12),
      charB: z.string().trim().min(1).max(12),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      await ensureBase(ctx);
      const db = ctx.db<typeof schema>();
      await db.update(schema.profile).set({ nickname: args.nickname, charA: args.charA, charB: args.charB, onboarded: 1 }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  skipOnboarding: defineAction({
    description: "跳过首次引导，先逛逛双箱庭。",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      await ensureBase(ctx);
      const db = ctx.db<typeof schema>();
      await db.update(schema.profile).set({ onboarded: 1 }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  loadSample: defineAction({
    description: "载入带「示例」标记的演示数据，方便先看懂玩法，之后可一键清空。",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      await ensureBase(ctx);
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.gameRecords).where(eq(schema.gameRecords.isSample, 1));
      if (existing.length === 0) {
        await db.insert(schema.gameRecords).values({ difficulty: "标准 8 对", moves: 21, seconds: 96, pairs: 8, isSample: 1 });
        await db.insert(schema.collection).values([
          { paintingId: "starry", isSample: 1 },
          { paintingId: "wave", isSample: 1 },
          { paintingId: "sunflower", isSample: 1 },
        ]).onConflictDoNothing();
        await db.insert(schema.chatMessages).values([
          { room: "a", role: "char", text: "示例：欢迎来画室！点一点画架、窗户和我，都会有反应哦。", topic: "生活小事", isSample: 1 },
          { room: "b", role: "char", text: "示例：星夜阁今晚宜抽签。去「占卜杂学」抽一支今日签吧。", topic: "生活小事", isSample: 1 },
        ]);
        await db.insert(schema.fortunes).values({ kind: "daily", title: "示例 · 上签", text: "示例签文：今天宜翻牌、宜串门、宜把小事做完。", isSample: 1 });
        await db.insert(schema.quizResults).values({ correct: 4, total: 5, isSample: 1 });
      }
      await db.update(schema.profile).set({ onboarded: 1 }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  clearSample: defineAction({
    description: "一键清空所有带「示例」标记的数据，不影响你自己的记录。",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.gameRecords).where(eq(schema.gameRecords.isSample, 1));
      await db.delete(schema.collection).where(eq(schema.collection.isSample, 1));
      await db.delete(schema.chatMessages).where(eq(schema.chatMessages.isSample, 1));
      await db.delete(schema.fortunes).where(eq(schema.fortunes.isSample, 1));
      await db.delete(schema.quizResults).where(eq(schema.quizResults.isSample, 1));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  interact: defineAction({
    description: "与房间角色互动（打招呼、递茶、陪玩等），更新好感、心情与精力。",
    request: z.object({ charKey: z.enum(["a", "b"]), action: z.string().trim().min(1).max(20) }),
    response: z.object({ affection: z.number(), mood: z.number(), energy: z.number() }),
    async handler(ctx, args) {
      await ensureBase(ctx);
      const db = ctx.db<typeof schema>();
      const [s] = await db.select().from(schema.charStats).where(eq(schema.charStats.charKey, args.charKey));
      const cur = s ?? { affection: 10, mood: 70, energy: 70, visits: 0 };
      const rest = /休息|小憩/.test(args.action);
      const next = {
        affection: Math.min(999, cur.affection + 2),
        mood: Math.max(0, Math.min(100, cur.mood + (rest ? 3 : 6))),
        energy: Math.max(0, Math.min(100, cur.energy + (rest ? 18 : -4))),
        visits: cur.visits + 1,
      };
      await db.update(schema.charStats).set(next).where(eq(schema.charStats.charKey, args.charKey));
      ctx.invalidateQueries();
      return { affection: next.affection, mood: next.mood, energy: next.energy };
    },
  }),

  recordGame: defineAction({
    description: "记录一局名画翻牌成绩，并解锁本局出现的名画收藏。",
    request: z.object({
      difficulty: z.string().trim().min(1).max(20),
      moves: z.number().int().min(1).max(999),
      seconds: z.number().int().min(0).max(86400),
      pairs: z.number().int().min(1).max(30),
      paintingIds: z.array(z.string().max(30)).max(30),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.insert(schema.gameRecords).values({ difficulty: args.difficulty, moves: args.moves, seconds: args.seconds, pairs: args.pairs });
      if (args.paintingIds.length > 0) {
        await db.insert(schema.collection).values(args.paintingIds.map((id) => ({ paintingId: id }))).onConflictDoNothing();
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  drawFortune: defineAction({
    description: "抽一支签或一张塔罗牌并保存到占卜记录。",
    request: z.object({ kind: z.enum(["daily", "tarot", "love"]) }),
    response: z.object({ title: z.string(), text: z.string() }),
    async handler(ctx, args) {
      const pool = FORTUNES[args.kind] ?? FORTUNES.daily ?? [];
      const pick = pool[Math.floor(Math.random() * pool.length)] ?? { title: "中签", text: "平常心即是好运气。" };
      const db = ctx.db<typeof schema>();
      await db.insert(schema.fortunes).values({ kind: args.kind, title: pick.title, text: pick.text });
      ctx.invalidateQueries();
      return pick;
    },
  }),

  recordQuiz: defineAction({
    description: "记录一轮杂学问答成绩。",
    request: z.object({ correct: z.number().int().min(0).max(50), total: z.number().int().min(1).max(50) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.insert(schema.quizResults).values({ correct: args.correct, total: args.total });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  sendChat: defineAction({
    description: "给房间角色发一句话（可带新闻/生活话题），角色会回话并保存聊天记录。",
    request: z.object({
      room: z.enum(["a", "b"]),
      text: z.string().trim().min(1).max(300),
      topic: z.string().trim().max(20).default(""),
    }),
    response: z.object({ reply: z.string() }),
    async handler(ctx, args) {
      await ensureBase(ctx);
      const db = ctx.db<typeof schema>();
      const [p] = await db.select().from(schema.profile);
      const reply = replyFor(args.room, args.topic, args.text, p?.nickname ?? "");
      await db.insert(schema.chatMessages).values([
        { room: args.room, role: "user", text: args.text, topic: args.topic },
        { room: args.room, role: "char", text: reply, topic: args.topic },
      ]);
      ctx.invalidateQueries();
      return { reply };
    },
  }),
} satisfies ActionsModule;
