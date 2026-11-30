---
sidebar_position: 3
sidebar_label: "Day 3"
slug: "/career-blueprint/week-05-day-03"
title: "第 5 週 Day 3：兩題閉卷重寫、React Hook cleanup 與讀寫分離"
description: "140 分鐘日課：閉卷重寫 LeetCode 121 與 3，實作 useDebounce 和 useOnlineStatus 並驗證 cleanup，畫出 primary／replica 讀寫分離。"
tags: [Career, Interview, NeetCode 150, React, System Design]
keywords: ["Best Time to Buy and Sell Stock", "Longest Substring Without Repeating Characters", "Sliding Window", "useDebounce", "useOnlineStatus", "cleanup", "primary", "replica", "Database Scaling"]
---

# 第 5 週 Day 3：閉卷重現、Hook cleanup 與讀寫分離

> 安排日期：2026-10-07；完成狀態依實際練習記錄  
> 今日總時數：140 分鐘  
> 本週 NC150 分類：Sliding Window（121 用前綴最小值，不硬套縮窗）  
> 本週 System Design 主題：Database Scaling

接續[第 5 週 Day 2](/docs/career-blueprint/week-05-day-02)。今天以**閉卷重現與畫圖**為主，不追新題數。先保存自己的第一版與實際輸出，再展開參考內容；讀完範例不等於完成。網站上的勾選不會自動保存，請在自己的檔案留下證據。

## 今日完成定義

- [ ] **NeetCode 150｜45 分鐘**：閉卷重寫 [LeetCode 121](/docs/algorithms/leetcode/f0101-0200/l0121-best-time-to-buy-and-sell-stock) 與 [LeetCode 3](/docs/algorithms/leetcode/f0001-0100/l0003-longest-substring-without-repeating-characters)，畫圖標出各自的 expand／shrink 或狀態更新條件，跑測資。
- [ ] **React 實戰｜60 分鐘**：完成 `useDebounce`／`useOnlineStatus`，驗證 timer 與事件監聽的 cleanup；留下**可執行程式、測試、Profiler 或 Debug 證據之一**。
- [ ] **收尾｜15 分鐘**：用自己的話寫 5 句技術筆記，標記未完成項及下一個補做動作。
- [ ] **每日 System Design × 高併發 Combo｜20 分鐘**：畫 primary／replica 與讀寫分離；自己完成一張小圖／三個數字／一個 failure case／3 分鐘口述中的至少一項。

題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)。本頁的程式、圖與數字都是核對材料，自己的實測紀錄和產出請另外保存。System Design 若未完成，加入週末補課清單；不影響下週主線。

| 時間 | 任務 | 必須留下的證據 |
| --- | --- | --- |
| 20:30–21:15 | 121、3 閉卷重寫 | 兩份第一版、指標／狀態圖、預期與實際測試結果 |
| 21:15–22:15 | React Hooks | Hook 程式與 cleanup 的可驗證證據至少一項 |
| 22:15–22:30 | 收尾 | 自己寫的 5 句話、未完成項與補做動作 |
| 22:30–22:50 | Database Scaling Combo | primary／replica 讀寫圖及四選一主動產出 |

---

## Part 1｜NeetCode 150：兩題閉卷重現（45 分鐘）

先只看題目契約，關閉既有題解與編輯器提示。兩題都要說清「讀入下一個元素時更新什麼」，但只有 LeetCode 3 需要因重複字元收縮視窗。

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–5 | 口述兩題輸入、輸出與邊界 | 各一句契約 |
| 5–13 | 畫 `prices` 掃描與 `"abba"` 視窗軌跡 | 標出每步狀態和移動理由 |
| 13–33 | 從空白各重寫一題 | 保存第一版；記錄是否查提示 |
| 33–42 | 跑下方測資並修正 | 預期／實際、失敗原因 |
| 42–45 | 口述 invariant 與 Big-O | 兩題各一句 |

### 題一：121 Best Time to Buy and Sell Stock

最多一筆交易，買入必須早於賣出；無利可圖回傳 `0`。畫 `[7, 1, 5, 3, 6, 4]` 的每一天，填入「此前最低買價」和「到今天為止最大收益」。

