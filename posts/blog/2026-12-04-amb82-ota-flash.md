---
title: "[完整教學] AMB82-MINI 只用 USB 燒一次，之後全班用 Wi-Fi 無線燒錄"
date: 2026-12-04T09:00:00+08:00
author: "Henry Chao"
cover: "/assets/blog/cover-amb82-ota.jpg"
category: "專案分享"
tags: [AMB82-MINI, Realtek, Ameba, OTA, 無線燒錄, Arduino, 教學流程, 失敗路徑]
level: "⭐⭐ 中階"
hours: "閱讀約 12 分鐘"
excerpt: "AMB82-MINI 每次燒錄都要接 USB、按兩顆鍵，一班十幾塊板子根本上不了課。這篇整理我的做法：每塊板子用 USB 燒一次基礎程式，之後學生開網頁貼程式、按一個鈕，就經 Wi-Fi 燒進去。附官方資料整理、建議學習順序、踩過的坑和還沒實測的部分。"
draft: false
maker: true
order: 1
---

最近我在做一台用 AMB82-MINI 當大腦的四足機器人，結果光是把新寫好的程式燒進板子，就讓我卡了一整個晚上。寫完程式、接線、按鍵、重來，循環了好幾輪，心裡就開始想：之後帶班上十幾塊板子一起上課，如果每塊每次都要接 USB、按兩顆鍵才能燒，那整節課光燒錄就飽了，根本不用上課啦。於是我決定先把機器人停下來，花點時間把「燒錄」這件事一次解決。

先說在前面，目前燒錄站和基礎程式都還在整理當中，還沒辦法直接放下載連結給大家，這篇先把整體的做法、教學流程和實測筆記公開出來，程式骨架我也會直接貼在文章裡，完整檔案之後整理好再另外放上來！

## 運作方式

AMB82-MINI 用 USB 燒錄其實頗麻煩的，每次都要手動按兩顆鍵才能進下載模式，而且也沒辦法讓學生直接在瀏覽器透過 USB 燒錄（因為原廠的 USB 燒錄方式沒有公開）。所以最後我們換個思路，改成這樣做：

每塊板子只在老師電腦上用 USB 燒一次，把「基礎程式」放進去。

這一次做完之後，平常上課就全部走 Wi-Fi。大家在自己的電腦、平板或手機上開「燒錄站」網頁，把程式貼上去按一個鈕，老師電腦就會在背景幫你編譯，然後直接傳到你的板子上。

學生端的裝置不需要安裝任何東西，也不用接傳輸線，只要和板子連上同一個 Wi-Fi 就 OK 囉。

![流程圖：每塊板子用 USB 燒一次基礎程式，之後貼程式、老師電腦編譯、Wi-Fi 傳到板子](/assets/blog/amb82-ota-flow.webp)
*整個流程：左邊那一步每塊新板子只做一次，右邊三步是學生每次改程式會走的。（圖為程式繪製）*

## 第一次燒錄

這一步每塊新板子只需要做一次，統一在老師電腦上完成。

1. 找一條「能傳資料」的 micro USB 線（只支援充電的線電腦會抓不到板子），插在板子上**靠近 CH340 晶片**的那個孔，另一頭接上老師電腦。
2. 讓板子進下載模式：按住**靠近 RTL8735 主晶片**的那顆鍵不放 → 按一下**靠近 CH340** 的那顆鍵（RST）→ 放開第一顆鍵。
3. 在老師電腦上打開燒錄站，拉到最下面找到「USB 初次燒錄」，選好序列埠，按下燒錄。這個過程大約 5 分鐘。
4. 燒錄完成後按一下 RST。當板子上的燈開始慢慢閃，就代表它已經連上 Wi-Fi 了。
5. 回到燒錄站按「找板子」，替這塊板子取個名字（比方說寫上組別），以後在清單裡就靠這個名字認。

如果燒錄到一半失敗了，板子會自己離開下載模式，這時候要重新做一次第 2 步才能再燒唷。

## 平常怎麼燒

基礎程式放進去之後，接下來上課就輕鬆很多了。我們平常用的流程是這樣：

