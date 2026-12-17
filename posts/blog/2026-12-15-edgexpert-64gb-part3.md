---
title: "[實測筆記] 借測 MSI EdgeXpert 64GB（第三篇）：照片轉 3D 六模型實測與 3DGS 空間掃描"
date: 2026-12-15T20:00:00+08:00
author: "Henry Chao"
cover: "/assets/blog/cover-edgexpert-part3b.jpg"
category: "專案分享"
tags: ["EdgeXpert", "GB10", "3D生成", "3DGS", "生活科技", "實測筆記"]
level: "⭐⭐ 中階"
hours: "閱讀約 12 分鐘"
excerpt: "借測 MSI EdgeXpert 64GB 第三篇：拿同一批 16 張照片實測 Hunyuan3D 2.1、Hi3D、Direct3D-V3、Idol、PiXal3D、Grog3D 的速度、記憶體與形狀判讀，外加家政教室 3DGS 重建重點與踩坑紀錄。"
draft: false
maker: false
---

*English version: [Read this post in English](/posts/blog/2026-12-15-edgexpert-64gb-review-part3-en.html)*

*下一篇：[第四篇：ROS 2 機器人模擬與世界模型](/posts/blog/2026-12-17-edgexpert-64gb-part4.html)*

*這是系列第三篇，前兩篇：[第一篇](/posts/blog/2026-12-13-edgexpert-64gb-part1.html)、[第二篇](/posts/blog/2026-12-14-edgexpert-64gb-part2.html)*

前兩篇上線之後，這幾天剛好把照片轉 3D 的幾個新模型全部跑完一輪，連帶把實測系列的第五支影片也重剪了（現在是 v3 版本）。想說趁記憶還熱騰騰的，把這波在借測的 MSI EdgeXpert 64GB（NVIDIA GB10 晶片）上測出來的完整數字跟踩坑心得整理上來。

先照慣例講清楚：**這台機器是借測，不是業配**，64GB 版本的官方售價目前還沒公布，這邊也不做估算。

*更正（2026-12-15）：PiXal3D 內含 TRELLIS.2 骨幹、又用到非商用的 MoGe-2 權重，依授權改為只做本機測試，已拿掉它的成品畫面、只用文字與數字說明；文中影片也換成第五集 v3。*

這篇分成兩半，前面先用生活比喻跟大家聊聊「照片轉 3D」跟「3DGS 空間掃描」到底在幹嘛；看完影片之後，再進到專業版的數據與踩坑。

![左：Wikimedia Commons 的木椅照片；右：Hunyuan3D 2.1 做出的 3D 模型（AI 生成）](/assets/blog/edgexpert-part3/hook.webp)
*左：Wikimedia Commons 的木椅照片；右：Hunyuan3D 2.1 約兩分半做出的貼圖 3D 模型（AI 生成）*

## 新手說明

先用白話一點的方式來理解，這篇文章測試的兩大類 3D 技術是什麼。

**照片轉 3D 到底在做什麼？**
你可以把它想像成：我們請一位雕塑家，只給他看「一張」正面照片，就要他把整座立體雕像捏出來。照片拍得到的正面跟側面輪廓，他照著做就行；但照片完全沒拍到的椅背後面、物體底部呢？那全都是 AI 自己腦補「猜」出來的。

**這次測了六個模型，結論是什麼？**
如果你只想選一個模型直接用，還是對照組 **Hunyuan3D 2.1** 最穩，16 張照片裡有 13 張做出來的形狀可以直接拿來用。如果覺得表面還不夠細緻，想讓雕像的稜線、衣褶再銳利一點，就在它後面再多接一個叫 **Hi3D** 的精修模型；代價就是時間會拉長，而且它只會幫你把形狀修細，沒有上色功能。

**想要拍照轉 3D 成功，照片怎麼拍？**
在教室裡帶學生玩這類工具，最常失敗的原因其實不是電腦不夠力，而是照片拍錯了。這邊給大家四個簡單的原則：
- 一次只拍一個物件。
- 放在桌上好好拍，千萬不要用手拿著入鏡，不然模型很容易把手也捏進去。
- 從側面或斜前方拍，讓立體感出來，盡量不要正上方俯拍。
- 整個物件都要完整入鏡，不要切掉邊邊角角。

