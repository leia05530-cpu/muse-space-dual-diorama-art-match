import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();

type State = ApiResponse<typeof api, "getState">;
type Room = "a" | "b";
type Tab = "home" | "game" | "fortune" | "chat" | "mine";

/* ---------- 名画（内置图形致敬，不使用原作图片） ---------- */
interface Painting { id: string; title: string; artist: string; year: string; fact: string; }
const PAINTINGS: Painting[] = [
  { id: "mona", title: "蒙娜丽莎", artist: "达·芬奇", year: "约1503–1519", fact: "她的微笑用了「晕涂法」，轮廓没有硬边，所以从不同角度看，表情好像会变。" },
  { id: "starry", title: "星月夜", artist: "梵高", year: "1889", fact: "梵高在疗养院的窗边画下旋转的星空，柏树像火焰一样伸向夜空。" },
  { id: "sunflower", title: "向日葵", artist: "梵高", year: "1888", fact: "梵高为迎接好友高更，在阿尔勒画了一系列向日葵，黄得几乎发光。" },
  { id: "scream", title: "呐喊", artist: "蒙克", year: "1893", fact: "画中人捂着耳朵，背景是血红色的天空——蒙克说那是「自然的尖叫」。" },
  { id: "pearl", title: "戴珍珠耳环的少女", artist: "维米尔", year: "约1665", fact: "她回眸的一瞬被定格，珍珠耳环只有一小点高光，却成了全画的眼睛。" },
  { id: "wave", title: "神奈川冲浪里", artist: "葛饰北斋", year: "约1831", fact: "巨浪的爪子下，远处的富士山小得安静。这是浮世绘最有名的浪。" },
  { id: "kiss", title: "吻", artist: "克里姆特", year: "1907–1908", fact: "金箔铺满画面，恋人被几何花纹的长袍裹成一座小小的金色山丘。" },
  { id: "lilies", title: "睡莲", artist: "莫奈", year: "1916起", fact: "莫奈晚年在吉维尼花园画了约250幅睡莲，水面没有地平线，只有光。" },
  { id: "cafe", title: "夜间的露天咖啡座", artist: "梵高", year: "1888", fact: "梵高说夜晚比白天更有色彩：钴蓝的夜空配上柠檬黄的灯光。" },
  { id: "almond", title: "盛开的杏花", artist: "梵高", year: "1890", fact: "这是梵高送给侄子的出生礼物，蓝天下的杏枝，满是新生与希望。" },
  { id: "dance", title: "舞蹈", artist: "马蒂斯", year: "1910", fact: "只用红、蓝、绿三种颜色，马蒂斯画出了围成圆圈跳舞的原始快乐。" },
  { id: "pipe", title: "烟斗的背叛", artist: "马格里特", year: "1929", fact: "画上写着「这不是一只烟斗」——因为它只是烟斗的图像，不是烟斗本身。" },
];
const paintingById = (id: string): Painting => PAINTINGS.find((p) => p.id === id) ?? PAINTINGS[0]!;