1. 板子接上電源（行動電源或 USB 充電頭都可以），等十幾秒讓它連上 Wi-Fi。
2. 打開燒錄站網頁，在左邊選自己的板子。要看到狀態顯示「可無線燒錄」才能燒。
3. 把寫好的程式貼進右邊的編輯區（或是選 `.ino` 檔）。
4. 按下「燒到板子」。編譯大約需要 1～2 分鐘，傳送和重開約 1 分鐘。畫面上的進度區會顯示每一個步驟，最後看到「成功：板子現在跑的是這一版」才算完成。

燒錄站同一時間只會處理一塊板子，如果剛好別組正在燒，你的任務會自動排隊，等著就好，不用重複按按鈕。

![燒錄站網頁畫面：左邊選板子，右邊貼程式，下面是燒到板子按鈕與進度區](/assets/blog/amb82-ota-hub.webp)
*燒錄站的畫面（實際截圖，網路位址已遮蔽）：左邊選板子，右邊貼程式，下面按「燒到板子」，進度會顯示在黑色區域。*

## 用什麼軟體寫程式

寫程式的方式大致上有兩種，老師們可以依照課堂設備和程式複雜度來挑：

| 做法 | 適合 | 怎麼用 |
|---|---|---|
| 直接在燒錄站的編輯區寫 | 剛開始、程式短、用平板或 Chromebook | 不用安裝軟體。寫錯時編譯訊息會顯示在下面的黑色區域。 |
| Arduino IDE 2（建議） | 程式變長、想先在自己電腦上檢查有沒有打錯 | 在 IDE 裡寫，按左上角的「✓ 驗證」確認能編譯，再整份複製貼到燒錄站。 |

如果決定用 Arduino IDE 2，設定只需要做一次：

1. 到 arduino.cc 下載並安裝 Arduino IDE 2。
2. 打開「檔案 → 偏好設定 → 額外的開發板管理員網址」，把下面這串網址貼進去：

```text
https://github.com/Ameba-AIoT/ameba-arduino-pro2/raw/main/Arduino_package/package_realtek_amebapro2_index.json
```

3. 到「工具 → 開發板 → 開發板管理員」搜尋 `AmebaPro2` 並安裝，接著開發板選擇 `AMB82-MINI`（新版套件有分 V1、V2，照板子上印的版本選）。
4. 在你的草稿資料夾裡放進 `amb_ota_base.h`（這個檔會跟燒錄站一起放出來），並且新增一個 `secrets.h`，裡面隨便寫兩行假的 Wi-Fi 資料就好（這只是為了讓本機「驗證」能通過，真正的 Wi-Fi 設定都在老師電腦那邊）：

```cpp
#define WIFI_SSID "x"
#define WIFI_PASS "x"
```

這裡有個一定要提醒大家的地方：在自己電腦上**只按「驗證」，千萬不要按「上傳」**！按上傳不僅要接 USB、按下載鍵，還會把這份假的 Wi-Fi 設定燒進板子，到時候板子就連不上網了。

## 三條規則

不管是在網頁上寫，還是在 Arduino IDE 2 寫完複製過來，程式都一定要遵守這三條規則：

1. **`setup()` 第一行一定是 `otaBaseBegin("名稱", "版本");`**，程式開頭也一定要有樣板那兩行 `#include`。少了它，這一版燒進去之後，板子就再也不能無線燒錄了。燒錄站會先幫你檢查，沒寫的話就不讓你燒。
2. **不要自己呼叫 `WiFi.begin()`**。連 Wi-Fi 和斷線重連都交給 `otaBaseBegin()` 負責。如果程式裡想知道現在有沒有連上網，改用 `otaBaseOnline()` 來判斷。
3. **`loop()` 裡不要寫永遠跳不出來的迴圈**（例如裡面沒有 `delay` 的 `while(1){}`）。無線燒錄雖然在背景獨立執行，但還是要留一點時間讓系統去跑它。

基本的程式骨架長這樣，大家可以直接照這個架構開始改：

```cpp
#include "secrets.h"
#include "amb_ota_base.h"

void setup() {
  otaBaseBegin("我的專案", "1.0.0");
  // 你的初始化
}

void loop() {
  // 你的程式
}
```

另外，每塊板子都有一個救援檢查用的網址：`http://板子的IP:8081/status` 可以看到目前正在跑的專案名稱和版本；如果程式卡住了，`http://板子的IP:8081/reboot` 可以直接遠端重開機。