**3DGS 和照片轉 3D 又有什麼差別？**
簡單講就是「重建」跟「用猜的」的差別。照片轉 3D 是給一張圖、猜出一個單一物件；而 **3DGS**（3D 高斯潑濺）則是我拿著相機繞著整間家政教室，一次拍了一千多張照片，電腦先算出每張照片是從哪裡拍的，再用上百萬顆半透明的小橢球把整個空間「真實重建」出來，最後可以像玩遊戲一樣在教室裡面走動。

先來看一下重新剪輯的第五集影片（提醒一下，影片旁白是用 AI 語音的中文「曉臻」與英文「Andrew」配的，不是我本人的聲音；片尾配樂也是直接在 EdgeXpert 上用 ACE-Step 1.5 生成的 AI 音樂喔！）：

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;"><iframe style="position:absolute;inset:0;width:100%;height:100%" src="https://www.youtube.com/embed/5ASTL6HkFwE" title="EdgeXpert 64GB 實測｜3D：照片轉 3D 六個模型比較＋3DGS" frameborder="0" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen></iframe></div>

## 專業版：照片轉 3D 六模型實測與 3DGS 重點

看完影片，接下來我們進入比較硬一點的數據與實作細節。

### 一、怎麼測（測試方法與判讀標準）

這輪測試把之前跑過的 **Hunyuan3D 2.1** 當作對照組，拿來跟五個新測的單張照片轉 3D 模型一起比：**Hi3D、Direct3D-V3、Idol、PiXal3D、Grog3D**。

輸入素材是完全相同的 16 張照片：11 張來自 Wikimedia Commons 的公開照片，加上 5 張我自己專案的實拍照片。

![11 張公開輸入照片](/assets/blog/edgexpert-part3/inputs.webp)
*11 張公開輸入照片拼圖（另有自拍 5 張）*

測試環境與流程設定如下：
- **運算主機**：全部都在借測的 EdgeXpert（NVIDIA GB10、64 GB 統一記憶體）上執行。要注意的是，這批新的照片轉 3D 模型**在 Mac 上沒測**，所以這一段不和 Mac 比。
- **去背一致化**：需要去背的模型，統一先用 MIT 授權的 `BiRefNet` 處理並快取在 `rgba_cache/`，確保大家拿到的是同一張去背圖；Grog3D 則是照它原本的設計，直接吃不去背的原圖。
- **算圖與判讀方式**：所有模型產出的結果，再拿到 MacBook Pro 上用 Blender 5.1.2（EEVEE）統一燈光與 50 mm 相機，各自算出正面、90°、背面、270° 四個方位的圖片（636 張圖在 MBP 上花了 3 分 35 秒算完）。我再**逐張比對四個方位**的結果與原照片，**判讀**分成四個等級：**◎** 形狀正確可用、**○** 大致正確有小瑕疵、**△** 認得出但變形或混進背景、**×** 偏題或失敗。最後把 **◎＋○** 算作可用張數。
- **缺席的 TRELLIS.2**：原本也想把 TRELLIS.2 放進來對比，但這批 16 張在先前測試時，因為 DINOv3 權重路徑錯誤全部失敗，之後沒有重跑，所以表格裡沒有可比的數字。

### 二、速度與記憶體實測

先看數字總表。這裡記錄的時間都不含載入模型的時間，峰值記憶體則是用 `torch.cuda.max_memory_allocated` 抓出來的（GB10 是 CPU 與 GPU 共用同一塊 64 GB 記憶體，開機後大約有 55 GiB 可用）。