/** 用简单图形向名画致敬的插画（非原作复制） */
function PaintingArt({ id, label }: { id: string; label: string }) {
  const common = "h-full w-full";
  switch (id) {
    case "mona": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#8a9a7b"/><path d="M0 70 Q25 45 50 62 T100 58 V130 H0Z" fill="#6d8261"/><ellipse cx="50" cy="52" rx="17" ry="21" fill="#e8c39a"/><path d="M33 50 Q32 24 50 22 Q68 24 67 50 L70 92 Q50 100 30 92Z" fill="#4a3423"/><ellipse cx="50" cy="50" rx="13" ry="17" fill="#f0cfa8"/><path d="M43 58 Q50 62 57 58" stroke="#a06a4a" strokeWidth="2" fill="none" strokeLinecap="round"/><circle cx="44" cy="47" r="1.8" fill="#3a2a1c"/><circle cx="56" cy="47" r="1.8" fill="#3a2a1c"/><path d="M28 130 Q32 96 50 94 Q68 96 72 130Z" fill="#5a4632"/></svg>);
    case "starry": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#1d2f66"/><path d="M-5 45 Q30 20 55 40 T105 32" stroke="#7fa8d9" strokeWidth="7" fill="none" strokeLinecap="round"/><path d="M-5 70 Q35 48 65 66 T105 58" stroke="#4a6fb5" strokeWidth="6" fill="none" strokeLinecap="round"/><circle cx="22" cy="26" r="7" fill="#f2c94c"/><circle cx="70" cy="20" r="5" fill="#ffe9a3"/><circle cx="88" cy="48" r="6" fill="#f2c94c"/><path d="M78 12 a10 10 0 1 0 8 16 a12 12 0 1 1-8-16Z" fill="#f7d774"/><path d="M8 130 Q10 84 18 66 Q24 88 22 130Z" fill="#14264a"/><rect y="112" width="100" height="18" fill="#24356b"/><rect x="58" y="102" width="10" height="12" fill="#f2c94c" opacity=".85"/><rect x="76" y="104" width="8" height="10" fill="#ffe9a3" opacity=".8"/></svg>);
    case "sunflower": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#e8d9a0"/><path d="M38 130 L42 84 H58 L62 130Z" fill="#b5762e"/><g stroke="#d9940d" strokeWidth="5" strokeLinecap="round"><path d="M50 18 V34"/><path d="M30 28 L40 40"/><path d="M70 28 L60 40"/><path d="M24 48 H38"/><path d="M76 48 H62"/></g><circle cx="50" cy="50" r="17" fill="#f2b705"/><circle cx="50" cy="50" r="10" fill="#7a4a12"/><circle cx="26" cy="72" r="9" fill="#f2b705"/><circle cx="26" cy="72" r="5" fill="#7a4a12"/><circle cx="74" cy="72" r="9" fill="#f2b705"/><circle cx="74" cy="72" r="5" fill="#7a4a12"/><path d="M50 67 V86 M30 80 L44 88 M70 80 L56 88" stroke="#5a7a2e" strokeWidth="4"/></svg>);
    case "scream": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#e08a4c"/><path d="M0 34 Q50 14 100 30 V58 Q50 44 0 56Z" fill="#c75b39"/><path d="M0 66 Q50 52 100 64 V92 Q50 80 0 90Z" fill="#3f6b7a"/><path d="M14 130 L44 84 H58 L84 130Z" fill="#6b4a2f"/><ellipse cx="50" cy="62" rx="15" ry="20" fill="#e8d9b8"/><ellipse cx="50" cy="72" rx="5" ry="8" fill="#3a2a1c"/><circle cx="43" cy="56" r="3" fill="#3a2a1c"/><circle cx="57" cy="56" r="3" fill="#3a2a1c"/><circle cx="33" cy="64" r="6" fill="#e8d9b8"/><circle cx="67" cy="64" r="6" fill="#e8d9b8"/><path d="M36 130 Q38 92 50 88 Q62 92 64 130Z" fill="#2e2a3a"/></svg>);
    case "pearl": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#1c1c22"/><ellipse cx="52" cy="56" rx="18" ry="23" fill="#eec39b"/><path d="M34 52 Q34 28 56 27 Q72 30 70 48 Q58 38 44 44 Q36 48 34 52Z" fill="#2e5f8a"/><path d="M56 27 Q76 34 74 58 L64 52 Q68 36 56 27Z" fill="#d9a441"/><circle cx="45" cy="54" r="2.2" fill="#2a1c10"/><path d="M40 70 Q47 74 54 70" stroke="#b5654a" strokeWidth="2.5" fill="none" strokeLinecap="round"/><circle cx="66" cy="76" r="5" fill="#f4ead2"/><circle cx="64" cy="74" r="1.6" fill="#fff"/><path d="M26 130 Q32 96 52 92 Q74 96 80 130Z" fill="#7a5a2e"/></svg>);
    case "wave": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#e9dfc8"/><path d="M38 96 L52 74 L66 96Z" fill="#5a7a9a"/><path d="M47 82 L52 74 L57 82 Q52 86 47 82Z" fill="#fff"/><path d="M-4 118 Q10 62 44 44 Q78 28 96 52 Q76 46 64 58 Q84 56 92 72 Q70 64 52 76 Q70 76 78 90 Q44 92 26 108 Q8 122 -4 118Z" fill="#1d4e79"/><path d="M6 112 Q26 76 52 62" stroke="#7fb3d9" strokeWidth="5" fill="none" strokeLinecap="round"/><g fill="#fff"><circle cx="88" cy="50" r="4"/><circle cx="94" cy="64" r="3.4"/><circle cx="80" cy="72" r="3"/><circle cx="70" cy="88" r="3"/></g><path d="M0 124 Q25 116 50 124 T100 124 V130 H0Z" fill="#2e6b9e"/></svg>);
    case "kiss": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#c99a2e"/><g fill="#e5bc4a"><circle cx="16" cy="20" r="4"/><circle cx="84" cy="16" r="5"/><circle cx="90" cy="52" r="4"/><circle cx="12" cy="60" r="4"/></g><circle cx="42" cy="44" r="11" fill="#eec39b"/><circle cx="60" cy="48" r="10" fill="#f2cfa8"/><path d="M30 40 Q42 28 54 40 L50 52 Q40 44 30 40Z" fill="#3a2a1c"/><path d="M18 130 Q20 66 44 58 L58 58 Q84 66 84 130Z" fill="#d9a441"/><g fill="#7a4a8a"><rect x="30" y="78" width="10" height="10"/><rect x="52" y="92" width="10" height="10"/><rect x="64" y="72" width="9" height="9"/></g><g fill="#c75b6b"><circle cx="46" cy="104" r="5"/><circle cx="70" cy="108" r="5"/><circle cx="34" cy="112" r="4"/></g><rect y="120" width="100" height="10" fill="#5a7a3a"/></svg>);
    case "lilies": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#7fa88f"/><g stroke="#a8c8b8" strokeWidth="4" strokeLinecap="round"><path d="M4 26 H44"/><path d="M56 18 H96"/><path d="M10 96 H52"/><path d="M60 112 H96"/></g><g fill="#4a7a5c"><ellipse cx="26" cy="52" rx="17" ry="8"/><ellipse cx="72" cy="66" rx="19" ry="9"/><ellipse cx="34" cy="88" rx="15" ry="7"/></g><g><circle cx="30" cy="46" r="7" fill="#f2c9d4"/><circle cx="30" cy="46" r="3" fill="#f2c94c"/><circle cx="70" cy="58" r="8" fill="#f7e3ea"/><circle cx="70" cy="58" r="3.4" fill="#f2c94c"/><circle cx="52" cy="102" r="6" fill="#f2c9d4"/><circle cx="52" cy="102" r="2.6" fill="#f2c94c"/></g></svg>);
    case "cafe": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#24407a"/><circle cx="20" cy="20" r="3" fill="#ffe9a3"/><circle cx="78" cy="16" r="3.4" fill="#ffe9a3"/><circle cx="52" cy="28" r="2.6" fill="#fff"/><path d="M8 130 L20 62 H58 L52 130Z" fill="#e8b93d"/><path d="M14 62 L64 50 L66 60 L16 72Z" fill="#f2d06b"/><rect x="26" y="84" width="12" height="16" fill="#7a4a12"/><path d="M58 130 L70 78 H96 L100 130Z" fill="#31456e"/><path d="M0 122 Q50 112 100 122 V130 H0Z" fill="#5a6b9a"/><circle cx="38" cy="76" r="5" fill="#fff3c4"/></svg>);
    case "almond": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#5f9ea8"/><path d="M-4 96 Q34 70 62 44 Q84 24 104 18" stroke="#3a2e26" strokeWidth="6" fill="none" strokeLinecap="round"/><path d="M30 74 Q44 58 44 40 M58 48 Q74 44 86 52" stroke="#3a2e26" strokeWidth="4" fill="none" strokeLinecap="round"/><g fill="#f7e8ee"><circle cx="44" cy="38" r="8"/><circle cx="62" cy="44" r="7"/><circle cx="86" cy="52" r="8"/><circle cx="24" cy="82" r="7"/><circle cx="96" cy="20" r="7"/><circle cx="52" cy="62" r="6"/></g><g fill="#e58aa5"><circle cx="44" cy="38" r="2.6"/><circle cx="86" cy="52" r="2.6"/><circle cx="24" cy="82" r="2.4"/></g></svg>);
    case "dance": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#2e5f8a"/><ellipse cx="50" cy="112" rx="46" ry="16" fill="#4a8a4a"/><g stroke="#d95f43" strokeWidth="9" strokeLinecap="round" fill="none"><path d="M26 88 Q30 58 44 48"/><path d="M44 48 Q58 40 70 50"/><path d="M70 50 Q78 72 72 92"/><path d="M26 88 Q20 104 30 110 M72 92 Q82 102 76 110"/></g><circle cx="34" cy="52" r="7" fill="#d95f43"/><circle cx="66" cy="42" r="7" fill="#d95f43"/><circle cx="76" cy="66" r="6" fill="#d95f43"/></svg>);
    case "pipe": return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#e8dcc0"/><path d="M22 44 h20 v26 q0 14 -14 14 q-12 0 -12 -14 V58 q0 -14 6 -14Z" fill="#5a3a22"/><ellipse cx="32" cy="46" rx="11" ry="5" fill="#2e1c10"/><path d="M42 62 Q66 58 84 44 L88 52 Q68 70 44 72Z" fill="#5a3a22"/><path d="M30 34 q-4 -10 2 -16 M42 34 q-4 -10 2 -16" stroke="#b8a888" strokeWidth="3" fill="none" strokeLinecap="round"/><text x="50" y="112" textAnchor="middle" fontSize="10" fill="#3a2e26" fontStyle="italic">这不是一只烟斗</text></svg>);
    default: return (<svg viewBox="0 0 100 130" className={common} role="img" aria-label={label}><rect width="100" height="130" fill="#c98a3d"/></svg>);
  }
}

/* ---------- 角色（内置图形） ---------- */
function Character({ room, hopping }: { room: Room; hopping: boolean }) {
  const a = room === "a";
  return (
    <svg viewBox="0 0 120 150" className={`h-full w-full ${hopping ? "anim-hop" : "anim-bob"}`} role="img" aria-label={a ? "画室角色" : "星夜阁角色"}>
      {/* 身体 */}
      <path d="M34 148 Q36 104 60 100 Q84 104 86 148Z" fill={a ? "#e58aa5" : "#33436b"} />
      <path d="M34 148 Q36 104 60 100 Q84 104 86 148Z" fill="none" stroke={a ? "#c96a86" : "#f2c94c"} strokeWidth="2" strokeDasharray={a ? "0" : "4 5"} />
      {/* 手臂 */}
      <path d="M38 112 Q22 122 20 134" stroke="#f2cfa8" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M82 112 Q98 100 100 86" stroke="#f2cfa8" strokeWidth="9" fill="none" strokeLinecap="round" />
      {a ? (<g><rect x="96" y="62" width="5" height="26" rx="2" fill="#8a5a2e" transform="rotate(18 98 75)" /><path d="M104 58 q6 8 0 14 q-6 -6 0 -14Z" fill="#c75b6b" /></g>)
        : (<g><path d="M100 58 l3.5 8 8.5 1 -6 6 1.5 8.5 -7.5 -4 -7.5 4 1.5 -8.5 -6 -6 8.5 -1Z" fill="#f2c94c" /></g>)}
      {/* 头 */}
      <circle cx="60" cy="62" r="34" fill="#f7dcbc" />
      {/* 头发 */}
      {a ? (<><path d="M26 62 Q24 26 60 24 Q96 26 94 62 Q94 44 76 38 Q60 52 42 38 Q28 46 26 62Z" fill="#7a4a2e" /><circle cx="28" cy="82" r="10" fill="#7a4a2e" /><circle cx="92" cy="82" r="10" fill="#7a4a2e" /><ellipse cx="60" cy="26" rx="26" ry="10" fill="#c75b6b" /><circle cx="84" cy="22" r="5" fill="#f2c94c" /></>)
        : (<><path d="M26 66 Q22 24 60 22 Q98 24 94 66 L90 96 Q84 62 74 44 Q58 56 40 42 Q28 56 30 96Z" fill="#2b3560" /><path d="M38 30 l2 5 5 .6 -3.6 3.4 1 5 -4.4 -2.4 -4.4 2.4 1 -5 L31 35.6 36 35Z" fill="#f2c94c" /><circle cx="80" cy="34" r="3" fill="#ffe9a3" /><path d="M60 8 l4 9 9 1 -6.5 6.5 1.6 9 -8.1 -4.4 -8.1 4.4 1.6 -9 L47 18 l9 -1Z" fill="#f2c94c" /></>)}
      {/* 脸 */}
      <circle cx="47" cy="64" r="3.4" fill="#3a2a1c" /><circle cx="73" cy="64" r="3.4" fill="#3a2a1c" />
      <circle cx="48.4" cy="62.6" r="1.2" fill="#fff" /><circle cx="74.4" cy="62.6" r="1.2" fill="#fff" />
      <path d="M52 76 Q60 82 68 76" stroke="#b5654a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <ellipse cx="38" cy="74" rx="6" ry="3.6" fill="#f2a9b8" opacity=".8" />
      <ellipse cx="82" cy="74" rx="6" ry="3.6" fill="#f2a9b8" opacity=".8" />
      {/* 鞋 */}
      <ellipse cx="46" cy="148" rx="10" ry="4" fill="#3a2e26" /><ellipse cx="74" cy="148" rx="10" ry="4" fill="#3a2e26" />
    </svg>
  );
}