## 出問題怎麼辦

實際操作遇到狀況時，可以先對照下面這張表排查：

| 狀況 | 處理 |
|---|---|
| 清單裡板子顯示「離線」 | 確認有接電；等 20 秒；拔掉電源再插一次。板子離 Wi-Fi 基地台太遠也會這樣。 |
| 編譯失敗 | 看黑色區域的錯誤訊息，通常會指出第幾行。修正後再按一次。 |
| 「板子重開了，但跑的不是這一版」 | 再按一次燒錄。板子會選比較新編譯的那一份程式，重新編譯就會是最新的。 |
| 新程式一開機就當掉，板子再也不上線 | 無線救不回來。拿到老師電腦做「第一次燒錄」。 |
| 顯示「無線燒錄未啟動」 | 板子剛開機還沒準備好，等十幾秒重新整理。一直這樣的話按 RST。 |

## 原廠資料整理

Realtek（瑞昱）的官方文件目前只有英文版，下面三個入口先留給大家參考：

- [AMB82-MINI 官方文件首頁](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/index.html)
- [Getting Started](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Getting_Started/Getting%20Started%20with%20Ameba.html)
- [中文入口頁](https://www.amebaiot.com/zh/ameba-arduino-summary/)（點進去之後其實還是英文）

我挑出上課用得到的硬體規格整理在下面，比較不會接錯線：

| 項目 | 說明 |
|---|---|
| 兩個 micro USB 孔 | **靠 CH340 那個**：接電腦燒錄、看序列埠訊息，平常供電也插這個。**USB OTG 那個**：主晶片自己的 USB，用來把板子當 USB 攝影機、或讓電腦把板上的 SD 卡當隨身碟讀。一般專案用不到。 |
| 兩顆按鍵 | `UART_DOWNLOAD`（下載鍵）和 `RESET`（重開）。只有 USB 燒錄時才需要按下載鍵。 |
| 板上的燈 | 藍燈 `LED_BUILTIN`（23）、綠燈 `LED_G`（24）。 |
| 電壓 | USB 供 5 V；腳位訊號是 3.3 V，類比輸入最高 3.3 V。**不要把 5 V 訊號直接接到腳位。** |
| I²C | SDA＝12、SCL＝13（另有兩組：9／10、27／28）。 |
| PWM | 1～8 腳。 |
| 類比輸入 | A0～A7（程式裡要寫 `A0` 這種名字，不要寫腳位號碼）。 |
| Wi-Fi／藍牙 | 2.4 GHz 和 5 GHz 都支援；藍牙 5.1。 |
| 鏡頭 | V1 板預設鏡頭是 JXF37、V2 板是 K306P。鏡頭型號選錯會沒有畫面。 |

順便把「照官方範例做」和「在我們的無線燒錄流程裡做」差在哪裡列出來：

| | 官方做法 | 我們的做法 |
|---|---|---|
| 每次燒錄 | 接 USB、按下載鍵、在 Arduino IDE 按上傳。 | 開網頁貼程式，按一個鈕。 |
| 無線更新 | 自己在程式裡加 OTA 那幾行；在電腦上架 Node.js 的更新伺服器；到 Arduino 的資料夾深處找出 `ota.bin` 再上傳。 | 加一行 `otaBaseBegin()`；編譯、找檔、傳送都由燒錄站做。 |
| 連 Wi-Fi | 每個範例自己寫帳號密碼和 `WiFi.begin()`。 | 由 `otaBaseBegin()` 負責，程式裡不放密碼。 |

要**把官方範例搬過來，只要做這三個步驟**：

1. 程式開頭加上樣板那兩行 `#include`。
2. `setup()` 第一行加上 `otaBaseBegin("名稱", "版本");`。
3. 刪掉範例裡的 Wi-Fi 帳號密碼和 `WiFi.begin(...)` 那一段（通常是一個 `while` 迴圈），其他照抄。

另外官方文件也有寫明兩個限制，跟我們實測到的完全一致：第一，新程式必須比板子上的「更晚編譯」才會生效；第二，只要開了無線更新功能，AI 模型就只能從 SD 卡載入。

## 建議學習順序

這裡依照「需要的硬體配件由少到多」幫大家排了一個練習順序：先不接線，再連網，接著玩鏡頭，最後才進到板子上的 AI。每個範例搬進燒錄站前，記得都要先做完上面的「三個步驟」唷。

| 官方範例 | 做什麼 | 上課提醒 |
|---|---|---|
| **第 1 階段　不接線，認識板子** | | |
| [Blink／Button／Fade](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/Basic/Arduino-build-in%20example.html) | 板上就有藍燈（`LED_BUILTIN`，23 腳）和綠燈（`LED_G`，24 腳），不用接任何線。 | 把樣板的閃燈改成自己的節奏，練習「改程式 → 燒錄 → 看結果」這個循環。 |
| **第 2 階段　連上網路** | | |
| [Scan Networks](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/WiFi/Scan%20Networks.html) | 列出附近的 Wi-Fi，看得到 2.4 GHz 和 5 GHz 兩種。 | 這一題不需要密碼，適合當第一個網路練習。在我們的流程裡 Wi-Fi 已由 `otaBaseBegin()` 連好，官方範例裡的 `WiFi.begin()` 那幾行要刪掉。 |
| [Simple Http Server to Control LED](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/WiFi/Simple%20Http%20Server%20to%20Control%20LED.html) | 用手機瀏覽器開關板子上的燈。 | 第一個「手機控制實體」的成就感。網頁伺服器請用 80 埠，8081 已被救援網頁占用。 |
| **第 3 階段　鏡頭** | | |
| [Capture JPEG display over HTTP](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/Multimedia/CaptureJPEG/Capture%20JPEG%20display%20over%20HTTP.html) | 拍一張照片，用瀏覽器看。 | 只要瀏覽器，不必裝播放軟體，建議當鏡頭的第一題。 |
| [RTSP Streaming](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/Multimedia/RTSP%20Streaming.html) | 即時影像串流，用 VLC 觀看。 | 需要另外安裝 VLC；官方建議影像用 5 GHz Wi-Fi 比較順。 |
| [Motion Detection](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/Multimedia/Motion%20Detection/Motion%20Detection%20with%20On-Screen%20Display%20in%20Loop.html) | 畫面有東西動就框出來。 | 不靠 AI 的影像處理，適合拿來和下一階段的 AI 辨識做對照。 |
| **第 4 階段　板子上的 AI** | | |
| [Face Detection](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/Neural%20Network/Face%20Detection.html) | 框出畫面中的人臉（只偵測，不認人）。 | 不需要登錄誰是誰，個資顧慮比人臉辨識小，課堂上建議用這個。 |
| [Object Detection](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/Neural%20Network/Object%20Detection.html) | 辨識畫面中的物件並畫框。 | 開了無線燒錄時，模型檔必須放在 microSD 卡（官方限制），上課前要先備好卡。 |
| [QR Code Scanner](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/QR%20Code%20Scanner/index.html) | 讀 QR Code。 | 學生可以自己產生 QR Code 當測試目標，很快就有結果。 |
| **延伸** | | |
| [UVC Device](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/USB/UVC%20Device.html) | 把板子變成 USB 網路攝影機。 | 這就是第二個 micro USB 孔（USB OTG）的用途；沒有 Wi-Fi 的場地也能上鏡頭課。 |
| [全部範例目錄](https://ameba-doc-arduino-sdk.readthedocs-hosted.com/en/latest/ameba_pro2/amb82-mini/Example_Guides/index.html) | 藍牙、音訊、MP3、SD 卡、MQTT、NTP、WS2812B 燈條、電子紙等。 | 有興趣的組別自己挑。 |

## 失敗路徑

這次折騰這套無線燒錄流程，老師我其實也踩了不少坑，照實記錄下來給大家避雷：

- **USB 燒錄按到手軟**：一開始光是要進下載模式就沒抓到訣竅，要按住靠近主晶片那顆鍵、再按 RST 才進得去；而且燒錄工具如果用高速傳很容易掉資料，偏偏一失敗板子就會自己離開下載模式，全部要重按。那晚白白重按了好幾次 XD。所以大家進下載模式時順序別按錯，燒失敗記得一定要重按。
- **傳了舊檔結果沒更新**：有一次我把之前編譯好的舊檔用無線傳過去，畫面顯示板子確實下載了、也重開了，結果跑起來竟然還是原本那一版。後來翻官方文件才發現，板子開機時會比較編譯時間，挑「比較晚編譯」的那一份來跑。所以大家注意，每次修改都要重新編譯，不能拿舊檔重複上傳。
- **主程式卡死連帶拖垮更新**：有一版程式我鏡頭沒開成功，取影像的地方直接卡住，把網頁連線數全部吃光，結果連無線更新檔都下載不下來。所以後來的基礎程式，我就把連 Wi-Fi、無線更新和救援網頁（8081 埠）通通放進背景獨立執行，就算主程式不幸卡住，至少還連得上救援網頁重開。
- **瀏覽器直接 USB 燒錄夢碎**：原本我是想讓學生直接在網頁上用 USB 燒錄（像有些開發板做得出來的網頁燒錄器那樣），結果發現完全做不到，原廠並沒有公開它的 USB 燒錄協定。後來才死心改成「每塊板子先在老師電腦上用 USB 燒一次」。

## 還沒實測的部分

講完成功的設計，實測數據也要老實交代。目前我只在一塊 V1 板上做過測試：從網頁貼上小程式到板子換成新版執行大約 50 秒；單純上傳編譯好的檔案約 60 秒；8081 埠的救援網頁連續讀取 300 次也沒有卡住。

不過還有幾個項目目前**還沒實測過**，老師們如果要搶先參考這套做法，這幾點要先有心理準備：

- 多塊板子同時送出燒錄、排隊處理的穩定度
- V2 版本的板子
- 鏡頭與 AI 相關範例經過燒錄站編譯燒錄（第一次帶進課堂前，建議老師自己先試燒過一次）
- 燒錄站網頁上的「USB 初次燒錄」按鈕

## 老師：開課前準備

最後是給老師同業開課前的檢查清單。老師電腦這邊要先裝好 `arduino-cli` 和 `AmebaPro2` 開發板套件。現在燒錄站自己就內建了下載伺服器（3000 埠），不用像以前還要多開一支更新程式，上課前只要在老師電腦啟動燒錄站一支程式（`python3 hub.py`，開在 8830 埠）就 OK 了。

另外還有幾個環境上的小眉角要注意：

- **固定 IP 很重要**：老師電腦的 IP 和 Wi-Fi 設定是直接編譯進每塊板子裡的。只要換教室、換 Wi-Fi 或老師電腦的 IP 變了，板子就找不到燒錄站。建議直接在教室路由器替老師電腦保留固定 IP；如果真的得換環境，要先在舊環境把新設定燒進所有板子，不然就是到新環境後每塊重做一次 USB 燒錄。
- **用教學專用 Wi-Fi**：Wi-Fi 密碼是寫在燒錄站資料夾的 `secrets.h` 裡，雖然不會顯示在網頁畫面上，但它會被編譯進板子裡，理論上學生的程式是有辦法把它印出來的。所以請務必用教學專用的 Wi-Fi，不要連有重要設備的網路。
- **只在需要時開啟**：學生的程式只會在老師電腦上「編譯」，不會在老師電腦上「執行」。但因為燒錄站沒有設帳號密碼，同一個 Wi-Fi 上的人都能連進來操作，建議只在上課時打開。
- **注意板子版本與鏡頭型號**：燒錄站目前固定用 V1 板、JXF37 鏡頭的設定來編譯。如果學校買到的是 V2 板（鏡頭是 K306P），記得要去改 `hub.py` 裡的 FQBN 設定，不然鏡頭類的程式跑起來會沒有畫面。
- **錯開燒錄時間**：一塊板子從按下按鈕到完成大概 1～3 分鐘（實測小程式約 50 秒），而且一次只能處理一塊。全班同時按下去會排隊排很久，建議讓各組輪流燒，或是請學生先在自己電腦的 Arduino IDE 按「驗證」確定語法沒錯再送上來。

大致上是這樣囉！整套燒錄站和基礎程式目前還在整理收尾中，實測完剩下的項目後就會放出來；另外我也在把整套英文官方文件整理翻譯成中文（機器翻譯、再由另一個模型做初步審閱，目前還在進行中，也還沒人工逐字校對），之後也會連同操作漫畫手冊一起分享給大家。老師們如果有什麼建議或想測的範例，歡迎留言跟我討論 🙂
