---
sidebar_position: 4
sidebar_label: "Day 4"
slug: "/career-blueprint/week-06-day-04"
title: "第 6 週 Day 4：Valid Parentheses、Python Generator Pipeline 與 Queue 可靠性"
description: "140 分鐘日課：用 Stack 完成 Valid Parentheses 的 Pattern、程式、測試與 Big-O；實作 Python generator pipeline，比較記憶體與錯誤處理；練習 Queue 的 ordering、duplicate 和 poison message。"
tags: [Career, Interview, NeetCode 150, Python, System Design]
keywords: ["Valid Parentheses", "LeetCode 20", "Stack", "Python generator", "generator pipeline", "lazy processing", "memory", "ordering", "duplicate", "poison message", "Queue", "Event-driven", "DLQ"]
---

# 第 6 週 Day 4：Stack、Generator Pipeline 與事件處理邊界

> 安排日期：2026-10-15；實際練習以當日為準  
> 今日總時數：140 分鐘  
> 練習重點：辨認 Stack Pattern、串接惰性資料處理、推演事件失敗路徑  
> 本週 System Design 主題：Queue／Event-driven

接續 [第 6 週 Day 3](/docs/career-blueprint/week-06-day-03)。先留下自己的判斷、程式與測試，再展開參考解析。知識題先單選；進度依實際結果勾選。Markdown 勾選不會在網站自動保存，請另存程式、測試輸出與圖；「尚未完成」和「已完成」不可同時勾選。

## 今日完成定義

- [ ] **NeetCode 150｜60 分鐘**：指定 Valid Parentheses，完成 Pattern 判斷、程式、測試、Big-O；Tree／Graph／DP 卡住時優先畫圖與追狀態。
- [ ] **Python 實作｜50 分鐘**：寫 generator pipeline，實際比較記憶體使用方式與錯誤何時發生、如何處理。
- [ ] **收尾｜10 分鐘**：執行測試，把未完成的最小步驟移入週末補課清單。
- [ ] **每日 System Design × 高併發 Combo｜20 分鐘**：處理 ordering、duplicate、poison message；自己完成一張小圖／三個數字／一個 failure case／3 分鐘口述，至少一項。

題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)。System Design 若未完成，也加入週末補課清單；不影響下週主線。

| 時間 | 任務 | 必須留下的證據 |
| --- | --- | --- |
| 20:30–21:30 | Valid Parentheses | Pattern、第一版程式、測資結果、Big-O |
| 21:30–22:20 | Python generator pipeline | 可執行程式、測試輸出、記憶體與錯誤處理比較 |
| 22:20–22:30 | 收尾 | 測試命令、未完成步驟與週末補課安排 |
| 22:30–22:50 | Queue／Event-driven Combo | ordering／duplicate／poison 的處理方案和一項主動產出 |

---

## Part 1｜NeetCode 150：Valid Parentheses（60 分鐘）