| 模型 | 產出成功 | 每張時間中位數（最短～最長） | 推論峰值記憶體 | 輸出格式與面數中位數 |
|---|---|---|---|---|
| Hunyuan3D 2.1 | 16/16 | 156 秒（151～162） | 14.9 GB | 網格＋貼圖（形狀版 69 萬面／貼圖版 4 萬面） |
| Hi3D | 15/16 | 155 秒（23～269）＋粗網格 | 19.4 GB | 僅幾何網格，100 萬面 |
| Direct3D-V3 | 16/16 | 276 秒（135～476） | 14.6 GB | 僅幾何網格，100 萬面 |
| Idol | 16/16 | **40 秒**（39～49） | **5.4 GB** | 3D 高斯 `.ply`（26 萬顆）＋點雲預覽 |
| PiXal3D | 16/16 | 177 秒（85～273） | **39.1 GB** | 網格＋PBR 貼圖，96 萬面 |
| Grog3D | 16/16 | 50 秒（39～108） | 28.6 GB | 場景網格＋PBR 貼圖，96 萬面 |

這邊有幾個數字細節要補充一下：
- **「產出成功」不等於「形狀能用」**：只要程式沒報錯、有寫出檔案就算成功，形狀到底能不能看，得看下一節的四方位判讀。
- **Hunyuan3D 與 Hi3D 的時間拆解**：Hunyuan3D 2.1 的 156 秒大概是去背 6 秒＋形狀 86 秒＋貼圖 64 秒。而 Hi3D 因為一定要接在 Hunyuan3D 的粗網格後面，155 秒只是精修的時間，端到端要加上約 86 秒的粗網格生成，總共大概 4～5 分鐘。
- **Direct3D-V3 最慢，跟物件複雜度有關**：它是 VecShape 粗網格（約 140 秒）加上 Direct3D 精修（13～323 秒），中位數跑到 276 秒（約 4.6 分鐘）。另外它在程式紀錄裡載入時間寫成 724～1589 秒，那是因為計時點寫在 VecShape 做完之後才呼叫 `loaded()`，並不是真的載入那麼久。PiXal3D、Hi3D、Direct3D-V3 這三個模型的時間都會跟物件複雜度連動，像小孩塗鴉這種簡單的圖只要 13～23 秒，碰到湯麵或雜亂書桌就會拉長到 4～8 分鐘；反觀 Idol 跟 Hunyuan3D 幾乎是固定時間。

![六個模型每張時間](/assets/blog/edgexpert-part3/time-b.webp)
*六個模型每張時間中位數長條圖*

記憶體的部分也頗有趣：
- **Idol 最省**：峰值只要 5.4 GB（載入約 28 秒），幾乎沒什麼壓力。
- **跟官方標示的落差**：Grog3D 官方要求 48 GB 以上，我們實測峰值只有 28.6 GB；反過來 PiXal3D 官方說標準模式約 18 GB，但我們跑 1536 解析度模式時，峰值衝到 39.1 GB，PyTorch 實際保留的記憶體更是來到 45 GB。
- **64 GB 全部放得下，但有代價**：這六個模型在 EdgeXpert 64GB 上都能單獨跑完，但跑 PiXal3D 跟 Grog3D 的時候，就不能同時開著大型語言模型了，記憶體會互搶。

![六個模型推論峰值記憶體](/assets/blog/edgexpert-part3/mem-b.webp)
*六個模型推論峰值記憶體長條圖（虛線：開機後可用約 55 GiB）*

### 三、形狀判讀與各模型特性

速度再快，捏出來的東西歪七扭八也沒意義。我們直接把 16 張照片逐張比對四個方位後的判讀結果攤開來看：

| 模型 | ◎ 形狀正確 | ○ 小瑕疵 | △ 變形／混進背景 | × 偏題或失敗 | 可用張數（◎＋○） |
|---|---|---|---|---|---|
| **Hunyuan3D 2.1** | 5 | 8 | 0 | 3 | **13 / 16** |
| **Hi3D** | 5 | 8 | 0 | 3 | **13 / 16** |
| **Direct3D-V3** | 3 | 8 | 4 | 1 | **11 / 16** |
| **Idol** | 1 | 9 | 4 | 2 | **10 / 16** |
| **PiXal3D** | 0 | 7 | 7 | 2 | **7 / 16** |
| **Grog3D** | 0 | 0 | 7 | 9 | **0 / 16** |

![形狀判讀統計](/assets/blog/edgexpert-part3/quality-b.webp)
*形狀判讀堆疊長條圖（◎○△× 張數、可用張數）*

