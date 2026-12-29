// shared.js — common utilities across pages

const WP_API = 'https://public-api.wordpress.com/wp/v2/sites/livingtech.education';
const GH_USER = 'henrychao521';

/** Fetch JSON with simple cache (sessionStorage 30 min) */
async function fetchJSON(url, cacheKey, ttlMs = 30 * 60 * 1000) {
  const key = cacheKey || `cache:${url}`;
  try {
    const cached = sessionStorage.getItem(key);
    if (cached) {
      const { ts, data } = JSON.parse(cached);
      if (Date.now() - ts < ttlMs) return data;
    }
  } catch (_) {}

  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const data = await res.json();

  try {
    sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch (_) {}
  return data;
}

/** Format ISO date to "2026年5月10日" */
function formatDate(iso) {
  // 純日期字串（2026-08-31）直接切，不經 Date：new Date('2026-08-31') 會當 UTC 解析，
  // 在 UTC 以西的時區會顯示成前一天。
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
  if (m && !/T\d/.test(iso)) return `${m[1]}/${m[2]}/${m[3]}`;
  const d = new Date(iso);
  return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;
}

/** Strip HTML tags from a string (for excerpts) */
function stripHTML(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

/** Decode HTML entities */
function decodeEntities(s) {
  const tmp = document.createElement('textarea');
  tmp.innerHTML = s;
  return tmp.value;
}

/** Get URL query parameter */
function getQuery(name) {
  return new URLSearchParams(location.search).get(name);
}

/** Truncate by char (CJK-aware fallback to char count) */
function truncate(str, n = 100) {
  return str.length > n ? str.slice(0, n) + '…' : str;
}

// ─────────────── WP API helpers ───────────────

/** Fetch latest posts from WP */
async function fetchWPPosts({ perPage = 12, page = 1, categories = null, search = null } = {}) {
  let url = `${WP_API}/posts?per_page=${perPage}&page=${page}&_fields=id,date,title,excerpt,link,categories,featured_media,jetpack_featured_media_url`;
  if (categories) url += `&categories=${categories}`;
  if (search) url += `&search=${encodeURIComponent(search)}`;
  return fetchJSON(url);
}

/** Fetch all categories (cached) */
async function fetchWPCategories() {
  return fetchJSON(`${WP_API}/categories?per_page=50&_fields=id,name,count,slug`, 'wp:categories', 24*60*60*1000);
}

// ─────────────── Project metadata (manual annotations) ───────────────
// 只標注「目前公開」的 repo；私有 repo 不會出現在 /users/:user/repos 回應裡。
// demo: 線上體驗網址；title/blurb: 中文展示文案（比 repo description 完整）

const PROJECT_META = {
  'x5-roomtour-viewer': {
    theme: 'twin', featured: true, emoji: '🧊',
    title: 'X5 RoomTour — 真實空間 3D 數位孿生',
    blurb: '一支 Insta360 X5 360° 影片 →（COLMAP + Brush）3D 高斯潑濺，重建出照片級、可在瀏覽器走動的空間。第一人稱行走（物理碰撞 + WebXR）、從點雲自動產生建築平面圖與尺寸量測、攝影機即時人流追蹤、校園多樓層擴展。全程 Apple Silicon 本機、無需 NVIDIA / CUDA。',
    tags: ['3D 高斯潑濺', 'COLMAP / Brush', 'PlayCanvas / WebXR', '即時數位孿生'],
    demo: 'https://henrychao521.github.io/x5-roomtour-viewer/',
    cover: '/assets/covers/x5-roomtour.jpg',
    gradient: 'from-cyan-500 via-blue-600 to-indigo-700',
  },
  'home-econ-3dgs-sunlight': {
    theme: 'twin', featured: true, emoji: '🕰️',
    title: '家政 3DGS 光線時光機',
    blurb: '在真實場景的 3D 高斯潑濺上改天色：拖時間拉桿看一天中陽光從窗戶照進來的角度與明暗，可切換日期、天氣（晴、多雲、陰）與窗戶方位。拖曳轉視角、WASD 走動，瀏覽器直接開。',
    tags: ['3D 高斯潑濺', '日照模擬', '日期／天氣／窗向', '瀏覽器即開'],
    demo: 'https://henrychao521.github.io/home-econ-3dgs-sunlight/',
    gradient: 'from-amber-400 via-orange-500 to-indigo-700',
  },
  'pc13110-platform': {
    theme: 'teaching', featured: true, emoji: '📐',
    title: '高中生活科技工程設計學習平台',
    blurb: '對應普通型高中生活科技教科書（趙珩宇 編）的互動學習平台——科技趨勢儀表板、創意思考工具箱、心智圖＋甘特圖專題規劃、電路模擬與虛擬電表，把課本變成瀏覽器裡的工程實驗室。',
    tags: ['工程設計流程', '互動模擬', '高中生活科技', 'Vanilla JS'],
    demo: 'https://henrychao521.github.io/pc13110-platform/',
    gradient: 'from-amber-500 via-orange-500 to-rose-500',
  },
  'livingtech-tools': {
    theme: 'teaching', featured: true, emoji: '🛠️',
    title: '國中生活科技互動教具系列',
    blurb: '線鋸機・電烙鐵・麵包板・3D 印表機・手工具・機構・能源・液壓手臂⋯ 二十多個互動教具（認識→安全→步驟→模擬→應用）＋教師後台班級進度匯整，依翰林版六冊國中生活科技課本擴充，對應 108 課綱。',
    tags: ['20+ 個互動教具', 'Canvas 模擬器', '教師後台', '108 課綱'],
    demo: 'https://henrychao521.github.io/livingtech-tools/',
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
  },
  'taiwan-engineering-geo': {
    theme: 'teaching', featured: true, emoji: '🗺️',
    title: '[教學遊戲] 台灣工程地景 200 選',
    blurb: '200 個台灣工程地景的互動學習活動：看實景照片或衛星空照圖、在地圖上點出位置，揭曉時了解每個工程的設計重點。附教師版學習單與成績驗證碼。',
    tags: ['地圖互動', '200 個地景', '教師學習單'],
    demo: 'https://henrychao521.github.io/taiwan-engineering-geo/',
    gradient: 'from-lime-500 via-green-500 to-emerald-600',
  },
  'emt-course-site': {
    theme: 'teaching', featured: true, emoji: '🚑',
    title: '從工場安全到 EMT-1：初級救護技術員課程介紹',
    blurb: '給高中生的 EMT-1 課程介紹與工場傷害第一時間處置：法源與三級救護技術員、哪裡上課、56 小時課程單元，割傷、燙傷、夾壓傷、異物入眼、觸電、CPR＋AED 的「做什麼／不要做什麼／何時叫 119」。只引用法規、衛福部、消防署等權威原文，每句附出處；9 張操作示意圖、98 題多模型出題並逐題查證的隨機題庫。',
    tags: ['只引用權威原文', '9 張操作示意圖', '98 題查證題庫', '純前端 / 可離線'],
    demo: 'https://henrychao521.github.io/emt-course-site/',
    gradient: 'from-red-600 via-rose-600 to-orange-500',
  },
  'taiwan-housing-dashboard': {
    theme: 'teaching', featured: true, emoji: '🏘️',
    title: '全台房市價量儀表板（實價登錄真實資料）',
    blurb: '用內政部實價登錄開放資料，自己重新計算 2012 年起 22 縣市與臺北 12 區的成屋住宅單價中位數與交易筆數，公寓／大樓／透天分開看，附 95% 信賴區間與「初值」標示。每個數字都能點開看來自哪些原始檔、排除了哪些交易；每一步計算都附研究依據，並可疊上內政部、臺北市、聯徵、央行等官方資料對照。資料識讀教學工具，不是投資建議。',
    tags: ['實價登錄 2012–', '可追溯到原始檔', '方法附研究依據', '官方資料對照'],
    demo: 'https://henrychao521.github.io/taiwan-housing-dashboard/',
    gradient: 'from-teal-600 via-cyan-700 to-slate-800',
  },
  'xindian-flood-sim': {
    theme: 'sim', featured: true, emoji: '🌊',
    title: '臺北市河川淹水模擬器（由新店溪出發）',
    blurb: '從新店溪出發，把淡水河、基隆河、景美溪沿岸 7 個河段都做成互動淹水模擬：調整洪水規模、潮位、雨量與疏散門開關，看哪座水門先被漫過、堤內哪裡會淹。內政部 20 m 實測地形、臺北市 3D 建物、二維淺水波水流、雨水下水道與抽水站排水，3D 動態呈現。教學用簡化模型，不是官方淹水預報。',
    tags: ['7 個河段', '20 m 實測地形＋3D 建物', '二維水流模擬', '疏散門與抽水站'],
    demo: 'https://henrychao521.github.io/xindian-flood-sim/overview/',
    gradient: 'from-sky-600 via-cyan-700 to-blue-900',
  },
  'su-song-clock-tower': {
    theme: 'sim', featured: true, emoji: '🕰️',
    title: '北宋水運儀象臺 — 可以拆開看的 3D 天文鐘塔',
    blurb: '九百多年前，蘇頌用一個水輪同時帶動報時木人、星圖球和觀測儀器。拖曳轉視角、一格一格看擒縱怎麼放行、把整座塔拆開，也可以跳到不同時辰看望筒對準太陽和星星。機構依《新儀象法要》整理，哪些簡化了都寫在說明裡；建築外觀是示意，不是復原圖。',
    tags: ['擒縱與齒輪傳動', '真實恆星與中國星官', '可拆解 3D', '手機可玩'],
    demo: 'https://henrychao521.github.io/su-song-clock-tower/',
    gradient: 'from-amber-700 via-stone-800 to-slate-900',
  },
  'camera-looks': {
    theme: 'aiworks', featured: true, emoji: '📷',
    title: '手邊相機配方本 — GR IV／GR IIIx／RX100 VII',
    blurb: '三台相機可以直接在機身上設定的畫面配方，共 93 組，每組附原作者出處。參數名稱用相機設成繁體中文時畫面上的官方用語，並附英文選單名稱對照原文配方。配方由 Claude 與 Gemini 各自獨立蒐集，重疊部分逐項比對、只有一方找到的再逐頁核對原頁；官方參數依說明書核對。另附 GR IV 刷 LUTSmith 的檢查與還原清單。',
    tags: ['93 組機內配方', '相機官方中文用語', 'Claude×Gemini 交叉核對', '刷機前檢查清單'],
    demo: 'https://henrychao521.github.io/camera-looks/',
    gradient: 'from-stone-800 via-amber-800 to-red-800',
  },
  'island-rush': {
    theme: 'sim', featured: true, emoji: '🛵',
    title: '島嶼疾馳 — 臺灣風開放世界賽車',
    blurb: '在騎樓老街、濱海公路和山道髮夾彎之間自由開車：車輛物理自己寫，車流會停紅燈、跟車，也能開自動駕駛看它怎麼開。車庫可以買車、改引擎輪胎煞車，參加街道賽賺金幣；車上電台有三個頻道、30 首 AI 生成的歌曲。車名、車款皆為虛構。電腦瀏覽器直接玩，iPhone App 製作中。',
    tags: ['自寫車輛物理', '車流與自動駕駛', '車庫改裝與街道賽', '車上電台（AI 生成音樂）'],
    demo: 'https://henrychao521.github.io/island-rush/game/',
    gradient: 'from-teal-600 via-sky-700 to-slate-900',
  },
  'meme-brawler': {
    theme: 'game', featured: true, emoji: '🥊',
    title: '迷因大亂鬥 — 原創 2.5D 多人屬性格鬥',
    blurb: '爆氣哥、已讀冰、斷線俠、翻桌仔四位原創角色的格鬥遊戲：最多 8 人混戰，可以加電腦玩家，另有闖關（6 關＋獎勵關）、生存和練習模式。六種屬性互相克制，還有異常狀態、同隊合體和可以撿起來用的武器道具。鍵盤雙人、手把、手機觸控都能玩，配樂為 AI 生成。電腦與手機瀏覽器直接玩，iPhone、iPad 版有 13 個角色，已在台灣 App Store 免費上架。',
    tags: ['最多 8 人混戰', '六屬性相剋與合體', '闖關／生存／練習', '手把與手機觸控'],
    demo: 'https://meme-brawler.pages.dev/',
    gradient: 'from-orange-700 via-red-700 to-slate-900',
  },
  'math-worksheets': {
    theme: 'teaching', featured: true, emoji: '📐',
    title: '數學動畫課 學習單',
    blurb: '搭配數學動畫課的可列印學習單，目前有一元一次方程式和畢氏定理各三份。每份 A4 兩頁，第一頁是題目，第二頁是詳解：用天平解方程式、在方格紙上比較正方形面積、判斷哪一邊是斜邊，先自己做完再對答案。PDF 可直接開啟、下載或列印。',
    tags: ['A4 可列印', '附詳解', '一元一次方程式', '畢氏定理'],
    demo: 'https://henrychao521.github.io/math-worksheets/',
    gradient: 'from-emerald-700 via-teal-800 to-slate-900',
  },
  'er-shift': {
    theme: 'game', featured: true, emoji: '🚑',
    title: '醫師不下班 — 真實職業體驗模擬',
    blurb: '不下班系列。你是急診值班醫師，同一時間只能做一件事：問診、處置、判讀報告、寫病歷都要花時間，病床清消也要時間。6 張病床、15 種病例依五級檢傷分級進來，還要應付家屬鬧事、主任催病歷和家人訊息，顧好體力、壓力與飽足，撐到交班拿評等。白班、小夜、大夜三種班別，一班約 3～4 分鐘。虛構的排程遊戲，不是醫療建議；插圖為 AI 生成。電腦與手機瀏覽器直接玩，iPhone App 製作中。',
    tags: ['單線排程決策', '五級檢傷 15 種病例', '三種班別與交班評等', '手機直式可玩'],
    demo: 'https://er-shift-game.pages.dev/',
    gradient: 'from-teal-700 via-cyan-800 to-slate-900',
  },
  'teacher-shift': {
    theme: 'game', featured: true, emoji: '🏫',
    title: '老師不下班 — 真實職業體驗模擬',
    blurb: '不下班系列。你是國小、國中或高中的導師，同一時間只能做一件事：照課表上課之外，還要處理學生突發狀況、留紀錄、改作業、備課、回家長訊息和上級交辦。國小是包班制，國中、高中可選國文、數學、生活科技等任教科別。顧好體力、壓力與家庭，放學後看帳面工時和真正工時差多少，也可以一天接一天玩完一學年。虛構的遊戲內容，制度流程經過簡化，不是法律或申訴建議；插圖為 AI 生成。電腦與手機瀏覽器直接玩，iPhone、iPad 版已在台灣 App Store 免費上架。',
    tags: ['單線排程決策', '國小／國中／高中', '帳面與真正工時', '手機直式可玩'],
    demo: 'https://teacher-shift-game.pages.dev/',
    gradient: 'from-emerald-800 via-green-900 to-slate-900',
  },
  'terrain-gp': {
    theme: 'sim', featured: true, emoji: '🏎️',
    title: 'Terrain GP — 開著方程式賽車跑臺北街道',
    blurb: '在真實的臺北街道上開賽車：路網、車道寬度、高架橋來自 OpenStreetMap，地形用內政部 DEM，建物用臺北市 3D 建物，行道樹照公園處的普查資料種在原位。新手模式有循跡、防鎖死、車身穩定與煞車輔助；路面上有自動算出的最佳行車線（綠加速、黃過彎、紅煞車），也可以跟電腦車比賽。手機、平板、電腦的瀏覽器都能直接玩。',
    tags: ['真實臺北街道', '車輛物理＋新手輔助', '最佳行車線導引', '可跟電腦車比賽'],
    demo: 'https://henrychao521.github.io/terrain-gp/',
    gradient: 'from-red-600 via-rose-700 to-slate-900',
  },
  'coding-dojo': {
    theme: 'teaching', featured: true, emoji: '🥋',
    title: '程式練功房 — 瀏覽器內寫 Python',
    blurb: '瀏覽器內寫程式、自動評測的生活科技 Python 練習平台。Pyodide + CodeMirror 6 純前端，不用安裝環境、不用註冊，開頁即練；題組對應生活科技課程情境。',
    tags: ['Pyodide', 'CodeMirror 6', '自動評測', '純前端'],
    demo: 'https://henrychao521.github.io/coding-dojo/',
    gradient: 'from-slate-600 via-slate-700 to-zinc-800',
  },
  'lattice-hinge-designer': {
    theme: 'sim', featured: true, emoji: '🪵',
    title: '雷切彎木格狀鉸鏈設計計算器',
    blurb: '輸入板厚、彎曲半徑與角度，用 Fenner 扭轉連桿模型即時算出格狀鉸鏈的切割參數，並直接產生可下載的雷切用 SVG 切割線。搭配雷射切割機課程使用。',
    tags: ['Fenner 扭轉模型', 'SVG 匯出', '雷射切割', '參數化設計'],
    demo: 'https://henrychao521.github.io/lattice-hinge-designer/',
    gradient: 'from-orange-600 via-amber-600 to-yellow-600',
  },
  'shadowless-lamp-sim': {
    theme: 'sim', featured: true, emoji: '🔦',
    title: '外科手術無影燈光學模擬器',
    blurb: '互動式光學教具：拖曳燈具與遮擋物，即時看見多顆 LED 如何「稀釋」陰影、達成無影。2D 幾何剖面 + 3D 物理熱圖雙視圖，對照 IEC 60601-2-41 標準與市售手術燈的殘餘照度區間；內建光路逆行演示與課堂快速場景。手機可用、可離線安裝。',
    tags: ['2D／3D 雙視圖', 'IEC 60601 標準', '光路逆行演示', '手機 / PWA 離線'],
    demo: 'https://henrychao521.github.io/shadowless-lamp-sim/',
    gradient: 'from-sky-600 via-blue-700 to-indigo-700',
  },
  'ai-physics-demos': {
    theme: 'aiworks', featured: true, emoji: '🔬',
    title: '國高中物理互動模擬平台',
    blurb: '力學、熱學、波動、光學、電磁、近代物理七館共 56 個自建互動模擬，每頁附「即時代入計算公式」面板與 108 課綱國中／高中程度標籤；每頁都實際跑模擬、用獨立計算對帳動畫、讀數與圖表。另含繞射、摩爾紋、3D 光譜干涉、外科無影燈與 RC 氣墊船。全站零外部相依、可離線課堂演示，手機可用。',
    tags: ['56 個物理模擬', '課綱程度標籤', '即時公式面板', '可離線 / Canvas'],
    demo: 'https://henrychao521.github.io/ai-physics-demos/',
    gradient: 'from-fuchsia-500 via-rose-500 to-orange-500',
  },
  'grip-coach': {
    theme: 'aiworks', featured: true, emoji: '🖐️',
    title: '人因工程：AI 握筆姿勢教練',
    blurb: '用 webcam + MediaPipe Hands 在瀏覽器即時辨識握筆姿勢，標出手部關鍵點與骨架、即時提示握姿，並可一鍵拍照下載截圖。純前端、開啟相機即用，不需安裝、影像不外傳。',
    tags: ['MediaPipe Hands', 'webcam 即時辨識', '手部關鍵點骨架', '純前端 / 開相機即用'],
    demo: 'https://henrychao521.github.io/grip-coach/',
    gradient: 'from-rose-500 via-pink-600 to-purple-600',
  },
  'living-portal': {
    theme: 'platform', featured: true, emoji: '🌐',
    title: 'Henry Living Tech Portal',
    blurb: '台鐵即時地圖 × 北台灣水文監測 × 台北即時看板的統一入口。18 個即時面板：高鐵、航機追蹤、YouBike、國道路況、地震、空品、海象、太空站・極光、火箭發射⋯',
    tags: ['18 個即時面板', 'FastAPI', 'TDX / CWA API', 'Cloudflare Tunnel'],
    demo: 'https://henrylivingtech.com',
    gradient: 'from-violet-600 via-purple-600 to-fuchsia-600',
  },
  'project-lab-film': {
    theme: 'film', featured: true, emoji: '🎬',
    title: 'AI 自動生成專案分享影片',
    blurb: '一個大膽的實驗：讓 AI 自己盤點專案、寫腳本、用無頭瀏覽器把每個網站「真的跑起來」錄製、配音、剪輯與配樂，全自動產出一支專案成果介紹影片——連這頁製作歷程都是 AI 做的。公開完整製作流程、腳本發展、版本紀錄與踩雷全紀錄，並嵌入 YouTube 成片。',
    tags: ['AI 全自動企劃/剪輯', 'CDP 無頭錄製', 'edge-tts 配音', 'YouTube 嵌入'],
    demo: 'https://henrychao521.github.io/project-lab-film/',
    gradient: 'from-amber-500 via-pink-500 to-violet-600',
  },
  'esp32-ai-lab': {
    theme: 'sim', featured: true, emoji: '🔌',
    title: 'ESP32 AI 實驗室 — 在手機上接電路、寫程式、推到板子',
    blurb: '打開就是電路模擬器：把 LED、按鍵、感測器、OLED 拉到麵包板上接線，寫 MicroPython 按執行就亮；LED 沒串電阻會燒掉、腳位接錯會直接告訴你為什麼。內建 156 個範例：四塊 ESP32 加 Arduino Uno 共 144 個，另有 12 個不用板子的純電路範例，都有分步接線提示。同一份程式可以一鍵推到同一個 Wi-Fi 裡的真板子。iPhone／iPad App 已上架 App Store，網頁版免安裝。',
    tags: ['離線電路模擬器', 'MicroPython 一鍵推板', '五塊板子 156 個範例', 'iOS App 已上架'],
    demo: 'https://henrychao521.github.io/esp32-ai-lab-web/sim/',
    gradient: 'from-orange-500 via-amber-600 to-slate-900',
  },
  'aware-watch': {
    theme: 'maker', featured: true, emoji: '⌚',
    title: '察覺錶 — 重複行為察覺手錶與地點信標',
    blurb: '自製圓形智慧手錶：用手腕動作與錶上 AI 偵測洗手、使用者自己示範的重複動作，在發生時溫和提示「察覺一下」；搭配洗手台、門口的藍牙信標判斷地點。網頁上可以直接操作模擬器，也能用 Chrome 把手錶與信標韌體燒進板子，信標程式碼公開。研究原型，非醫療器材。',
    tags: ['ESP32-S3 圓形手錶', '錶上 AI 洗手偵測', 'iBeacon 地點信標', '網頁燒錄'],
    demo: 'https://henrychao521.github.io/aware-watch/',
    gradient: 'from-slate-800 via-cyan-700 to-emerald-600',
  },
  'token-meter': {
    theme: 'maker', featured: true, emoji: '📟',
    title: '額度顯示器 — 桌上的 AI 剩餘額度小螢幕',
    blurb: '用 LILYGO T-QT Pro 小板子在桌上輪播 Gemini、Claude／GPT 的週額度與 5 小時額度、生圖剩餘張數、Colab 運算單元與 Claude Code 今日用量。資料由自己電腦上的小服務整理，板子經家裡 Wi-Fi 讀取，不連雲端、不放金鑰；支援 Wi-Fi 無線更新。附完整程式、中文字型工具與實作教學，連同螢幕破裂、整片畫面被註解掉這些失敗經驗一起寫。',
    tags: ['ESP32-S3 T-QT Pro', '128×128 中文介面', 'Wi-Fi 無線更新', '程式全公開'],
    demo: 'https://henrychao521.github.io/token-meter/',
    gradient: 'from-slate-900 via-emerald-700 to-cyan-700',
  },
  'skycam': {
    theme: 'maker', featured: true, emoji: '🌇',
    title: '天空日記相機 — 每天自動幫天空拍照的小開發板',
    blurb: '用拇指大的 Seeed XIAO ESP32-S3 Sense 定時拍天空：白天每 10 分鐘一張，傍晚每分鐘一張並加拍暗曝光找太陽位置。程式用瀏覽器就能燒進板子，不必安裝軟體；電腦上的「天空日記觀察站」（Windows／Mac）會同步照片，畫出太陽軌跡圖和天空色條，還有夕陽、植物生長、月亮、雲量、影子五個觀察主題。附 3D 列印外殼、原始程式與製作說明。',
    tags: ['XIAO ESP32-S3 Sense', '網頁燒錄', '太陽軌跡與天空色條', '3D 列印外殼'],
    demo: 'https://henrychao521.github.io/skycam/',
    gradient: 'from-sky-800 via-orange-500 to-amber-300',
  },
  'amb82-pantilt-cam': {
    theme: 'maker', featured: true, emoji: '🎥',
    title: 'AMB82-MINI 開放式雲台相機 — 多台對時、同時開錄',
    blurb: '一塊 AMB82-MINI、兩顆 SG90 和三個 3D 列印零件做成會轉頭的 Wi-Fi 相機。多台在同一個區網對時後同一時刻開錄、定時拍攝，物件偵測與追蹤都在板子上跑。附列印檔、韌體、電腦版程式與教學。',
    tags: ['AMB82-MINI', 'SG90 雲台', '板上物件追蹤', '3D 列印'],
    demo: 'https://henrychao521.github.io/amb82-pantilt-cam/',
    gradient: 'from-emerald-800 via-teal-600 to-slate-700',
  },
  'quad-sim': {
    theme: 'sim', featured: true, emoji: '🤖',
    title: '四足機器人模擬與測試平台 — 先在電腦裡走，再上實機',
    blurb: '用 MuJoCo 物理模擬測試自己設計的四足／六足機器人：換腿長、步態、載重就能比較穩定裕度與馬達出力，也能把實機指令先在模擬裡重播。另有強化學習走路（設計圖尺寸重練）、用鏡頭自己走完房間的回放、3D 組裝圖、快速上手與程式手冊。模擬值相對比較可信，絕對值約 ±30%。',
    tags: ['MuJoCo 模擬', '強化學習走路', 'AMB82-MINI 四足', '3D 組裝與手冊'],
    demo: 'https://henrychao521.github.io/quad-sim/',
    gradient: 'from-teal-700 via-emerald-600 to-slate-800',
  },
  'k230-workshop-tools': {
    theme: 'maker', featured: true, emoji: '🛠️',
    title: '工坊工具辨識 — K230 AI 相機的資料收集工具鏈',
    blurb: '讓教室裡的 K230 AI 相機（Yahboom AIMOTION 2）認得電烙鐵、三用電表、斜口鉗等 8 種工坊工具。板子上自製「工坊拍照」App 觸控選類別、拍照存 SD 卡，電腦用 USB 抓回、檢查人臉、Colab 自動預標，再轉成 YOLO 資料集；附 kmodel 轉檔驗證與 8 條失敗紀錄。模型訓練中。',
    tags: ['CanMV K230', '板上拍照 App', 'Grounding DINO 預標', '程式全公開'],
    demo: 'https://henrychao521.github.io/k230-workshop-tools/',
    gradient: 'from-slate-900 via-orange-700 to-amber-600',
  },
  'pedometer-lab': {
    theme: 'maker', featured: true, emoji: '👟',
    title: '計步器實驗室 — 學生計步器的中文重製與模擬器',
    blurb: '學生作品的電腦壞了、只剩板子：從整片快閃記憶體備份開始，把計步器重寫成中文介面，同一份程式可以燒進 T-Display／T-Display S3，也能直接在瀏覽器模擬操作。附接線圖、講義、焊接短片與網頁燒錄。',
    tags: ['T-Display／S3', '瀏覽器模擬器', '網頁燒錄', '講義與短片'],
    demo: 'https://henrychao521.github.io/pedometer-lab/',
    gradient: 'from-amber-600 via-orange-600 to-slate-800',
  },
  'esp32-camera-display': {
    theme: 'maker', featured: true, emoji: '📷',
    title: 'XIAO ESP32-S3 手作迷你相機',
    blurb: '用 Seeed XIAO ESP32-S3 Sense（內建 OV2640 鏡頭）+ 2.4" ILI9341 顯示器手工接線做成的一台迷你相機：即時取景、拍照、多種濾鏡、相簿瀏覽、MJPEG 錄影，全程用一支類比搖桿操作。附完整開發歷程與互動接線圖，程式碼全開源。',
    tags: ['XIAO ESP32-S3 Sense', 'OV2640 + ILI9341', 'MJPEG 錄影', '搖桿操作'],
    demo: 'https://henrychao521.github.io/esp32-camera-display/',
    gradient: 'from-cyan-600 via-teal-600 to-emerald-700',
  },
  'scan2cad': {
    theme: 'twin', featured: true, emoji: '📐',
    title: 'scan2cad — 3D 掃描自動重繪成 CAD',
    blurb: '開發紀錄：把教室的 3D 掃描自動重繪成可編輯的 CAD，連尺寸算錯後的更正也留著。',
    tags: ['開發紀錄', '3D 高斯潑濺', 'CAD 自動重繪', '尺寸驗證'],
    demo: 'https://henrychao521.github.io/scan2cad/',
    gradient: 'from-orange-500 via-amber-600 to-slate-700',
  },
  'onshape-tutorials': {
    theme: 'aiworks', featured: true, emoji: '🧪',
    title: '實驗紀錄：AI 重做 Onshape 教學',
    blurb: '還在測試，成果不理想。記下 AI 操作 Onshape 時哪裡失敗、後來換了什麼方法。',
    tags: ['實驗紀錄', '測試中', 'Onshape', '失敗紀錄'],
    demo: 'https://henrychao521.github.io/onshape-tutorials/',
    gradient: 'from-sky-600 via-blue-700 to-slate-800',
  },
  'livingtech-films': {
    theme: 'film', featured: true, emoji: '🎬',
    title: '生活科技教室・五支分鏡短片',
    blurb: '同一批木作課素材，剪成五種電影風格。有成片、分鏡和做法，學生臉部已模糊。',
    tags: ['五種電影風格', '分鏡腳本', '自動剪輯', '臉部模糊'],
    demo: 'https://henrychao521.github.io/livingtech-films/',
    gradient: 'from-rose-600 via-fuchsia-700 to-indigo-700',
  },
  'servo-arm': {
    theme: 'sim', featured: true, emoji: '🦾',
    title: 'SG90-Arm — 五種致動器的機械手臂紀錄',
    blurb: '寫幾行程式，看 3D 手臂怎麼動。五種馬達各設計一支，目前是設計與模擬。',
    tags: ['機械手臂', 'Arduino 程式', '3D 預覽', '五種致動器'],
    demo: 'https://henrychao521.github.io/servo-arm/',
    gradient: 'from-blue-600 via-indigo-700 to-slate-900',
  },
  'henrychao521.github.io': {
    theme: 'misc', featured: false, emoji: '🦦',
    title: '本站原始碼',
    blurb: '這個作品站本身——純靜態 HTML/CSS/JS，文章存 Markdown，即時拉取 livingtech.education 文章。',
  },
  'henrychao521':     { theme: 'misc', featured: false, emoji: '👤', title: 'GitHub 個人簡介' },
  'gpt-ai-assistant': { theme: 'misc', featured: false, emoji: '💬', title: 'GPT AI Assistant（fork）' },
};

/** 精選專案在首頁/專案頁的固定排序 */
const FEATURED_ORDER = [
  'esp32-ai-lab',
  'aware-watch',
  'token-meter',
  'skycam',
  'amb82-pantilt-cam',
  'quad-sim',
  'k230-workshop-tools',
  'pedometer-lab',
  'terrain-gp',
  'island-rush',
  'meme-brawler',
  'er-shift',
  'teacher-shift',
  'su-song-clock-tower',
  'camera-looks',
  'x5-roomtour-viewer',
  'home-econ-3dgs-sunlight',
  'scan2cad',
  'pc13110-platform',
  'livingtech-tools',
  'math-worksheets',
  'coding-dojo',
  'ai-physics-demos',
  'grip-coach',
  'esp32-camera-display',
  'shadowless-lamp-sim',
  'lattice-hinge-designer',
  'servo-arm',
  'taiwan-engineering-geo',
  'emt-course-site',
  'taiwan-housing-dashboard',
  'xindian-flood-sim',
  'living-portal',
  'project-lab-film',
  'livingtech-films',
  'onshape-tutorials',
];

const THEME_NAMES = {
  twin:     '🧊 3D 數位孿生',
  teaching: '🎓 互動教學平台',
  aiworks:  '✦ AI 協作互動作品集',
  sim:      '🔬 模擬器',
  platform: '🌐 即時資訊平台',
  film:     '🎬 AI 自動影像製作',
  maker:    '🔧 手作硬體專案',
  game:     '🎮 遊戲',
  misc:     '📦 其他',
};