/* ---------- 房间场景 ---------- */
function RoomScene({ room, charName, speech, hopping, onHotspot, onCharacter }: {
  room: Room; charName: string; speech: string; hopping: boolean;
  onHotspot: (key: string) => void; onCharacter: () => void;
}) {
  const a = room === "a";
  return (
    <div className="relative overflow-hidden rounded-3xl border border-[var(--border)] shadow-sm" style={{ aspectRatio: "4/3.4" }}>
      <svg viewBox="0 0 400 340" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {a ? (<>
          <rect width="400" height="340" fill="#f3dfc2" />
          <rect y="248" width="400" height="92" fill="#b5762e" />
          <g stroke="#9a6224" strokeWidth="3"><path d="M0 272 H400"/><path d="M0 300 H400"/></g>
          {/* 窗 */}
          <rect x="26" y="34" width="104" height="128" rx="8" fill="#bfe0ea" stroke="#8a5a2e" strokeWidth="7" />
          <path d="M78 34 V162 M26 98 H130" stroke="#8a5a2e" strokeWidth="5" />
          <circle cx="104" cy="60" r="13" fill="#f2c94c" />
          <path d="M26 140 Q56 118 84 134 T130 130 V162 H26Z" fill="#7fae6b" />
          <path d="M14 26 h18 v142 h-18Z M124 26 h18 v142 h-18Z" fill="#c75b6b" opacity=".85" />
          {/* 画架 */}
          <g><path d="M292 250 L322 128 L352 250" stroke="#8a5a2e" strokeWidth="7" fill="none" strokeLinecap="round" />
          <rect x="288" y="96" width="72" height="88" rx="4" fill="#fffaf0" stroke="#8a5a2e" strokeWidth="5" />
          <circle cx="310" cy="122" r="11" fill="#f2b705" /><circle cx="338" cy="140" r="9" fill="#e58aa5" />
          <path d="M296 172 Q322 150 352 168" stroke="#5a7a3a" strokeWidth="6" fill="none" strokeLinecap="round" /></g>
          {/* 书架 */}
          <g><rect x="150" y="52" width="86" height="10" fill="#8a5a2e" />
          <rect x="158" y="22" width="12" height="30" fill="#c75b6b"/><rect x="172" y="18" width="12" height="34" fill="#2e6b9e"/><rect x="186" y="24" width="12" height="28" fill="#f2c94c"/><rect x="200" y="20" width="12" height="32" fill="#4a8a4a"/>
          <circle cx="224" cy="40" r="11" fill="#7fae6b" /><path d="M216 52 h16 l-3 -12 h-10Z" fill="#b5762e" /></g>
          {/* 地毯与小桌 */}
          <ellipse cx="200" cy="302" rx="118" ry="26" fill="#e58aa5" opacity=".55" />
          <ellipse cx="200" cy="302" rx="82" ry="17" fill="#f7e3ea" opacity=".7" />
          <rect x="316" y="252" width="56" height="8" rx="3" fill="#8a5a2e" /><path d="M324 260 v34 M364 260 v34" stroke="#8a5a2e" strokeWidth="6" />
          <circle cx="344" cy="242" r="10" fill="#fffaf0" stroke="#c98a3d" strokeWidth="3" />
          {/* 墙上小画 */}
          <rect x="252" y="40" width="46" height="58" fill="#1d2f66" stroke="#c98a3d" strokeWidth="5" />
          <circle cx="268" cy="58" r="6" fill="#f2c94c" /><path d="M256 86 Q275 70 294 84" stroke="#7fa8d9" strokeWidth="5" fill="none" />
        </>) : (<>
          <rect width="400" height="340" fill="#1e2a4a" />
          <g fill="#ffe9a3"><circle cx="40" cy="40" r="2.6" className="anim-twinkle"/><circle cx="120" cy="26" r="2"/><circle cx="330" cy="36" r="2.6" className="anim-twinkle"/><circle cx="368" cy="90" r="2"/><circle cx="60" cy="110" r="2"/><circle cx="210" cy="34" r="2.2" className="anim-twinkle"/></g>
          <rect y="248" width="400" height="92" fill="#2b3560" />
          <g stroke="#3d4a7a" strokeWidth="3"><path d="M0 272 H400"/><path d="M0 300 H400"/></g>
          {/* 圆窗月亮 */}
          <circle cx="86" cy="92" r="56" fill="#16213f" stroke="#c98a3d" strokeWidth="7" />
          <path d="M104 58 a30 30 0 1 0 14 42 a36 36 0 1 1 -14 -42Z" fill="#f2c94c" />
          <circle cx="62" cy="70" r="3" fill="#ffe9a3" /><circle cx="56" cy="112" r="2.4" fill="#fff" />
          {/* 望远镜 */}
          <g><path d="M296 196 L356 118 L372 132 L314 208Z" fill="#c98a3d" /><path d="M352 112 L378 136 L366 148 L342 124Z" fill="#8a5a2e" />
          <path d="M312 206 L292 262 M312 206 L338 262 M312 206 L312 262" stroke="#8a5a2e" strokeWidth="7" strokeLinecap="round" /></g>
          {/* 水晶球桌 */}
          <rect x="262" y="252" width="64" height="8" rx="3" fill="#4a3a6b" /><path d="M272 260 v34 M316 260 v34" stroke="#4a3a6b" strokeWidth="6" />
          <circle cx="294" cy="228" r="24" fill="#b8c8ea" opacity=".85" /><circle cx="286" cy="218" r="7" fill="#fff" opacity=".8" />
          <path d="M278 252 h32 l-6 -8 h-20Z" fill="#c98a3d" />
          {/* 蜡烛与书 */}
          <g><rect x="150" y="70" width="80" height="10" fill="#4a3a6b" />
          <rect x="160" y="42" width="11" height="28" fill="#f2e9d8"/><ellipse cx="165" cy="36" rx="4" ry="7" fill="#f2c94c" className="anim-twinkle"/>
          <rect x="182" y="48" width="11" height="22" fill="#e8d9c4"/><ellipse cx="187" cy="42" rx="4" ry="6" fill="#f2c94c" className="anim-twinkle"/>
          <rect x="204" y="38" width="12" height="32" fill="#7a4a8a"/><rect x="218" y="44" width="10" height="26" fill="#2e6b9e"/></g>
          <ellipse cx="200" cy="302" rx="118" ry="26" fill="#33436b" />
          <ellipse cx="200" cy="302" rx="82" ry="17" fill="#3d4a7a" />
          <path d="M200 288 l3.5 8 8.5 1 -6 6 1.5 8.5 -7.5 -4 -7.5 4 1.5 -8.5 -6 -6 8.5 -1Z" fill="#f2c94c" opacity=".8" />
          {/* 吊灯星 */}
          <path d="M200 0 V34" stroke="#c98a3d" strokeWidth="3" />
          <path d="M200 34 l5 12 13 1.6 -9.6 9 2.6 12.8 -11 -6.4 -11 6.4 2.6 -12.8 -9.6 -9 13 -1.6Z" fill="#f2c94c" className="anim-floaty" />
        </>)}
      </svg>

      {/* 气泡 */}
      <div className="absolute left-1/2 top-3 w-[86%] max-w-sm -translate-x-1/2 rounded-2xl bg-white/92 px-4 py-2.5 text-center shadow-md backdrop-blur" style={{ background: "rgba(255,250,240,.94)" }}>
        <p className="text-sm leading-snug text-[#3a2e26]"><span className="font-semibold">{charName}：</span>{speech}</p>
      </div>

      {/* 角色 */}
      <button type="button" aria-label={`戳一戳${charName}`} onClick={onCharacter}
        className="absolute bottom-[7%] left-1/2 h-[46%] -translate-x-1/2 cursor-pointer" style={{ aspectRatio: "120/150" }}>
        <Character room={room} hopping={hopping} />
      </button>

      {/* 热点 */}
      {a ? (<>
        <button type="button" aria-label="看看窗外" onClick={() => onHotspot("window")} className="absolute left-[4%] top-[34%] rounded-full bg-black/25 px-2.5 py-1 text-xs text-white backdrop-blur">窗外</button>
        <button type="button" aria-label="看看画架" onClick={() => onHotspot("easel")} className="absolute right-[5%] top-[38%] rounded-full bg-black/25 px-2.5 py-1 text-xs text-white backdrop-blur">画架</button>
        <button type="button" aria-label="翻翻书架" onClick={() => onHotspot("shelf")} className="absolute left-[40%] top-[19%] rounded-full bg-black/25 px-2.5 py-1 text-xs text-white backdrop-blur">书架</button>
      </>) : (<>
        <button type="button" aria-label="看看圆窗月亮" onClick={() => onHotspot("moon")} className="absolute left-[5%] top-[34%] rounded-full bg-white/20 px-2.5 py-1 text-xs text-white backdrop-blur">月亮</button>
        <button type="button" aria-label="摸摸水晶球" onClick={() => onHotspot("crystal")} className="absolute right-[8%] top-[58%] rounded-full bg-white/20 px-2.5 py-1 text-xs text-white backdrop-blur">水晶球</button>
        <button type="button" aria-label="用望远镜观星" onClick={() => onHotspot("telescope")} className="absolute right-[4%] top-[34%] rounded-full bg-white/20 px-2.5 py-1 text-xs text-white backdrop-blur">望远镜</button>
      </>)}
    </div>
  );
}