先說明一下授權規定：**Direct3D-V3、Idol、Grog3D 這三個模型的輸出只做本機測試，不放在文章畫面裡**，所以我直接用文字和測試紀錄來整理它們的特性：

- **Direct3D-V3（11/16 可用）**：新模型裡如果只能單獨挑一個來用，它是最穩的，16 張裡面只有 1 張（手拿手臂零件）完全失敗。木椅、腳踏車、低解析度電鑽的比例抓得很準，連手拿轉盤這張都能把轉盤本體認出來（判為 △），表現比 Hunyuan3D 好。但它的弱點是會「多長東西」，比方說拆開的電鑽零件會分家飄在旁邊、湯麵碗變成傾斜的半球、貓身上多出一叢毛；而且時間最慢，輸出也沒有貼圖。
- **Idol（10/16 可用）**：這顆很有特色，每張只要 40 秒左右、5.4 GB 記憶體，而且正面顏色簡直跟原照片一模一樣。那碗湯麵它是全場唯一拿到 ◎ 的模型，連麵條跟筷子都做出來了！但翻到側面跟背面就露餡了，背面常是一堆暗色雜點，貓的側面只剩薄薄一片，小孩塗鴉這種細線更是幾乎全部被濾掉。更重要的是，它輸出的是 3D 高斯點雲 `.ply`（26 萬顆高斯，預覽轉為最多 20 萬點），**不是網格**，所以不能直接拿去 3D 列印，也不能放進一般 3D 檢視器。
- **Grog3D（0/16 可用）**：它的設計目標本來就是「稀疏視角重建整個場景」，所以不去背，連牆壁、桌面、地板都一起生出來。但在我們這個單張照片的測試裡就非常吃虧：物件只做出朝向相機的那一面，側面看過去是一層薄片，貓更是整隻憑空消失，只剩書桌跟貓抓板；銅像跟低解析電鑽的貼圖還會變成藍灰色。唯一做得比別人多的，是那張雜亂書桌，它真的試著把整張桌面重現出來。

### 四、可以展示的實測成品：Hunyuan3D、Hi3D（PiXal3D 只用文字說明）

依授權條件，只有 Hunyuan3D 2.1 和 Hi3D 可以展示成品畫面（提醒大家，這些 3D 模型全都是 AI 生成的）；PiXal3D 只用文字說明。

先看冠軍組合 **Hunyuan3D 2.1 + Hi3D**。很多人會好奇為什麼 Hi3D 的可用張數跟 Hunyuan3D 一模一樣都是 13/16？因為 Hi3D 本身是「精修器」，它吃的輸入就是 Hunyuan3D 產出的粗網格加上原照片，所以整體輪廓跟 Hunyuan3D 完全一樣，原本做錯的手或斜板它也修不回來。它的價值在於「表面質感」：

![銅像：Hunyuan3D 灰模與 Hi3D 精修（AI 生成）](/assets/blog/edgexpert-part3/hi3d.webp)
*銅像：輸入照片、Hunyuan3D 灰模、Hi3D 精修灰模（AI 生成）*

把銅像放在一起看就很明顯了，左邊 Hunyuan3D 的表面還帶有一些毛邊雜訊，右邊經過 Hi3D 精修之後，整個衣褶稜線變得非常銳利乾淨，貓的臉部線條也更立體。不過代價就是時間要多花約兩分半（精修中位數 155 秒），而且 Hi3D 只給幾何形狀、沒有顏色貼圖。

再來看看 **PiXal3D**。這模型主打「像素對齊」，所以從原相機正面看過去的時候，它的輪廓跟原圖幾乎完美重疊，PBR 貼圖品質也跟 Hunyuan3D 相當。但只要把模型轉到側面，問題就出來了：它把相機本身的透視感也一起做進 3D 形狀裡面，導致木椅的側面看起來是歪斜的！同樣的情況也發生在俯拍的湯麵（變成圓盤加一塊楔形）、玻璃瓶前後擠成一團，以及遙控車底盤和外殼的側面變形（整組有 7 張拿到 △、2 張 ×）。所以 PiXal3D 比較適合「只從原本拍照角度欣賞」的用途，不太適合轉一圈看。它內含 TRELLIS.2 骨幹、MoGe-2 權重又是非商用授權，所以成果只做本機測試，這裡不放畫面。