先看 [LeetCode 20 官方題目](https://leetcode.com/problems/valid-parentheses/)，不要先打開已有解法的 [Valid Parentheses 筆記](/docs/algorithms/leetcode/f0001-0100/l0020-valid-parentheses)。題目輸入只包含 `()[]{}`，長度為 1 到 10,000；正確答案要求每個開括號由**同種類**括號依**正確巢狀順序**關閉。

### 今日 60 分鐘執行節奏

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–8 | 重述 Input／Output，手算範例 | 寫下有效與無效各一組 |
| 8–18 | 提出直接做法並找 Pattern | 說明為何只記數量不夠 |
| 18–35 | 閉卷實作 | TypeScript 或 Python 第一版 |
| 35–48 | 跑測資並修正 | 預期／實際、錯誤原因 |
| 48–55 | 手動追蹤 Stack | 逐字寫出未配對的開括號 |
| 55–60 | 寫 Big-O 與口述 | 不變量、時間和最壞額外空間 |

### 1. 契約與 Pattern：為何是 Stack？

先比較 `"([{}])"` 和 `"([)]"`：兩者的開、關括號數量都相同，只有第一個能依巢狀順序配對。最近打開、尚未關閉的括號必須最先被關閉，正是 **後進先出（LIFO）**。Stack 保存尚未配對的開括號；遇到關括號時，必須與 Stack 頂端配對。只用三種括號各自的計數，無法辨別 `"([)]"` 的錯誤順序。

**單選｜讀到 `"(["` 後，下一個字元是 `')'`，應如何判斷？**

- [ ] A. 前面出現過 `'('`，所以可以配對。
- [ ] B. Stack 頂端是 `'['`，和 `')'` 不匹配，立即回傳 `false`。
- [ ] C. 先略過 `')'`，最後只比較括號總數。

<details>
<summary>先選完再看答案與解析</summary>

**答案：B。** `')'` 不能越過較晚打開的 `'['` 去關閉 `'('`。Stack 頂端代表下一個必須被關閉的開括號。

</details>

在寫程式前，先用自己的話補完三句計畫：

```txt
遇到開括號：＿＿＿＿＿＿
遇到關括號：＿＿＿＿＿＿
整段讀完後：＿＿＿＿＿＿
```

本題的狀態不變量：**處理完前 `i` 個字元後，Stack 從底到頂正好是該前綴中尚未配對的開括號，且順序等於它們出現的順序。** 如果關括號和頂端不符，後面的字元也無法修復此前綴。

### 2. 閉卷實作與追狀態

從空白寫 `isValid(s)`／`is_valid(s)`，保存第一版。不要只寫「我知道用 Stack」；必須寫出遇到關括號時，空 Stack 與種類不符各如何處理。

| 已讀前綴 | Stack（底 → 頂） | 下一步 |
| --- | --- | --- |
| `"("` | `(` | 等待 `)` |
| `"(["` | `( [` | 下一個必須是 `]` |
| `"([]"` | `(` | `]` 已關閉 `[` |
| `"([])"` | 空 | 有效結束 |

**單選｜讀完全部字元後 Stack 還有 `'('`，答案是什麼？**

- [ ] A. `true`，沒有遇到錯誤的關括號。
- [ ] B. `false`，仍有尚未關閉的開括號。
- [ ] C. 依括號總長度是否為偶數決定。

<details>
<summary>追完自己的狀態後再看答案</summary>

**答案：B。** 過程中沒有錯配，只代表每個已讀的關括號都合法；結束時還必須沒有未配對的開括號。

</details>

### 3. 測試、Big-O 與參考實作

先為下表寫預期，再執行自己的程式；不要用「程式跑出什麼」決定預期。

| 輸入 | 預期 | 要抓的錯誤 |
| --- | --- | --- |
| `"()"` | `true` | 基本配對 |
| `"()[]{}"` | `true` | 相鄰不同種類 |
| `"([])"` | `true` | 巢狀配對 |
| `"([)]"` | `false` | 種類數量正確但順序錯 |
| `"(]"` | `false` | 頂端種類錯 |
| `"]"` | `false` | 空 Stack 遇關括號 |
| `"(("` | `false` | 結束時 Stack 非空 |
| `"{[]}"` | `true` | 三種括號巢狀 |

`""` 不在官方長度限制內；若自行測空字串，要明確把它當作**擴充契約**，不要用它代替官方邊界測試。奇數長度可提早判 `false`，但不是正確性所必需。

<details>
<summary>保存第一版並跑完測試後，再看 TypeScript 參考實作</summary>

```ts
function isValid(s: string): boolean {
  const expected: Record<string, string> = {
    ")": "(",
    "]": "[",
    "}": "{",
  };
  const stack: string[] = [];

  for (const char of s) {
    if (char === "(" || char === "[" || char === "{") {
      stack.push(char);
      continue;
    }
    if (stack.pop() !== expected[char]) return false;
  }

  return stack.length === 0;
}
```

每個字元最多進 Stack、出 Stack 各一次，因此時間 `O(n)`；最壞情況全部是開括號，額外空間 `O(n)`。映射表只有三組，屬於常數空間。

</details>

### 今日演算法驗收

- [ ] 在看參考實作前，說出「最近開啟、最先關閉」並判斷 Stack Pattern。
- [ ] 保存第一版程式，跑完至少上表八組測資，記錄一組實際輸出。
- [ ] 能畫出 `"([)]"` 在哪一個字元失敗，解釋為何單純計數會誤判。
- [ ] 能從不變量說明空 Stack、頂端不符與結束時非空三種失敗。
- [ ] 寫出時間 `O(n)`、額外空間 `O(n)`，而非把固定映射表算成 `O(n)`。

Tree／Graph／DP 的卡關規則留給後續題型：Tree／Graph 畫節點與走訪狀態，DP 列狀態和轉移；今天的 Valid Parentheses 要追的是 Stack 頂端與未配對序列。

---

## Part 2｜Python 實作：Generator Pipeline（50 分鐘）

[第 6 週 Day 2](/docs/career-blueprint/week-06-day-02) 已練過單個 `yield`。今天把「讀取 → 解析 → 篩選 → 轉換 → 消費」串起來，觀察資料何時真正被處理。情境是逐行讀取訂單金額文字，只保留金額至少 100 的資料並換算含稅金額。以 Python 3.10 以上與標準函式庫完成；延伸可讀 [Python `itertools` 文件](https://docs.python.org/3/library/itertools.html)。

### 今日 50 分鐘節奏

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–8 | 畫 Pipeline，定義輸入和錯誤契約 | 每階段接收／產生什麼 |
| 8–25 | 自己寫三個 generator stage | 解析、篩選、轉換 |
| 25–35 | 寫消費端並測試 | 成功與無效資料的實際輸出 |
| 35–43 | 比較 list 與 generator | 何時配置記憶體、何時觸發錯誤 |
| 43–50 | 改一種錯誤策略並口述 | fail-fast 與逐筆隔離的取捨 |

### 1. 先定義資料流與契約

```txt
文字來源 → parse_amounts → filter_large → add_tax → sum／list 消費端
                 ↑                 ↑              ↑
             可能解析失敗       只讓 >=100 通過    乘上 1.05
```

輸入每行預期是非負整數，例：`"120"`。主版本遇到 `"oops"` 時 **fail-fast**，拋出 `ValueError`，不能悄悄當成 0。`parse_amounts`、`filter_large`、`add_tax` 都應逐筆產生值；`list(...)` 和 `sum(...)` 才是終端消費。為了讓範例易讀，金額用整數與浮點乘法；正式金額計算應另外約定貨幣精度和捨入規則。

**單選｜建立 `pipeline = add_tax(filter_large(parse_amounts(lines)))` 的當下，`"oops"` 會立刻報錯嗎？**

- [ ] A. 會，建立 generator 時已把整份來源讀完。
- [ ] B. 不會；消費端向 pipeline 要到該筆時，才執行解析並可能拋錯。
- [ ] C. 永遠不會，generator 會自動忽略錯誤。

<details>
<summary>先猜何時執行，再看答案</summary>

**答案：B。** Generator 的函式體通常在迭代時才執行。錯誤會沿著迭代鏈傳到消費端；單純建立 pipeline 並不代表資料已通過驗證。

</details>

### 2. 閉卷實作，再核對參考版本

先自己寫出三個函式及至少四組測試。`lines` 可先用 list 模擬，之後再換成檔案 iterator；不用為練習建立真實大檔案。

<details>
<summary>完成自己的版本後，再看可執行參考程式</summary>

```python
from collections.abc import Iterable, Iterator


def parse_amounts(lines: Iterable[str]) -> Iterator[int]:
    for line in lines:
        amount = int(line.strip())
        if amount < 0:
            raise ValueError(f"negative amount: {amount}")
        yield amount


def filter_large(amounts: Iterable[int]) -> Iterator[int]:
    for amount in amounts:
        if amount >= 100:
            yield amount


def add_tax(amounts: Iterable[int]) -> Iterator[float]:
    for amount in amounts:
        yield amount * 1.05


def pipeline(lines: Iterable[str]) -> Iterator[float]:
    return add_tax(filter_large(parse_amounts(lines)))


assert list(pipeline(["40", "100", "200"])) == [105.0, 210.0]
assert list(pipeline([])) == []
assert list(pipeline(["99", "100"])) == [105.0]

stream = pipeline(["100", "oops", "200"])
assert next(stream) == 105.0
try:
    next(stream)
except ValueError:
    pass
else:
    raise AssertionError("invalid amount must fail when consumed")
```

另測 `"-1"` 被拒絕。每次要重新遍歷時，必須重新建立 pipeline；已消耗的 generator 不能直接倒回去。若在檔案上迭代，消費動作要放在 `with open(...)` 區塊內，避免檔案先關閉。

</details>

### 3. 比較記憶體與錯誤處理

| 寫法 | 中間資料 | 錯誤出現時機 | 適合情境 |
| --- | --- | --- | --- |
| `parsed = [int(x) for x in lines]` 再建立其他 list | 每階段可保留整批結果，額外記憶體通常隨筆數成長 | 建立對應 list 的當下 | 需要重複遍歷、索引或保留全量結果 |
| `add_tax(filter_large(parse_amounts(lines)))` | 每階段逐筆傳遞；若來源也串流，Pipeline 本身只需少量額外狀態 | 消費到錯誤那一筆時 | 單次遍歷、大量資料或逐筆處理 |

這個比較只談 **Pipeline 中間結果**：若 `lines` 本來就是一個大 list，來源仍占記憶體；若最後呼叫 `list(pipeline(...))`，輸出也會完整存進記憶體。用 `sum(pipeline(...))` 才能在不保留全部輸出的情況下計算總額。不要把「generator」直接說成整個程式一定是 `O(1)` 記憶體。

錯誤策略要依業務需求選：

- **Fail-fast**：壞資料讓當次消費失敗，適合必須整批資料有效才能使用的計算；先前已發出的值或副作用不會自動回滾。
- **逐筆隔離**：在解析階段捕捉 `ValueError`，記錄行號與原始值，略過或送到錯誤清單，再處理下一筆；適合允許部分成功的匯入。不得無紀錄地吞錯。

**單選｜要同時做到「跳過壞資料」與「知道哪些行失敗」，應把 `try/except` 放在哪裡？**

- [ ] A. 在逐行解析時捕捉，帶行號記錄錯誤，再繼續迭代。
- [ ] B. 只在最外層 `list(pipeline(...))` 捕捉，然後假設後面資料已完成。
- [ ] C. 不處理，generator 會自動重試壞資料。

<details>
<summary>先選完再看解析</summary>

**答案：A。** 外層捕捉只能知道整條迭代中斷，不能自然地逐筆恢復。若要跳過某筆並繼續，處理位置應靠近能辨識該筆與行號的解析階段。錯誤紀錄也要有去處。

</details>

### Python 今日驗收

- [ ] 三個 generator stage 與消費端可執行，保留自己的程式和命令。
- [ ] 測到門檻值 `100`、空來源、非數字、負數，保存實際輸出。
- [ ] 能指出來源 list、Pipeline 中間值、終端輸出各自的記憶體成本。
- [ ] 能說出錯誤是在消費時出現，並比較 fail-fast 與逐筆隔離的後果。

---

## Part 3｜收尾：執行測試與週末補課（10 分鐘）

前 5 分鐘重跑演算法和 Python 測試；後 5 分鐘把沒有通過的項目寫成**可在週末完成的最小動作**。若稍後的 System Design Combo 未完成，回來補入同一清單。

| 項目 | 實際命令／證據位置 | 結果 | 未完成時的下一步 |
| --- | --- | --- | --- |
| LeetCode 20 | `＿＿＿` | `＿＿＿` | `＿＿＿` |
| Python generator pipeline | `＿＿＿` | `＿＿＿` | `＿＿＿` |
| Queue Combo（完成後回填） | `＿＿＿` | `＿＿＿` | `＿＿＿` |

### 未完成才加入的週末補課清單

- [ ] 週六 30 分鐘：閉卷重寫 Valid Parentheses，跑八組測資，補上 `"([)]"` 的 Stack 狀態與 Big-O。
- [ ] 週六 25 分鐘：完成 generator pipeline，補測非數字、負數、門檻值與錯誤時機，記錄 list／generator 記憶體比較。
- [ ] 週日 20 分鐘：補 Queue 的 ordering、duplicate、poison message 推演，完成一張圖／三個數字／failure case／3 分鐘口述其中一項。
- [ ] 今日全部完成，無需補課；此項不可和以上補課項同時勾選。

---

## Part 4｜每日 System Design × 高併發 Combo：ordering、duplicate、poison message（20 分鐘）

### 今日微題：訂單事件重送、亂序和卡住時怎麼辦？

沿用本週的 Producer → Broker → Consumer。假設一筆訂單依序產生 `OrderCreated`、`OrderPaid`；Consumer 更新查詢用的訂單狀態。今天只處理**同一筆訂單**的順序，並假設 Broker 可能至少投遞一次，Consumer 可能重啟或重試。前一天的 [retry、idempotency、DLQ 練習](/docs/career-blueprint/week-06-day-03) 可作複習。

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–5 | 畫同一筆訂單的事件順序 | `Created(v1) → Paid(v2)` |
| 5–10 | 推演重送與亂序 | `Paid(v2)` 先到、`Created(v1)` 重送 |
| 10–15 | 推演 poison message | 重試上限、DLQ、人工／自動修復入口 |
| 15–20 | 完成一項主動產出 | 圖／三個數字／failure case／口述 |

### 1. 三種狀況，各要一個明確決策

| 狀況 | 可能的現象 | 起點方案與代價 |
| --- | --- | --- |
| **Ordering** | `OrderPaid(v2)` 比 `OrderCreated(v1)` 先被套用，狀態被舊事件覆蓋 | 以 `order_id` 分區維持同一 key 的順序；Consumer 仍檢查版本／前置狀態。不同訂單不要求全域順序；跨服務或重放時不能只依賴 Broker 順序。 |
| **Duplicate** | 成功處理後、ack 前 Consumer 崩潰，Broker 再送一次 | 事件有穩定 `event_id`；同一個持久化交易中檢查並記錄已處理 ID、更新業務狀態。單純在記憶體用 set，重啟後會失效。 |
| **Poison message** | 格式永遠無法解析或違反契約，反覆重試占住分區 | 區分暫時性與永久性錯誤；有限次重試後連同 payload、錯誤、次數送 DLQ，告警並設修復／重放流程。若把它移走讓後續事件繼續，仍須保護同一訂單的狀態順序。 |

**單選｜`OrderPaid(v2)` 先到，而本地尚無 `OrderCreated(v1)`，哪個處理較安全？**

- [ ] A. 直接把狀態設成已付款，忽略缺少建立事件。
- [ ] B. 依事件版本與狀態契約暫緩或拒絕套用，查明缺失的前置事件，再按順序恢復。
- [ ] C. 只要訊息來自同一 Broker，就不可能亂序。

<details>
<summary>先畫出狀態轉移，再看答案</summary>

**答案：B。** 分區順序只涵蓋特定寫入與消費路徑；重放、跨來源或配置錯誤仍可能讓本地狀態不符。`Paid` 不能在缺少必要前置狀態時被當作正常完成。實作需定義暫緩多久、何時告警及如何補事件。

</details>

### 2. 主動產出：四選一，自己完成並保存

#### [ ] 一張小圖

畫 `Producer → Broker（order_id 分區）→ Consumer → DB`，標出 `event_id` 去重表、訂單版本檢查，以及「有限次重試 → DLQ → 修復重放」路徑。自己畫，不把本頁文字當完成品。

#### [ ] 三個數字

自行設定「每秒事件數、重複投遞比例、毒性訊息比例」三個帶單位的假設，算每分鐘可能出現多少次重複投遞與毒性事件。例如假設 `1,000 events/s`、`0.5%` 重複、`0.01%` 毒性，則每分鐘約 `300` 次重複投遞和 `6` 筆毒性事件。這是練習假設，不是量測；另寫出要監控的實際指標，如去重次數、DLQ 新增量與最舊訊息等待時間。

#### [ ] 一個 failure case

寫出 `OrderPaid(v2)` 因解析錯誤變成 poison message 的**觸發 → 使用者現象 → 觀測 → 緩解 → 校驗**。說明它進 DLQ 後，如何避免後續 `OrderRefunded(v3)` 在缺少 `Paid(v2)` 時錯誤套用；修復 payload 後依版本重放並核對資料庫狀態。

#### [ ] 3 分鐘口述

```txt
0:00–0:45  同一筆訂單要保證什麼順序；為何不要求全域順序
0:45–1:30  event_id 去重、資料庫交易與 ack 前崩潰
1:30–2:15  poison message 的有限重試、DLQ、告警
2:15–3:00  修復與重放時，如何檢查版本並避免狀態倒退
```

### 今日 System Design 驗收

- [ ] 能分辨「同一 `order_id` 順序」與全域順序，說出版本檢查的目的。
- [ ] 能推演 ack 前崩潰造成的 duplicate，說出持久化去重與狀態更新的原子邊界。
- [ ] 能說明 poison message 為何不能無限重試，DLQ 後如何告警、修復、重放。
- [ ] 自己完成並保存四項主動產出中的至少一項。
- [ ] 若未完成，已加入週末補課清單；下週主線照原計畫前進。

---

## 今日結束打卡

每組依實際證據**單選**狀態；看過參考答案不等於完成。

**Valid Parentheses**

- [ ] 尚未完成。
- [ ] 參考後寫出程式，仍需閉卷重寫或補測。
- [ ] 已獨立完成 Pattern、程式、八組測資與 Big-O。

**Python generator pipeline**

- [ ] 尚未完成。
- [ ] 已寫 Pipeline，但缺測試或記憶體／錯誤處理比較。
- [ ] 已執行 Pipeline 與錯誤測試，能說明惰性、來源與輸出的記憶體成本。

**Queue／Event-driven Combo**

- [ ] 尚未完成，加入週末補課清單。
- [ ] 已討論三種狀況，但尚無自己的主動產出，加入週末補課清單。
- [ ] 已完成並保存至少一項小圖、三個數字、failure case 或 3 分鐘口述。

**收尾**

- [ ] 已保存測試命令與實際結果，未完成步驟已移入週末清單。
- [ ] 尚未完成，週末補做測試與清單。

明天開始前閉卷回答：`"([)]"` 為什麼不能只靠括號計數判斷？`pipeline(...)` 建好後何時才會遇到壞資料？`OrderPaid(v2)` 先於 `OrderCreated(v1)` 到達時，Consumer 應檢查什麼？