```txt
第 i 天價格：          7    1    5    3    6    4
看完當天的最低價：   __   __   __   __   __   __
看完當天的最大收益： __   __   __   __   __   __
```

- **Expand／推進條件：**每次讀入下一天的價格，更新此前最低價與最大收益。
- **Shrink 條件：**無；這題不靠移動左界排除舊價格。若把今天的新低價當買點，當天收益為 `0`，不會憑空產生有效交易。
- **不變量：**處理完第 `i` 天後，`minPrice` 是到該天為止的最低價，`best` 是已處理日期中合法買賣的最大非負收益。

測資：`[7,1,5,3,6,4] → 5`；`[7,6,4,3,1] → 0`；`[5] → 0`；`[3,8,1,2] → 5`。記錄自己實際跑出的四個結果。

### 題二：3 Longest Substring Without Repeating Characters

輸出**連續**且字元不重複的最長子字串長度。畫 `"abba"`，每輪標 `left`、`right`、目前字元、視窗內容與答案；最後一個 `a` 到來時檢查左界有沒有錯誤地後退。

```txt
字元位置：      0:a   1:b   2:b   3:a
left：         ___   ___   ___   ___
合法視窗：     ___   ___   ___   ___
目前最大長度： ___   ___   ___   ___
```

- **Expand 條件：**右界逐字向右，嘗試納入新字元。
- **Shrink 條件：**若新字元在目前視窗內已出現，左界向右移過舊出現位置；左界只前進、不後退。若用 `Set` 實作，則在重複消失前持續刪除左端字元。
- **不變量：**每次更新答案前，`[left, right]` 內所有字元互不重複。

測資：`"abcabcbb" → 3`；`"bbbbb" → 1`；`"abba" → 2`；`"" → 0`；`"dvdf" → 3`。記錄自己實際跑出的五個結果。

<details>
<summary>兩題都畫完、跑完第一版後再核對參考</summary>

121 的最低價依序是 `7, 1, 1, 1, 1, 1`，最大收益依序是 `0, 0, 4, 4, 5, 5`。每個價格只讀一次，時間 `O(n)`、額外空間 `O(1)`。

3 的 `"abba"` 左界依序是 `0, 0, 2, 2`，合法視窗依序為 `"a"`、`"ab"`、`"b"`、`"ba"`，答案是 `2`。以最後出現位置 `lastSeen` 實作時，更新式是 `left = Math.max(left, lastSeen.get(char)! + 1)`；只有舊位置仍在目前視窗內，才真的發生收縮。每個右界處理一次，時間 `O(n)`，額外空間隨字元種類增加，最多 `O(min(n, |Σ|))`。

</details>

| 題目 | 第一版檔案／位置 | 查提示前是否完成 | 實際測試結果 | 一個修正 |
| --- | --- | --- | --- | --- |
| 121 | `＿＿＿` | `＿＿＿` | `＿＿＿` | `＿＿＿` |
| 3 | `＿＿＿` | `＿＿＿` | `＿＿＿` | `＿＿＿` |

---

## Part 2｜React 實戰：`useDebounce`／`useOnlineStatus`（60 分鐘）