至於單獨使用最穩的 **Hunyuan3D 2.1**，這幾張貼圖版的成績頗令人滿意：

![Hunyuan3D 貼圖版三例（AI 生成）](/assets/blog/edgexpert-part3/gallery.webp)
*Hunyuan3D 貼圖版：腳踏車、廟宇屋脊、低解析電鑽（AI 生成）*

不管是結構鏤空的腳踏車、細節複雜的廟宇屋脊雙龍，還是畫質不太好的低解析度電鑽，正面都還原得很像，沒拍到的背面雖然相對素了點，但邏輯都很合理。如果在生科課堂上要讓學生做簡單的模型展示或教材輔助，其實用單一物件的側拍照片交給 Hunyuan3D，就已經非常夠用了。

### 五、哪些照片會失敗？實戰拍照建議

把 16 張照片全部比對完，我整理出五種「丟進去幾乎必敗」的照片類型：

![五種會失敗的照片（下排 AI 生成）](/assets/blog/edgexpert-part3/fail.webp)
*五種會失敗的照片：上排輸入、下排 Hunyuan3D 灰模（AI 生成）*

1. **手入鏡（手拿零件、手拿轉盤）**：只要用手拿著拍，六個模型無一例外，全部把手也當成物件的一部分捏進去，或是整個糊在一起。
2. **整個場景、太多雜物（Jetson 桌面、雜亂書桌）**：去背工具只會留下前景（像書桌最後只剩兩個杯子），不然就是整片糊成一塊斜板。
3. **細線與平面塗鴉（小孩蠟筆塗鴉）**：AI 硬要把平面線條擠出厚度，最後大多變成立體鐵絲網。
4. **透明、反光物體（四個玻璃瓶）**：網格模型沒辦法表現透明折射，全部做成實心不透明的瓶子。
5. **角度過高俯拍（牛肉湯麵）**：像 PiXal3D、Direct3D-V3 會把俯拍的透視變形當成真實幾何形狀，碗直接歪掉。

所以再幫老師跟同學複習一次拍照原則：**一次一個物件、放桌上拍不要用手拿、從側面或斜前方拍、物件完整入鏡**。像這次的木椅、腳踏車、銅像、電鑽，Hunyuan3D、Hi3D、Direct3D-V3 都能穩定做到可用。

### 六、安裝與修正踩坑

在 GB10（aarch64 架構＋CUDA 13）上面跑這些新模型，老實說安裝過程才是真正花時間的地方（像 `flash-attn` 和 `spconv` 沒有現成的 wheel，我們得自己寫相容墊片）。第一次批次跑完的時候，只有 Idol 跟 Grog3D 成功，另外三個各踩到一個坑，後來都一一修掉了：

- **PiXal3D 找不到 MoGe-2 權重**：離線跑的時候報錯找不到 `Ruicheng/moge-2-vitl`。查了一下發現 MoGe-2 權重已經從作者個人 repo 搬到 `microsoft/moge-2-vitl`，把 `inference.py` 的 `MOGE_MODEL_NAME` 改過去就 OK 囉。不過要注意，新位置的權重授權是 CC BY-NC-SA 4.0（非商用）。
- **Hi3D 載入拒收符號連結**：報錯 `model repository has an unexpected symlink`，原來底層的 `sparc3d` 載入器拒收 symlink，偏偏 Hugging Face 快取的 snapshot 裡面全部都是指向 blobs 的符號連結。解法很單純，把 snapshot 裡的符號連結全部換成 hardlink，既不會多佔硬碟空間，也順利過關。
- **Direct3D-V3 屬性錯誤**：VecShape 16 張都過了，精修階段全滅，報錯 `'DINOv3ViTModel' object has no attribute 'rope_embeddings'`。這跟上次 TRELLIS.2 撞到的一樣，就是新版 `transformers` 把 DINOv3 的 `rope_embeddings` 改名成 `rotary_emb`。改一行 `getattr(backbone, "rope_embeddings", None) or backbone.rotary_emb`，讓新舊版都相容就解決了。
- **Idol 記得關掉 hub kernels**：在 `transformers` 5.27 環境下，需要設定 `USE_HUB_KERNELS=0`，不然連去背的 `BiRefNet` 都載不起來。