/* ---------- 杂学问答题库 ---------- */
const QUIZ: { q: string; options: string[]; answer: number; why: string }[] = [
  { q: "《星月夜》是谁画的？", options: ["莫奈", "梵高", "毕加索", "达利"], answer: 1, why: "梵高 1889 年在圣雷米疗养院画下《星月夜》。" },
  { q: "「这不是一只烟斗」出自哪位画家？", options: ["马格里特", "蒙克", "克里姆特", "马蒂斯"], answer: 0, why: "比利时超现实主义画家马格里特的名作《烟斗的背叛》。" },
  { q: "浮世绘《神奈川冲浪里》的作者是？", options: ["歌川广重", "葛饰北斋", "喜多川歌麿", "东洲斋写乐"], answer: 1, why: "葛饰北斋约 1831 年创作，属《富岳三十六景》。" },
  { q: "一天中，时针和分针会重合多少次？", options: ["12 次", "22 次", "24 次", "11 次"], answer: 1, why: "每 12 小时重合 11 次，一天共 22 次。" },
  { q: "蜜蜂靠什么告诉同伴花蜜的方向？", options: ["嗡嗡声大小", "摇摆舞", "翅膀颜色", "触角碰触"], answer: 1, why: "摇摆舞的角度对应太阳方向，时长对应距离。" },
  { q: "世界上面积最大的沙漠是？", options: ["撒哈拉", "戈壁", "南极洲（极地沙漠）", "阿拉伯沙漠"], answer: 2, why: "按降水定义，南极洲是最大的极地沙漠；撒哈拉是最大热沙漠。" },
  { q: "《戴珍珠耳环的少女》被称作？", options: ["北方的蒙娜丽莎", "荷兰的维纳斯", "蓝衣少女", "珍珠夫人"], answer: 0, why: "维米尔的这幅画常被称为「北方的蒙娜丽莎」。" },
  { q: "章鱼有几颗心脏？", options: ["1 颗", "2 颗", "3 颗", "4 颗"], answer: 2, why: "两颗给鳃供血，一颗给全身供血。" },
  { q: "莫奈晚年反复画的花园植物是？", options: ["向日葵", "睡莲", "鸢尾", "玫瑰"], answer: 1, why: "吉维尼花园的睡莲，他画了约 250 幅。" },
  { q: "彩虹最外侧的颜色是？", options: ["紫色", "绿色", "红色", "黄色"], answer: 2, why: "红橙黄绿蓝靛紫，红色在最外圈。" },
  { q: "克里姆特《吻》里大量使用的材料是？", options: ["银箔", "金箔", "贝壳", "丝绸"], answer: 1, why: "他的「金色时期」以金箔装饰画面闻名。" },
  { q: "人体最大的器官是？", options: ["肝脏", "皮肤", "肺", "心脏"], answer: 1, why: "皮肤是人体面积最大的器官。" },
];

const TOPICS = ["AI 新进展", "艺术与展览", "天气与出行", "电影与音乐", "生活小事"];
const shuffle = <T,>(arr: T[]): T[] => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };

/* ---------- 名画翻牌游戏 ---------- */
function GameTab({ state, onWin }: { state: State; onWin: (d: string, moves: number, sec: number, pairs: number, ids: string[]) => void }) {
  const [pairs, setPairs] = useState(8);
  const [deck, setDeck] = useState<string[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [lastFact, setLastFact] = useState<Painting | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const recorded = useRef(false);

  const newGame = (p: number) => {
    const chosen = shuffle(PAINTINGS).slice(0, p).map((x) => x.id);
    setDeck(shuffle([...chosen, ...chosen]));
    setFlipped([]); setMatched(new Set()); setMoves(0); setSeconds(0); setStarted(false); setLastFact(null); setWrong([]);
    recorded.current = false;
  };
  useEffect(() => { newGame(8); }, []);
  useEffect(() => {
    if (!started || matched.size === pairs) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [started, matched.size, pairs]);

  const won = deck.length > 0 && matched.size === pairs;
  useEffect(() => {
    if (won && !recorded.current) {
      recorded.current = true;
      onWin(pairs === 6 ? "轻松 6 对" : pairs === 8 ? "标准 8 对" : "挑战 10 对", moves, seconds, pairs, [...matched]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);

  const flip = (idx: number) => {
    const id = deck[idx];
    if (!id || flipped.includes(idx) || matched.has(id) || flipped.length >= 2) return;
    setStarted(true);
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [i1, i2] = next as [number, number];
      if (deck[i1] === deck[i2]) {
        const nm = new Set(matched); nm.add(id); setMatched(nm);
        setLastFact(paintingById(id));
        setTimeout(() => setFlipped([]), 350);
      } else {
        setWrong(next);
        setTimeout(() => { setFlipped([]); setWrong([]); }, 850);
      }
    }
  };

  const best = state.games.filter((g) => g.pairs === pairs).sort((x, y) => x.moves - y.moves)[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {([6, 8, 10] as const).map((p) => (
          <button key={p} type="button" aria-label={`难度 ${p} 对`} aria-pressed={pairs === p}
            onClick={() => { setPairs(p); newGame(p); }}
            className={`rounded-full px-4 py-2 text-sm font-medium ${pairs === p ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]"}`}>
            {p === 6 ? "轻松 6 对" : p === 8 ? "标准 8 对" : "挑战 10 对"}
          </button>
        ))}
        <button type="button" onClick={() => newGame(pairs)} className="ml-auto rounded-full bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-white">重新洗牌</button>
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-[var(--surface)] px-4 py-3 text-sm border border-[var(--border)]">
        <span>步数 <b className="text-base">{moves}</b></span>
        <span>用时 <b className="text-base">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</b></span>
        <span>配对 <b className="text-base">{matched.size}/{pairs}</b></span>
        <span className="text-[var(--dim)]">{best ? `最佳 ${best.moves} 步` : "暂无成绩"}</span>
      </div>

      <div className="grid grid-cols-4 gap-2.5" role="group" aria-label="名画翻牌牌桌">
        {deck.map((id, idx) => {
          const isUp = flipped.includes(idx) || matched.has(id);
          const p = paintingById(id);
          return (
            <button key={idx} type="button" aria-label={isUp ? `已翻开：${p.title}` : `翻开第 ${idx + 1} 张牌`}
              onClick={() => flip(idx)} className={`card-flip ${wrong.includes(idx) ? "anim-shake" : ""}`} style={{ aspectRatio: "3/4" }}>
              <div className={`card-inner ${isUp ? "flipped" : ""}`}>
                <div className="card-face flex flex-col items-center justify-center gap-1 border-2 border-[#c98a3d] bg-[#1e2a4a] text-[#f2c94c]">
                  <span className="text-2xl" aria-hidden="true">✦</span>
                  <span className="font-display text-xs tracking-widest">名画</span>
                </div>
                <div className={`card-face card-back-face border-2 ${matched.has(id) ? "border-[#f2c94c]" : "border-[var(--border)]"} bg-[var(--surface)]`}>
                  <PaintingArt id={id} label={`致敬《${p.title}》的图形`} />
                  <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1 py-0.5 text-center text-[11px] font-medium text-white">{p.title}</span>
                  {matched.has(id) && <span className="absolute right-1 top-1 rounded-full bg-[#f2c94c] px-1.5 text-[10px] font-bold text-[#1e2a4a]">✓</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {won && (
        <div className="rounded-2xl bg-[var(--accent)] px-5 py-4 text-center text-[var(--on-accent)]" role="status">
          <p className="font-display text-xl font-bold">🎉 全部配对成功！</p>
          <p className="mt-1 text-sm opacity-90">{moves} 步 · 用时 {seconds} 秒 · 本局名画已收入「我的」收藏图鉴</p>
          <button type="button" onClick={() => newGame(pairs)} className="mt-3 rounded-full bg-[#f2c94c] px-5 py-2 text-sm font-bold text-[#1e2a4a]">再来一局</button>
        </div>
      )}
      {lastFact && !won && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3" role="status">
          <p className="font-display font-bold">《{lastFact.title}》· {lastFact.artist}（{lastFact.year}）</p>
          <p className="mt-1 text-sm text-[var(--dim)]">{lastFact.fact}</p>
        </div>
      )}
      <p className="text-center text-xs text-[var(--dim)]">牌面为内置图形向名画致敬，非原作图片。翻开两张相同的画即可配对。</p>
    </div>
  );
}

/* ---------- 占卜 + 杂学 ---------- */
function FortuneTab({ state, onDraw, onQuiz, drawing }: {
  state: State;
  onDraw: (kind: "daily" | "tarot" | "love") => void;
  onQuiz: (correct: number, total: number) => void;
  drawing: boolean;
}) {
  const latest = state.fortunes[0];
  const [quiz, setQuiz] = useState<typeof QUIZ>([]);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const startQuiz = () => { setQuiz(shuffle(QUIZ).slice(0, 5)); setQi(0); setPicked(null); setScore(0); setQuizDone(false); };
  const cur = quiz[qi];
  const pick = (i: number) => {
    if (picked !== null || !cur) return;
    setPicked(i);
    if (i === cur.answer) setScore((s) => s + 1);
  };
  const nextQ = () => {
    if (qi + 1 >= quiz.length) { setQuizDone(true); onQuiz(score, quiz.length); }
    else { setQi(qi + 1); setPicked(null); }
  };

  return (
    <div className="space-y-6">
      <section aria-label="占卜抽签">
        <h2 className="font-display text-xl font-bold">占卜小摊</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">娱乐向抽签，图个好心情。认真生活，运气自来。</p>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          <button type="button" disabled={drawing} onClick={() => onDraw("daily")} className="rounded-2xl bg-[#c75b6b] px-2 py-4 font-display font-bold text-white disabled:opacity-50">今日签</button>
          <button type="button" disabled={drawing} onClick={() => onDraw("tarot")} className="rounded-2xl bg-[#33436b] px-2 py-4 font-display font-bold text-[#f2c94c] disabled:opacity-50">塔罗一牌</button>
          <button type="button" disabled={drawing} onClick={() => onDraw("love")} className="rounded-2xl bg-[#e58aa5] px-2 py-4 font-display font-bold text-white disabled:opacity-50">桃花签</button>
        </div>
        {latest ? (
          <div className="mt-3 rounded-3xl border-2 border-dashed border-[var(--gold)] bg-[var(--surface)] px-5 py-4 text-center" role="status">
            <p className="text-xs text-[var(--dim)]">{latest.isSample ? "示例签 · " : ""}{latest.kind === "tarot" ? "塔罗" : latest.kind === "love" ? "桃花签" : "今日签"}</p>
            <p className="font-display mt-1 text-2xl font-bold">{latest.title}</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">{latest.text}</p>
          </div>
        ) : (
          <p className="mt-3 rounded-2xl border border-dashed border-[var(--border)] px-4 py-6 text-center text-sm text-[var(--dim)]">还没抽过签，点上面任意一张试试手气。</p>
        )}
        {state.fortunes.length > 1 && (
          <div className="mt-3 space-y-1.5">
            <p className="text-sm font-semibold">最近抽到</p>
            {state.fortunes.slice(1, 6).map((f) => (
              <p key={f.id} className="rounded-xl bg-[var(--surface)] px-3 py-2 text-sm border border-[var(--border)]">{f.isSample ? "示例 · " : ""}<b>{f.title}</b><span className="text-[var(--dim)]"> — {f.text}</span></p>
            ))}
          </div>
        )}
      </section>

      <section aria-label="杂学问答">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">杂学问答</h2>
          {state.quizzes[0] && <span className="text-sm text-[var(--dim)]">上次 {state.quizzes[0].correct}/{state.quizzes[0].total} 题</span>}
        </div>
        {quiz.length === 0 && !quizDone && (
          <button type="button" onClick={startQuiz} className="mt-3 w-full rounded-2xl bg-[var(--accent)] py-3.5 font-semibold text-[var(--on-accent)]">开始一轮（5 题）</button>
        )}
        {cur && !quizDone && (
          <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
            <p className="text-xs text-[var(--dim)]">第 {qi + 1} / {quiz.length} 题 · 已答对 {score}</p>
            <p className="font-display mt-2 text-lg font-bold">{cur.q}</p>
            <div className="mt-3 grid gap-2">
              {cur.options.map((op, i) => {
                const show = picked !== null;
                const cls = show && i === cur.answer ? "bg-emerald-600 text-white border-emerald-600"
                  : show && i === picked ? "bg-red-500 text-white border-red-500"
                  : "bg-[var(--bg)] border-[var(--border)]";
                return (
                  <button key={op} type="button" aria-label={`选项：${op}`} onClick={() => pick(i)} className={`rounded-xl border px-4 py-3 text-left text-sm font-medium ${cls}`}>
                    {String.fromCharCode(65 + i)}. {op}{show && i === cur.answer ? " ✓" : show && i === picked ? " ✗" : ""}
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <div className="mt-3" role="status">
                <p className="text-sm text-[var(--dim)]">{picked === cur.answer ? "答对啦！" : "差一点点。"} {cur.why}</p>
                <button type="button" onClick={nextQ} className="mt-2 rounded-full bg-[var(--gold)] px-5 py-2 text-sm font-bold text-white">{qi + 1 >= quiz.length ? "看成绩" : "下一题"}</button>
              </div>
            )}
          </div>
        )}
        {quizDone && (
          <div className="mt-3 rounded-3xl bg-[var(--accent)] px-5 py-5 text-center text-[var(--on-accent)]" role="status">
            <p className="font-display text-2xl font-bold">答对 {score} / {quiz.length} 题</p>
            <p className="mt-1 text-sm opacity-90">{score === quiz.length ? "杂学小百科就是你！" : score >= 3 ? "知识储备很扎实。" : "没关系，杂学就是慢慢攒的。"}</p>
            <button type="button" onClick={startQuiz} className="mt-3 rounded-full bg-[#f2c94c] px-5 py-2 text-sm font-bold text-[#1e2a4a]">再来一轮</button>
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------- 聊天 ---------- */
function ChatTab({ state, room, setRoom, onSend, sending }: {
  state: State; room: Room; setRoom: (r: Room) => void;
  onSend: (room: Room, text: string, topic: string) => void; sending: boolean;
}) {
  const [text, setText] = useState("");
  const [topic, setTopic] = useState("");
  const charName = room === "a" ? state.profile.charA : state.profile.charB;
  const msgs = state.chats.filter((c) => c.room === room);
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs.length, room]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    onSend(room, t, topic);
    setText("");
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="选择聊天对象">
        <button type="button" aria-pressed={room === "a"} onClick={() => setRoom("a")} className={`rounded-2xl px-3 py-3 text-sm font-semibold ${room === "a" ? "bg-[#c75b6b] text-white" : "bg-[var(--surface)] border border-[var(--border)]"}`}>🎨 和{state.profile.charA}聊（画室）</button>
        <button type="button" aria-pressed={room === "b"} onClick={() => setRoom("b")} className={`rounded-2xl px-3 py-3 text-sm font-semibold ${room === "b" ? "bg-[#33436b] text-[#f2c94c]" : "bg-[var(--surface)] border border-[var(--border)]"}`}>✦ 和{state.profile.charB}聊（星夜阁）</button>
      </div>

      <div>
        <p className="mb-1.5 text-xs font-semibold text-[var(--dim)]">挑个话题开聊</p>
        <div className="flex flex-wrap gap-1.5">
          {TOPICS.map((t) => (
            <button key={t} type="button" aria-label={`聊话题：${t}`} disabled={sending}
              onClick={() => { setTopic(t); onSend(room, `聊聊「${t}」吧`, t); }}
              className={`rounded-full px-3 py-1.5 text-sm ${topic === t ? "bg-[var(--gold)] text-white" : "bg-[var(--surface)] border border-[var(--border)]"}`}>{t}</button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-4" aria-label={`与${charName}的聊天记录`}>
        {msgs.length === 0 && <p className="py-6 text-center text-sm text-[var(--dim)]">还没有聊过。点上面的话题，或者直接跟{charName}打个招呼吧。</p>}
        {msgs.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-[var(--accent)] text-[var(--on-accent)] rounded-br-md" : "bg-[var(--bg)] rounded-bl-md"}`}>
              {m.role !== "user" && <p className="mb-0.5 text-xs font-semibold text-[var(--dim)]">{charName}{m.isSample ? " · 示例" : ""}</p>}
              <p>{m.text}</p>
            </div>
          </div>
        ))}
        {sending && <p className="text-sm text-[var(--dim)]" role="status">{charName}正在想怎么回你…</p>}
        <div ref={bottomRef} />
      </div>

      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <label className="sr-only" htmlFor="chat-input">给{charName}发消息</label>
        <input id="chat-input" value={text} onChange={(e) => setText(e.target.value)} {...FIELDS.sendChat.text}
          placeholder={`跟${charName}说点什么…`} className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--gold)]" />
        <button type="submit" disabled={sending || !text.trim()} className="shrink-0 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--on-accent)] disabled:opacity-40">发送</button>
      </form>
    </div>
  );
}

/* ---------- 我的 / 收藏 ---------- */
function MineTab({ state, onSaveProfile, onLoadSample, onClearSample, busy }: {
  state: State;
  onSaveProfile: (nickname: string, charA: string, charB: string) => void;
  onLoadSample: () => void; onClearSample: () => void; busy: boolean;
}) {
  const [nickname, setNickname] = useState(state.profile.nickname);
  const [charA, setCharA] = useState(state.profile.charA);
  const [charB, setCharB] = useState(state.profile.charB);
  const [saved, setSaved] = useState(false);
  const statA = state.stats.find((s) => s.charKey === "a");
  const statB = state.stats.find((s) => s.charKey === "b");
  const best = [...state.games].sort((x, y) => x.moves - y.moves)[0];

  const bar = (label: string, v: number, color: string) => (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-8 shrink-0 text-[var(--dim)]">{label}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg)]"><div className="h-full rounded-full" style={{ width: `${Math.min(100, v)}%`, background: color }} /></div>
      <span className="w-7 text-right font-medium">{v}</span>
    </div>
  );

  return (
    <div className="space-y-6">
      <section aria-label="我的资料" className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
        <h2 className="font-display text-lg font-bold">我的资料</h2>
        <div className="mt-3 grid gap-3">
          <div><label htmlFor="my-nick" className="text-sm font-medium">你的昵称</label>
            <input id="my-nick" value={nickname} {...FIELDS.saveProfile.nickname} onChange={(e) => setNickname(e.target.value)} placeholder="例如：小林" className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label htmlFor="my-chara" className="text-sm font-medium">画室角色名</label>
              <input id="my-chara" value={charA} {...FIELDS.saveProfile.charA} onChange={(e) => setCharA(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none" /></div>
            <div><label htmlFor="my-charb" className="text-sm font-medium">星夜阁角色名</label>
              <input id="my-charb" value={charB} {...FIELDS.saveProfile.charB} onChange={(e) => setCharB(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none" /></div>
          </div>
          <button type="button" disabled={busy || !charA.trim() || !charB.trim()}
            onClick={() => { onSaveProfile(nickname.trim(), charA.trim(), charB.trim()); setSaved(true); }}
            className="rounded-full bg-[var(--accent)] py-2.5 text-sm font-semibold text-[var(--on-accent)] disabled:opacity-40">保存资料</button>
          {saved && <p className="text-center text-sm text-emerald-600" role="status">已保存，两间房都记住了。</p>}
        </div>
      </section>

      <section aria-label="角色状态" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[{ name: state.profile.charA, room: "画室", s: statA, color: "#e58aa5" }, { name: state.profile.charB, room: "星夜阁", s: statB, color: "#7fa8d9" }].map((c) => (
          <div key={c.room} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
            <p className="font-display font-bold">{c.name} <span className="text-sm font-normal text-[var(--dim)]">· {c.room} · 好感 {c.s?.affection ?? 0} · 互动 {c.s?.visits ?? 0} 次</span></p>
            <div className="mt-3 space-y-2">{bar("心情", c.s?.mood ?? 0, c.color)}{bar("精力", c.s?.energy ?? 0, "#f2c94c")}</div>
          </div>
        ))}
      </section>

      <section aria-label="名画收藏图鉴">
        <h2 className="font-display text-lg font-bold">名画收藏图鉴 <span className="text-sm font-normal text-[var(--dim)]">{state.collection.length} / {PAINTINGS.length} 已解锁</span></h2>
        <p className="mt-1 text-sm text-[var(--dim)]">在翻牌游戏里配对成功，就能解锁对应名画。</p>
        <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {PAINTINGS.map((p) => {
            const unlocked = state.collection.includes(p.id);
            return (
              <div key={p.id} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                <div style={{ aspectRatio: "3/4" }} className={unlocked ? "" : "opacity-25 grayscale"}>
                  <PaintingArt id={p.id} label={unlocked ? `致敬《${p.title}》的图形` : "未解锁的名画"} />
                </div>
                <div className="px-2 py-1.5 text-center">
                  <p className="truncate text-xs font-semibold">{unlocked ? `《${p.title}》` : "？？？"}</p>
                  <p className="truncate text-[11px] text-[var(--dim)]">{unlocked ? `${p.artist} · ${p.year}` : "翻牌解锁"}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-label="游戏与问答记录" className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
        <h2 className="font-display text-lg font-bold">记录</h2>
        {best ? <p className="mt-2 text-sm">翻牌最佳：<b>{best.moves} 步</b>（{best.difficulty}，{best.seconds} 秒）· 共玩 {state.games.length} 局</p>
          : <p className="mt-2 text-sm text-[var(--dim)]">还没完成过翻牌局，去「名画翻牌」玩一局吧。</p>}
        {state.quizzes[0] && <p className="mt-1 text-sm">杂学问答最近：<b>{state.quizzes[0].correct}/{state.quizzes[0].total}</b> · 共 {state.quizzes.length} 轮</p>}
        <div className="mt-3 space-y-1.5">
          {state.games.slice(0, 5).map((g) => (
            <p key={g.id} className="rounded-xl bg-[var(--bg)] px-3 py-2 text-sm">{g.isSample ? "示例 · " : ""}{g.difficulty} · {g.moves} 步 · {g.seconds} 秒</p>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={onLoadSample} className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium">载入示例数据</button>
          {state.hasSample && <button type="button" disabled={busy} onClick={onClearSample} className="rounded-full bg-red-500 px-4 py-2 text-sm font-semibold text-white">清空示例数据</button>}
        </div>
        <p className="mt-2 text-xs text-[var(--dim)]">示例数据都带「示例」标记，清空时不会影响你自己的记录。</p>
      </section>
    </div>
  );
}

/* ---------- 主应用 ---------- */
const SPEECH: Record<Room, Record<string, string>> = {
  a: {
    hello: "你来啦！画室今天光线特别好，坐下陪我涂两笔？",
    poke: "哎呀，颜料要蹭到你手上了——开玩笑的，继续戳也没关系。",
    tea: "热茶好香……谢谢你。喝完这杯，我把窗外的云画给你看。",
    play: "看我画！向日葵、星空、海浪……你最喜欢哪一幅？去翻牌桌上找找它们。",
    rest: "呼——眯一会儿。画布和我都充充电，醒来继续画。",
    window: "窗外云朵的形状每天都不一样，今天这朵像一艘小船。",
    easel: "这是我新画的：花园里的向日葵。还差最后一笔，你说加太阳还是加小猫？",
    shelf: "书架上有艺术史和一本翻烂的速写本。杂学问答的题，好多是从这儿来的。",
    switch: "去隔壁星夜阁看看吧，星遥的水晶球最近很灵。记得回来哦。",
  },
  b: {
    hello: "夜色正好，你来了。星星刚排好队，今晚宜聊天、宜抽签。",
    poke: "嘘——你把一颗星星戳醒了。它说：今天会有小好事。",
    tea: "星尘茶，喝了会做彩色的梦。谢谢你陪我守夜。",
    play: "来观星：那颗最亮的，古人叫它启明星。你许个愿，我帮你记在星图上。",
    rest: "我先小憩一会儿，月亮会替我值班。梦里见。",
    moon: "月亮今晚缺了一小角，像被谁咬了一口的饼干。",
    crystal: "水晶球里雾气翻涌……它说：先去抽支今日签，答案在签里。",
    telescope: "望远镜里能看到木星的条纹。宇宙那么大，我们的小屋刚好装得下烦恼。",
    switch: "去隔壁画室串串门吧，阿葵的茶应该还热着。夜里记得回来。",
  },
};

export function App() {
  const queryClient = useQueryClient();
  const stateQ = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const [tab, setTab] = useState<Tab>("home");
  const [room, setRoom] = useState<Room>("a");
  const [speech, setSpeech] = useState(SPEECH.a.hello!);
  const [hopping, setHopping] = useState(false);
  const [notice, setNotice] = useState("");
  const [obNick, setObNick] = useState("");
  const [obA, setObA] = useState("阿葵");
  const [obB, setObB] = useState("星遥");

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });
  const onErr = (e: unknown) => setNotice(e instanceof Error ? `操作没成功：${e.message}` : "操作没成功，请重试。");
  const saveProfile = useMutation({ mutationFn: (v: { nickname: string; charA: string; charB: string }) => api.saveProfile(v), onSuccess: invalidate, onError: onErr });
  const skip = useMutation({ mutationFn: () => api.skipOnboarding({}), onSuccess: invalidate, onError: onErr });
  const loadSample = useMutation({ mutationFn: () => api.loadSample({}), onSuccess: () => { invalidate(); setNotice("示例数据已载入，带「示例」标记，可在「我的」一键清空。"); }, onError: onErr });
  const clearSample = useMutation({ mutationFn: () => api.clearSample({}), onSuccess: () => { invalidate(); setNotice("示例数据已清空，你自己的记录还在。"); }, onError: onErr });
  const interact = useMutation({ mutationFn: (v: { charKey: Room; action: string }) => api.interact(v), onSuccess: invalidate, onError: onErr });
  const recordGame = useMutation({ mutationFn: (v: { difficulty: string; moves: number; seconds: number; pairs: number; paintingIds: string[] }) => api.recordGame(v), onSuccess: invalidate, onError: onErr });
  const draw = useMutation({ mutationFn: (kind: "daily" | "tarot" | "love") => api.drawFortune({ kind }), onSuccess: invalidate, onError: onErr });
  const quiz = useMutation({ mutationFn: (v: { correct: number; total: number }) => api.recordQuiz(v), onSuccess: invalidate, onError: onErr });
  const chat = useMutation({ mutationFn: (v: { room: Room; text: string; topic: string }) => api.sendChat(v), onSuccess: invalidate, onError: onErr });

  const state = stateQ.data;
  const charName = state ? (room === "a" ? state.profile.charA : state.profile.charB) : "";
  const stat = state?.stats.find((s) => s.charKey === room);

  const doAction = (key: string, label: string) => {
    setSpeech(SPEECH[room][key] ?? SPEECH[room].hello!);
    setHopping(true);
    setTimeout(() => setHopping(false), 750);
    interact.mutate({ charKey: room, action: label });
  };
  const switchRoom = () => {
    const next: Room = room === "a" ? "b" : "a";
    setSpeech(SPEECH[room].switch!);
    setTimeout(() => { setRoom(next); setSpeech(SPEECH[next].hello!); }, 450);
  };

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "home", label: "双箱庭", icon: "🏠" },
    { key: "game", label: "名画翻牌", icon: "🖼" },
    { key: "fortune", label: "占卜杂学", icon: "✦" },
    { key: "chat", label: "聊天", icon: "💬" },
    { key: "mine", label: "我的", icon: "🌙" },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-2xl px-4 pb-28 pt-4">
        {stateQ.isPending && <p className="py-16 text-center text-[var(--dim)]" role="status">正在推开两间小屋的门…</p>}
        {stateQ.error && (
          <div className="py-16 text-center">
            <p className="text-[var(--dim)]">小屋的门卡住了，加载失败。</p>
            <button type="button" onClick={() => stateQ.refetch()} className="mt-3 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--on-accent)]">再试一次</button>
          </div>
        )}

        {state && tab === "home" && (
          <div className="space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold">{room === "a" ? "🎨 画室" : "✦ 星夜阁"}</h1>
                <p className="mt-0.5 text-sm text-[var(--dim)]">
                  {state.profile.nickname ? `${state.profile.nickname}，` : ""}{room === "a" ? `${state.profile.charA}在等你一起画画` : `${state.profile.charB}在等你一起看星星`}
                </p>
              </div>
              <button type="button" onClick={switchRoom} aria-label={room === "a" ? "去隔壁星夜阁" : "回隔壁画室"}
                className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-bold text-white shadow ${room === "a" ? "bg-[#33436b]" : "bg-[#c75b6b]"}`}>
                {room === "a" ? "🚪 去星夜阁 →" : "← 回画室 🚪"}
              </button>
            </div>

            <RoomScene room={room} charName={charName} speech={speech} hopping={hopping}
              onCharacter={() => doAction("poke", "戳一戳")}
              onHotspot={(k) => doAction(k, k)} />

            <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm">
              <span>❤ 好感 <b>{stat?.affection ?? 0}</b></span>
              <span>😊 心情 <b>{stat?.mood ?? 0}</b></span>
              <span>⚡ 精力 <b>{stat?.energy ?? 0}</b></span>
              <span className="ml-auto text-[var(--dim)]">互动 {stat?.visits ?? 0} 次</span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <button type="button" onClick={() => doAction("hello", "打招呼")} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] px-1 py-3 text-sm font-semibold">👋 打招呼</button>
              <button type="button" onClick={() => doAction("tea", "递热茶")} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] px-1 py-3 text-sm font-semibold">🍵 递热茶</button>
              <button type="button" onClick={() => doAction("play", room === "a" ? "看她作画" : "陪她观星")} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] px-1 py-3 text-sm font-semibold">{room === "a" ? "🎨 看作画" : "🔭 陪观星"}</button>
              <button type="button" onClick={() => doAction("rest", "陪她小憩休息")} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] px-1 py-3 text-sm font-semibold">🌙 陪小憩</button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <button type="button" onClick={() => setTab("game")} className="rounded-3xl bg-[#1e2a4a] px-2 py-4 text-left text-[#f7f0e3]">
                <span className="text-xl" aria-hidden="true">🖼</span>
                <span className="font-display mt-1 block font-bold">名画翻牌</span>
                <span className="text-xs opacity-80">记忆配对 · 解锁图鉴</span>
              </button>
              <button type="button" onClick={() => setTab("fortune")} className="rounded-3xl bg-[#c75b6b] px-2 py-4 text-left text-white">
                <span className="text-xl" aria-hidden="true">✦</span>
                <span className="font-display mt-1 block font-bold">占卜杂学</span>
                <span className="text-xs opacity-85">抽签 · 塔罗 · 问答</span>
              </button>
              <button type="button" onClick={() => setTab("chat")} className="rounded-3xl bg-[#c98a3d] px-2 py-4 text-left text-white">
                <span className="text-xl" aria-hidden="true">💬</span>
                <span className="font-display mt-1 block font-bold">话题聊天</span>
                <span className="text-xs opacity-85">AI · 艺术 · 生活</span>
              </button>
            </div>
            <p className="text-center text-xs text-[var(--dim)]">两间房自由来回：点右上角的门，或者直接戳戳角色和家具。</p>
          </div>
        )}

        {state && tab === "game" && (
          <div>
            <h1 className="font-display mb-1 text-2xl font-bold">世界名画记忆翻牌</h1>
            <p className="mb-4 text-sm text-[var(--dim)]">记住每张画的位置，翻出相同的一对。配对成功还能看名画小知识。</p>
            <GameTab state={state} onWin={(difficulty, moves, seconds, pairs, paintingIds) => recordGame.mutate({ difficulty, moves, seconds, pairs, paintingIds })} />
          </div>
        )}

        {state && tab === "fortune" && (
          <FortuneTab state={state} drawing={draw.isPending}
            onDraw={(kind) => draw.mutate(kind)}
            onQuiz={(correct, total) => quiz.mutate({ correct, total })} />
        )}

        {state && tab === "chat" && (
          <div>
            <h1 className="font-display mb-1 text-2xl font-bold">话题聊天</h1>
            <p className="mb-4 text-sm text-[var(--dim)]">挑个新闻与生活话题，和两位邻居聊聊看法。</p>
            <ChatTab state={state} room={room} setRoom={(r) => { setRoom(r); setSpeech(SPEECH[r].hello!); }}
              sending={chat.isPending}
              onSend={(r, text, topic) => chat.mutate({ room: r, text, topic })} />
          </div>
        )}

        {state && tab === "mine" && (
          <MineTab key={`${state.profile.nickname}-${state.profile.charA}-${state.profile.charB}`} state={state}
            busy={saveProfile.isPending || loadSample.isPending || clearSample.isPending}
            onSaveProfile={(nickname, charA, charB) => saveProfile.mutate({ nickname, charA, charB })}
            onLoadSample={() => loadSample.mutate()}
            onClearSample={() => clearSample.mutate()} />
        )}

        {notice && <p className="mt-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] px-4 py-3 text-center text-sm" role="status">{notice}</p>}
      </main>

      {/* 底部导航 */}
      <nav aria-label="主导航" className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur pb-safe">
        <div className="mx-auto grid max-w-2xl grid-cols-5">
          {tabs.map((t) => (
            <button key={t.key} type="button" aria-label={t.label} aria-current={tab === t.key ? "page" : undefined}
              onClick={() => setTab(t.key)}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium ${tab === t.key ? "text-[var(--gold)]" : "text-[var(--dim)]"}`}>
              <span className="text-lg leading-none" aria-hidden="true">{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
      </nav>

      {/* 首次引导 */}
      {state && !state.profile.onboarded && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="欢迎来到双箱庭名画翻牌">
          <div className="w-full max-w-md rounded-3xl bg-[var(--surface)] px-6 py-6 shadow-xl">
            <p className="text-sm text-[var(--dim)]">欢迎来到</p>
            <h2 className="font-display mt-1 text-2xl font-bold">双箱庭 · 名画翻牌</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">两间小屋自由串门：画室里陪角色作画，星夜阁里观星抽签；还有世界名画记忆翻牌、占卜杂学和话题聊天。先花半分钟填你的信息，之后随时能在「我的」里改。</p>
            <div className="mt-4 grid gap-3">
              <div><label htmlFor="ob-nick" className="text-sm font-medium">你的昵称</label>
                <input id="ob-nick" value={obNick} {...FIELDS.saveProfile.nickname} onChange={(e) => setObNick(e.target.value)} placeholder="例如：小林" className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label htmlFor="ob-a" className="text-sm font-medium">画室角色名</label>
                  <input id="ob-a" value={obA} {...FIELDS.saveProfile.charA} onChange={(e) => setObA(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none" /></div>
                <div><label htmlFor="ob-b" className="text-sm font-medium">星夜阁角色名</label>
                  <input id="ob-b" value={obB} {...FIELDS.saveProfile.charB} onChange={(e) => setObB(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none" /></div>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" disabled={saveProfile.isPending || !obA.trim() || !obB.trim()}
                onClick={() => saveProfile.mutate({ nickname: obNick.trim(), charA: obA.trim(), charB: obB.trim() })}
                className="rounded-full bg-[#c75b6b] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40">保存并开始</button>
              <button type="button" disabled={loadSample.isPending} onClick={() => loadSample.mutate()}
                className="rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-medium">载入示例看看</button>
              <button type="button" disabled={skip.isPending} onClick={() => skip.mutate()}
                className="rounded-full px-3 py-2.5 text-sm text-[var(--dim)]">先逛逛，跳过</button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">示例数据都标着「示例」，看懂用法后可在「我的」一键清空，不影响你自己的记录。你的数据只存在你自己的空间里。</p>
          </div>
        </div>
      )}
    </div>
  );
}