先寫 Hook 契約，再實作。`useDebounce(value, delayMs)` 今天採**延遲輸出值**的語意，與 Day 1 的 `useDebouncedValue` 相同；它不負責取消搜尋請求。`useOnlineStatus()` 回傳瀏覽器通報的線上狀態；`navigator.onLine` 是連線線索，**不能保證指定 API 可達**。參考 [React Effect 的 setup／cleanup 規則](https://react.dev/reference/react/useEffect)與 [MDN `Navigator.onLine` 說明](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine)。

| 分鐘 | 動作 | 檢查點 |
| ---: | --- | --- |
| 0–10 | 寫兩個 Hook 的 input／output／dependency／cleanup | 分清 timer 和 `online`／`offline` listener |
| 10–35 | 閉卷實作兩個 Hook 與最小呼叫端 | 能看到輸入值、延遲值、連線狀態 |
| 35–52 | 驗證快速輸入、改 delay、事件切換、卸載 | 記錄實際操作與輸出 |
| 52–60 | 保存證據並說出一個限制 | 程式、測試、Profiler 或 Debug 至少一項 |

| Hook | Input／初始輸出 | Effect 依賴 | Cleanup |
| --- | --- | --- | --- |
| `useDebounce` | `value`、非負有限的 `delayMs`；初始輸出等於 `value` | `value`、`delayMs` | 清除上次 timer；改值、改 delay、卸載都要發生 |
| `useOnlineStatus` | 無輸入；初始值讀 `navigator.onLine` | 無，訂閱一次 | 移除 `online` 和 `offline` 兩個 listener |

先在自己的 React 練習專案從空白寫。若用伺服器渲染，須另處理 `navigator` 不存在與初始畫面的 hydration 一致性；以下參考實作是**瀏覽器端練習版本**。

<details>
<summary>寫完自己的版本後再看參考 Hook</summary>

```tsx
import { useEffect, useState } from 'react';

export function useDebounce<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const sync = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    sync();
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  return isOnline;
}
```

呼叫端可用 `const delayedQuery = useDebounce(query, 300)`；輸入框顯示 `query`，搜尋條件顯示 `delayedQuery`。`sync()` 讓訂閱完成後再讀一次狀態，縮小初始讀取與 listener 註冊之間的落差。開發環境的 Strict Mode 會額外執行一次 setup → cleanup → setup，不能把這當作 listener 一定洩漏的證據；要核對最後是否只留下一組有效訂閱。

</details>

**驗證紀錄：**每項先寫預期，再寫實際結果與證據位置。

| 情境 | 預期 | 實際／證據位置 |
| --- | --- | --- |
| 300 ms 內輸入 `a`、`ab`、`abc` | 舊 timer 被取消；停下 300 ms 後才輸出 `abc` | `＿＿＿` |
| `delayMs` 由 300 改 500 | 取消舊 timer，依新延遲排程 | `＿＿＿` |
| `useDebounce` 呼叫端卸載 | 尚未觸發的 timer 被清除 | `＿＿＿` |
| 模擬 `online`／`offline` | 狀態跟隨瀏覽器事件變化 | `＿＿＿` |
| `useOnlineStatus` 呼叫端卸載 | 兩種 listener 都被移除 | `＿＿＿` |

可以用測試監看 `clearTimeout`／`removeEventListener`，或暫時加 `console.count` 觀察 setup 與 cleanup，保存實際輸出。Profiler 可記 render／commit，但**單靠 Profiler 無法直接證明 listener 已移除**；若選它作證據，也要能說明觀察到的範圍。證據類型 `＿＿＿`；檔案／測試命令／截圖位置 `＿＿＿`；實際結果 `＿＿＿`；待修正 `＿＿＿`。

---

## Part 3｜收尾：自己的五句技術筆記（15 分鐘）

蓋住上文，用自己的話各寫一句，帶出原因或限制，不抄參考定義。

1. LeetCode 121 為何只保留歷史最低價，以及它為何沒有 shrink？`＿＿＿＿＿＿`
2. LeetCode 3 遇到重複字元時，左界何時前進、為何不能後退？`＿＿＿＿＿＿`
3. `useDebounce` 的 timer 在哪三種情境會被 cleanup？`＿＿＿＿＿＿`
4. `useOnlineStatus` 為何要移除兩種 listener，`navigator.onLine` 又不能保證什麼？`＿＿＿＿＿＿`
5. 寫入 primary 後立刻讀 replica，使用者可能看到什麼？`＿＿＿＿＿＿`

| 未完成項 | 卡點 | 週末補做時段與最小動作 | 完成證據 |
| --- | --- | --- | --- |
| `＿＿＿` | `＿＿＿` | `＿＿＿` | `＿＿＿` |

若全部完成，在第一格寫「無」；不要把計畫中的測試寫成已通過。

---

## Part 4｜每日 System Design × 高併發 Combo：primary／replica 讀寫分離（20 分鐘）

### 今日微題

沿用 users／orders：建立訂單寫入 **primary**，一般「最近訂單」列表可考慮讀 **replica**。先畫請求流向、primary 到 replica 的複製方向，再標出「剛建立訂單後立刻開列表」的讀取路徑。以常見的非同步複製作練習假設：primary 提交與 replica 套用之間可能有延遲；實際可見性要依資料庫設定與量測判斷。參考 [PostgreSQL standby 與 streaming replication 文件](https://www.postgresql.org/docs/current/warm-standby.html)。

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–5 | 畫 API、primary、replica 的箭頭 | 寫入、複製、讀取方向 |
| 5–10 | 標註一般讀與寫後即讀 | 哪個讀取可能拿到舊資料 |
| 10–15 | 設一個 replica lag 門檻與切回 primary 的規則 | 寫出要量測的指標與代價 |
| 15–20 | 完成四選一主動產出 | 小圖／三個數字／failure case／3 分鐘口述 |

<details>
<summary>自己畫完再看參考小圖</summary>

```txt
                   建單／更新訂單 ──→ primary（權威寫入）
                 ↗                           │
使用者 → API／路由                             │ 複製變更（可能延遲）
                 ↘                           ↓
                   一般列表讀取 ───→ replica（唯讀）

剛寫完立刻查自己的訂單／付款狀態 ──→ primary，或使用經驗證的讀己之寫機制
replica lag 超過門檻／replica 故障 ──→ 暫停路由到該副本；評估 primary 容量與降級
```

讀寫分離可以把部分讀取負載移出 primary，但不會自動增加 primary 的寫入能力。若寫入成功後立即把關鍵結果送去 replica 查，可能短暫讀不到剛建立的訂單；單純把讀取流量平均分配給副本，也不保證每個讀取都最新。故障時切回 primary 會增加 primary 的讀取壓力，須先估容量、限流或降級。

</details>

**四選一，至少自己完成一項並保存：**

- [ ] **一張小圖：**畫 primary、至少一個 replica、讀路由、寫路由和複製方向；標出哪條路徑要求讀己之寫。
- [ ] **三個數字：**自訂帶單位的尖峰讀 QPS、寫 TPS、可接受 replica lag；算出讀寫比例，說明這些數字仍不足以直接決定副本數。示範假設：`2,000 reads/s`、`100 writes/s`、可容忍 `3 s` 延遲，比例 `20:1`；這是練習假設，非實測或服務保證。
- [ ] **一個 failure case：**primary 已提交訂單，replica 落後導致列表查無新訂單。寫出觸發、使用者現象、replication lag／錯誤率等觀測、關鍵頁改讀 primary 的補救，以及恢復後如何驗證。
- [ ] **3 分鐘口述：**0:00–0:45 畫正常讀寫；0:45–1:30 說複製延遲與讀己之寫；1:30–2:15 說路由和 lag 門檻；2:15–3:00 說一個故障與代價。

**自己的產出位置：**`＿＿＿`；**一個追問或未解風險：**`＿＿＿`。

---

## 今日完成檢查與週末補課

每列只選一個真實狀態；參考實作、示意圖與示範數字不算自己的成果。

| 項目 | 尚未完成 | 參考後完成 | 閉卷／獨立完成且有證據 |
| --- | :---: | :---: | :---: |
| 121、3 重寫、條件圖與測試 | [ ] | [ ] | [ ] |
| 兩個 React Hooks 與至少一項可驗證證據 | [ ] | [ ] | [ ] |
| 自己寫的五句話與未完成標記 | [ ] | [ ] | [ ] |
| 讀寫分離設計與至少一項主動產出 | [ ] | [ ] | [ ] |

**未完成才加入週末補課清單：**

- [ ] 121／3 尚未閉卷重現或測試：週末 25 分鐘，重畫圖、從空白重寫弱的一題並保存測試輸出。
- [ ] React cleanup 尚無證據：週末 30 分鐘，補測 timer、兩個 listener 的改變與卸載路徑，保存程式、測試、Profiler 或 Debug 紀錄之一。
- [ ] 五句筆記或未完成標記尚未寫齊：週末 10 分鐘，補上自己的句子與下一個最小動作。
- [ ] **System Design 尚無主動產出：週末 20 分鐘**，補一張小圖、三個數字、一個 failure case 或 3 分鐘口述；**不影響下週主線**。
- [ ] 今日全部完成，無需補課；此項不可與上面任一補課項同時勾選。

明天開始前閉卷回答：121 為什麼沒有 shrink？`"abba"` 最後一個 `a` 為何不能讓左界後退？cleanup 分別清掉哪兩類外部資源？剛寫完的訂單何時應避開 replica？