**還有一張沒修好：Hi3D 的手拿轉盤（o03）**
這張跑了 292 秒之後噴出 `ImportError: cannot import name 'ops' from 'spconv.pytorch'`。追蹤了一下，發現 o03 的 Hunyuan3D 粗網格是全部 16 張裡面最大的（131.9 萬面，其他大概 5～107 萬面），跑到第二輪 1024 解析度精修時，作用體素太多，特徵矩陣超過 2³¹−1 bytes（約 2 GiB）。真版 `spconv` 的 implicit GEMM 因為用 int32 索引放不下，程式就會改走 `_large_forward` 去呼叫 `spconv.pytorch` 的 `ops` 跟 `core` 內部模組。但我們在 GB10 用的是自己寫的純 PyTorch 墊片，沒實作這兩個模組，一踩進去就炸了（失敗前峰值記憶體也已經衝到 18.2 GB）。解法其實已經想好——我們墊片本來就沒有 int32 限制，只要判斷是墊片就別走 `_large_forward` 就好，不過這輪就沒再重跑這張了。

### 七、3DGS 空間掃描重點回顧

最後來講 3DGS（3D 高斯潑濺）。這部分我們拿了一間**家政教室**實拍的 **1,278 張**照片（解析度 1920×1440，每 8 張留 1 張當作測試集評分）來做重建，同時拿 Mac Studio（M4 Max 36GB）來對照。

**1. COLMAP 相機定位：快不一定好**
第一步要先算出每張照片的相機位置。抽特徵這一關，Mac Studio 花了 6.1 分鐘，EdgeXpert 用 20 核 ARM CPU 只要 88 秒，開 CUDA 更快到 41 秒；接下來的依序比對，Mac Studio 要 23.7 分鐘，EdgeXpert CPU 19.8 分鐘，CUDA 版只要 3.4 分鐘。

聽起來 CUDA 版贏很大對不對？但是等等——檢查結果才發現，**CPU 版穩穩接起了 1,114 張照片，CUDA 版卻只接起 787 張**！為了畫面完整，最後正式訓練還是採用 CPU 版接起來的 1,114 張。

**2. 訓練速度與畫質：Brush vs gsplat**
進入訓練階段，這台跟 Mac Studio 就各擅勝場了：
- 跑同一套 **Brush**、同樣 1.5 萬步：Mac Studio 只要 **16.9 分鐘**（PSNR 20.19），EdgeXpert 要 **27.0 分鐘**（PSNR 20.11）。畫質幾乎一樣，Mac Studio 快了 1.6 倍，畢竟 Brush 對 Apple Metal 最佳化做得很好。
- 但 EdgeXpert 的主場在只有 CUDA 能跑的 **gsplat**：加上深度正則、訓練 3 萬步，花了 **29.9 分鐘**，測出來的 PSNR 來到 **20.70**，是五組測試裡畫質最好的！

![3DGS 五組訓練時間與 PSNR](/assets/blog/edgexpert-part3/gs-time.webp)
*3DGS 五組訓練時間 vs PSNR*

**3. 要練幾步才夠？3 萬步 vs 6 萬步**
我乾脆讓 gsplat 一路練到 6 萬步，看看極限在哪裡。結果沒拍過的角度（測試集）PSNR 從 18.84 升到 21.29，還沒出現過擬合；但仔細算一下，總共進步的 2.45 分裡面，有 **1.92 分在 3 萬步以前就拿到了（大約八成）**。而且訓練視角跟沒拍過視角的 PSNR 差距，從 0.41 一路拉大到 1.83，代表後面多花時間練，其實越來越像在「背已經拍過的照片」。建議平常練 3 萬步性價比最高，真要交付的精緻成品再拉到 4.5 萬步就好。

![3DGS 步數與 PSNR 曲線](/assets/blog/edgexpert-part3/gs-steps.webp)
*3DGS 步數 7 千到 6 萬的 PSNR 曲線*

**4. 輸出與展示的兩個坑**
想把成果分享給別人看的時候，記得避開這兩個地雷：
- `gsplat` 自動產生的軌跡影片，鏡頭常會自己飛到沒拍過的死角，畫面一片雜點，一定要改成沿著原本拍攝路徑去算導覽影片。
- `gsplat` 匯出的檔案放進網頁播放器，打開會變成一整片綠霧；同一個播放器打開 Brush 匯出的檔案就完全正常，就像下面這個單檔只有 26.6 MB 的網頁版一樣。所以目前最順的分工是：**網頁互動版交給 Brush，高畫質導覽影片交給 gsplat**。

![Brush 輸出的 3DGS 網頁版](/assets/blog/edgexpert-part3/brush-web.webp)
*Brush 輸出的 3DGS 網頁版畫面（單檔 26.6 MB）*

## 授權與畫面說明

這篇文章對測試素材與授權做以下嚴格區分，供老師們參考使用邊界：
- **只做本機測試的模型**：**TRELLIS（含 TRELLIS.2）、Grog3D、Idol、Direct3D-V3、PiXal3D** 五個模型之輸出僅作本機測試與數據分析，不進 App、不進對外素材，文章中也僅以文字和數字呈現，不放這五個模型的產出畫面。PiXal3D 程式碼為 MIT，但內含 TRELLIS.2 骨幹，且使用的 MoGe-2 權重 `microsoft/moge-2-vitl` 為 CC BY-NC-SA 4.0 非商用授權。
- **可展示之 AI 生成模型**：文中展示的 3D 模型皆為 AI 生成，包含 **Hunyuan3D 2.1**（Tencent Hunyuan 3D 2.1 社群授權）與 **Hi3D**（Hi3D Open License Agreement 1.0，依第 9 條輸出可展示；其使用之粗網格來自 Hunyuan3D 2.1）。去背統一使用 MIT 授權的 `BiRefNet`。
- **重建與 AI 輔助內容**：3DGS 畫面是由家政教室實拍照片重建，不是 AI 生成。影片旁白為 AI 語音（中文「曉臻」／英文「Andrew」），並非本人聲音；影片片尾配樂為在 EdgeXpert 上以 ACE-Step 1.5 生成的 AI 音樂。

## 輸入圖出處

11 張公開輸入圖取自 Wikimedia Commons，授權與作者資訊如下；另外 5 張為作者自己的專案實拍。

| 編號 | 檔名 | 作者 | 授權 |
|---|---|---|---|
| r01_drill | Cordless drill Metabo BS 14,4 Li.JPG | Загрузкафайла | CC0 |
| r02_chair | Cebu Wooden chair.jpg | QueenCityCebu | CC BY-SA 4.0 |
| r03_cat | Red tabby sitting on a cat house.jpg | Roc0ast3r | CC0 |
| r04_bicycle | Kellner bicycle side view.JPG | User:Javier Carro | CC BY-SA 4.0 |
| r05_temple | Two dragons facing a pagoda on temple roof Kaohsiung Taiwan 2026-03-28 1012.jpg | The Nature Box | CC0 |
| r06_noodles | Beef Belly with Noodles Soup - Noodles Soup 2023-10-24.jpg | Andy Li | CC0 |
| r07_bottles | Beer bottles 2018 G1.jpg | George Chernilevsky | Public domain |
| r08_statue | Augustus Bronze X23322 NAMAthens.jpg | Jebulon | CC0 |
| r09_drawing | Child drawing age 3 crayon on paper.jpg | My daughter Teresa | CC BY-SA 3.0 |
| r10_desk | Cluttered writer's table.jpeg | Fredericknoronha (Frederick Noronha) | CC BY-SA 4.0 |
| r11_tiny | Cordless Drill - unbranded.jpg | National Institute for Occupational Safety and Health | Public domain |

## 結語

這台機器與 Mac Studio 的差異，真的不是誰一定比較快，而是「能做什麼」——需要 CUDA 的 3D 工具，確實都是這台 EdgeXpert 的主場。不知道各位老師在課堂上有沒有帶學生玩過照片轉 3D 或空間掃描？歡迎在底下留言一起討論！ 🙂