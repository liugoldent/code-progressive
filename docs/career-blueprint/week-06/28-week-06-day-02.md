---
sidebar_position: 2
sidebar_label: "Day 2"
slug: "/career-blueprint/week-06-day-02"
title: "第 6 週 Day 2：Minimum Size Subarray Sum／Minimum Window Substring、Python Generator 與 Queue 資料流"
description: "140 分鐘日課：優先練習 Medium 209 的可變長度視窗，或挑戰 Hard 76 的字元需求模板；接著練 Python generator、React 回想與 Queue 資料流。"
tags: [Career, Interview, NeetCode 150, Python, React, System Design]
keywords: ["Minimum Size Subarray Sum", "LeetCode 209", "Minimum Window Substring", "LeetCode 76", "Sliding Window", "Python iterator", "yield", "generator", "lazy processing", "React mental model", "Producer", "Broker", "Consumer", "Queue", "Event-driven"]
---

# 第 6 週 Day 2：可變長度視窗、Python 惰性處理與 Queue 資料流

> 安排日期：2026-10-13；實際練習以當日為準  
> 今日總時數：140 分鐘  
> 練習重點：演算法模板、Python 資料流、React 閉卷回想與事件處理  
> 本週 NC150 分類：Sliding Window  
> 本週 System Design 主題：Queue／Event-driven

接續 [第 6 週 Day 1](/docs/career-blueprint/week-06-day-01)。演算法 60 分鐘**預設練 Medium 209**：先能獨立寫出可變長度視窗，再視時間挑戰 Hard 76。兩題擇一作為今日主題即可；若選 76，目標是理解模板並獨立嘗試，不要求第一次就閉卷寫出最優解。看過答案只算學習過，不能勾成已完成。各項狀態依實際操作勾選，網站上的 Markdown 勾選不會自動保存，程式、測試與圖請自行留存。

## 今日完成定義

- [ ] **演算法｜60 分鐘**：預設完成 Medium 209 Minimum Size Subarray Sum；若已熟悉這題，可改挑戰 NeetCode 150 的 Hard 76 Minimum Window Substring。任選一題，先獨立嘗試，再測試並寫 Big-O；只看過答案不算完成。
- [ ] **Python 次主線｜45 分鐘**：解釋 iterator、`yield`、lazy processing，寫出並驗證一段逐筆處理資料的 generator。
- [ ] **React 回想｜15 分鐘**：不看稿講出昨天 controlled／uncontrolled、validation、focus 的心智模型與一個 trade-off。
- [ ] **每日 System Design × 高併發 Combo｜20 分鐘**：畫 Producer → Broker → Consumer，自己完成小圖／三個數字／failure case／3 分鐘口述至少一項。

題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)。System Design 若未完成，加入週末補課清單；不影響下週主線。

| 時間 | 任務 | 必須留下的證據 |
| --- | --- | --- |
| 20:30–21:30 | Medium 209（預設）或 Hard 76（挑戰） | 獨立紀錄、程式或偽碼、測資、Big-O、看提示層級 |
| 21:30–22:15 | Python iterator／yield | 可執行 generator、逐步輸出觀察、測試結果 |
| 22:15–22:30 | React 回想 | 閉卷口述紀錄與一個具體 trade-off |
| 22:30–22:50 | Queue／Event-driven Combo | Producer → Broker → Consumer 圖與至少一項自己的產出 |

---

## Part 1｜演算法：先選 Medium 209，或挑戰 Hard 76（60 分鐘）

### 預設題｜LeetCode 209 Minimum Size Subarray Sum（Medium）

給定正整數陣列 `nums` 與正整數 `target`，找出**總和至少為 `target` 的最短連續子陣列長度**；不存在就回傳 `0`。例如 `target = 7`、`nums = [2, 3, 1, 2, 4, 3]`，答案是 `2`，因為 `[4, 3]` 已達標。題目與既有筆記：[LeetCode 209｜Minimum Size Subarray Sum](/docs/algorithms/leetcode/f0201-0300/l0209-minimum-size-subarray-sum)；練習前先不要看筆記中的解法。

| 分鐘 | 任務 | 產出 |
| ---: | --- | --- |
| 0–10 | 讀題、手算兩組測資、寫暴力解思路 | 說清楚「連續」「至少」「最短」「無解回傳 0」 |
| 10–30 | 獨立寫第一版 | 保存程式或偽碼，記下卡住的位置 |
| 30–45 | 跑測資並修正 | 留下失敗案例與修正原因 |
| 45–60 | 寫 Big-O、口述視窗移動條件 | 解釋為何正整數是關鍵前提 |

先自行寫出預期值，再執行程式：

| `target` | `nums` | 預期長度 | 檢查點 |
| ---: | --- | ---: | --- |
| `7` | `[2, 3, 1, 2, 4, 3]` | `2` | 達標後還能縮短 |
| `4` | `[1, 4, 4]` | `1` | 單一元素達標 |
| `11` | `[1, 1, 1, 1, 1]` | `0` | 無解 |
| `5` | `[5]` | `1` | 單一元素 |
| `6` | `[1, 2, 3]` | `3` | 必須取整段 |
| `8` | `[2, 2, 2, 2, 2]` | `4` | 有多組同長答案 |

**面試口述題：** 為什麼總和達標後可以移動左端、未達標時要移動右端？如果允許負數，這套移動規則還可靠嗎？先用自己的測資說明，再看提示。

<details>
<summary>獨立嘗試後再看提示與驗收</summary>

維護目前連續區間的總和。右端加入新數字；只要總和達標，就記錄長度並嘗試移走左端，直到不再達標。因為元素都是正整數，右擴不會讓總和下降，左縮不會讓總和上升；這是移動規則成立的原因。左右指標各最多走過陣列一次，時間 `O(n)`、額外空間 `O(1)`。若允許負數，未達標時右擴也可能讓總和下降，這個簡單規則不再可靠。

完成標準：保存第一版、實際跑至少五組上表測資、記錄錯誤修正，並能閉卷說明移動條件和 Big-O。

</details>

### 挑戰題｜LeetCode 76 Minimum Window Substring（Hard）

先只看本節的題意與練習步驟。既有 [LeetCode 76｜Minimum Window Substring 題解](/docs/algorithms/leetcode/f0001-0100/l0076-minimum-window-substring) 會直接顯示完整程式，**前 30 分鐘不要打開**。官方題意可參考 [LeetCode 76](https://leetcode.com/problems/minimum-window-substring/description/)。

### 今日 60 分鐘執行節奏

| 分鐘 | 任務 | 產出 |
| ---: | --- | --- |
| 0–8 | 讀題、確認契約 | 說出連續子字串、重複字元數量、最短與無解回傳值 |
| 8–15 | 手算測資與暴力解 | 寫下每組預期值、暴力掃描會重做什麼 |
| 15–30 | 理解模板並獨立嘗試 | 自己定義視窗狀態、何時右擴、何時左縮；寫偽碼或初版 |
| 30–40 | 視卡點依序看提示 | 記錄看了第幾層、改動了哪個狀態或條件 |
| 40–52 | 修正與執行測試 | 保留第一版，至少跑下表 7 組 |
| 52–60 | 寫 Big-O 與口述 | 說出不變量、左／右指標移動次數與空間成本 |

### 1. 先確認題目契約

給定字串 `s` 與 `t`，找出 `s` 中**最短的連續子字串**，使它包含 `t` 每個字元所需的次數；找不到回傳空字串。同長最短答案若有多個，題目保證答案唯一。`t = "AABC"` 代表視窗至少要有兩個 `A`、一個 `B`、一個 `C`，只檢查字元種類會答錯。

**單選｜`s = "ABAAC"`、`t = "AAC"`，哪個視窗有效？**

- [ ] A. `"AC"`，因為三種字母都出現了。
- [ ] B. `"AAC"`，因為 `A` 出現兩次，且長度更短。
- [ ] C. `"ABA"`，因為它包含 `A` 與 `B`。

<details>
<summary>先選完再看答案</summary>

**答案：B。** 視窗必須覆蓋 `t` 的次數，且 `"AAC"` 是連續片段。

</details>

### 2. 前 30 分鐘：從暴力解到模板

先描述可保證正確的暴力解：枚舉每個起點與終點，檢查片段是否覆蓋 `t` 的計數，保留最短片段。若每個片段都重新計數，會反覆掃過相同字元；今天要找的是能重用視窗計數的資料流。

自己在紙上填好四個問題，再開始寫程式：

1. `need` 表示什麼？`window` 或剩餘需求表示什麼？
2. 右指標加入一個字元後，何時代表多滿足了一個**必要字元位置**？
3. 視窗已有效時，先記錄答案還是先移走左端？左端移走到什麼程度必須停止？
4. 最短答案只需要保存起點與長度，還是每次都複製子字串？這如何影響成本？

手算 `s = "ADOBECODEBANC"`、`t = "ABC"`：先找第一個有效視窗，再向左縮到下一次移動會失效；繼續右擴，最後應得到 `"BANC"`。在自己的紀錄中至少畫出一次「有效 → 縮小 → 失效」的狀態變化。

### 3. 測資與邊界

先寫預期值，再執行自己的 `minWindow(s, t)`／`min_window(s, t)`。題目限制為非空英文字母字串；空字串可當延伸測試，不必冒充官方限制。

| 類別 | `s` | `t` | 預期 | 檢查點 |
| --- | --- | --- | --- | --- |
| 官方範例 | `"ADOBECODEBANC"` | `"ABC"` | `"BANC"` | 多次有效、逐步縮小 |
| 單字元相等 | `"a"` | `"a"` | `"a"` | 第一個視窗 |
| 無解 | `"a"` | `"aa"` | `""` | 需求次數不足 |
| 重複需求 | `"ABAAC"` | `"AAC"` | `"AAC"` | 兩個 `A` |
| 多餘字元 | `"AAABBC"` | `"ABC"` | `"ABBC"` | 多餘 `A` 可移除 |
| 中間才符合 | `"zzabcz"` | `"abc"` | `"abc"` | 左端雜訊須縮掉 |
| 次數不夠 | `"ab"` | `"aab"` | `""` | 字元種類足夠仍無解 |
| 區分大小寫 | `"aA"` | `"A"` | `"A"` | 大小寫是不同字元 |

<details>
<summary>30 分鐘獨立嘗試後，再依序看三層提示</summary>

**提示 1｜狀態。** 用 `need` 保存 `t` 的每個字元需求。`matched` 可以表示目前視窗滿足了多少個必要字元位置，目標是 `matched == len(t)`；重複字元也要逐個計入。

**提示 2｜右擴。** 新字元若仍在需求範圍內，才讓 `matched` 增加。超過需求的多餘字元可保留在視窗內，但不增加滿足數。

**提示 3｜左縮。** 視窗有效時，先比較並保存目前最短的起點與長度，再移走左端。若移走的是恰好需要的一份字元，視窗會失效，必須先回到右擴。

</details>

<details>
<summary>完成測試與 Big-O 後，再看模板核對</summary>

可用 `need[ch]` 表示「還欠幾個 `ch`」：先記下 `t` 的需求；右擴時，若加入前 `need[ch] > 0`，這個字元補足一份需求，令 `matched += 1`，接著 `need[ch] -= 1`。當 `matched == len(t)`，目前視窗有效；先更新最短答案，再移走左端。若移走後 `need[left_ch] > 0`，代表剛拿走一份必需字元，令 `matched -= 1`。未在 `t` 中的字元不需加入 `need`。

關鍵不變量：`matched` 等於目前視窗已覆蓋的必要字元份數，上限為 `len(t)`。右、左指標各最多走過 `s` 一次，所以狀態更新是 `O(|s| + |t|)`；字元計數表為 `O(不同的 t 字元數)`。若每次更新答案都複製子字串，總成本可能增加；保存最佳起點與長度，最後再切出結果，可維持上述時間量級，結果字串本身另占 `O(答案長度)`。

</details>

### 今日驗收

- [ ] 前 30 分鐘未打開完整題解；保存自己的暴力解、視窗狀態與初版或偽碼。
- [ ] 若看了提示，記下層級與修正原因；沒有把看懂答案算成獨立完成。
- [ ] 至少 7 組測資有實際執行結果；失敗案例保留原版與修正。
- [ ] 能口述何時右擴、何時左縮、重複字元如何計數，以及 Big-O。

---

## Part 2｜Python 次主線：iterator、`yield`、lazy processing（45 分鐘）

今天練的是「資料何時被計算、誰保存目前進度」。情境：逐筆讀取事件，找出需要處理的訂閱事件。先用少量資料確認順序與過濾規則，再思考大量資料時如何避免一次建出全部中間結果。

### 今日 45 分鐘執行節奏

| 分鐘 | 任務 | 產出 |
| ---: | --- | --- |
| 0–8 | 分清 iterable 與 iterator | `iter()`、`next()`、`StopIteration` 的操作結果 |
| 8–17 | 理解 `yield` | 函式呼叫後何時執行、每次從哪裡恢復 |
| 17–32 | 實作 lazy pipeline | 自己寫過濾 generator 與逐筆消費程式 |
| 32–40 | 跑測試與觀察副作用 | 單次消費、只取前兩筆、空輸入 |
| 40–45 | 寫成本與適用邊界 | 記憶體、重複遍歷、外部資源生命週期 |

### 1. Iterable 與 iterator 是不同角色

`list` 是 iterable：可用 `iter(list)` 取得 iterator。iterator 會記住目前走到哪裡；`next()` 取得下一項，耗盡時拋出 `StopIteration`。對 list 重新呼叫 `iter()` 可以取得新的 iterator；同一個 iterator 已耗盡就不會自動回到起點。

```python
values = [10, 20]
cursor = iter(values)
assert next(cursor) == 10
assert next(cursor) == 20

try:
    next(cursor)
except StopIteration:
    print("已耗盡")
```

**單選｜`cursor = iter([10, 20])` 連續呼叫三次 `next(cursor)`，第三次會怎樣？**

- [ ] A. 自動回到 `10`。
- [ ] B. 回傳 `None`。
- [ ] C. 拋出 `StopIteration`。

<details>
<summary>操作完再看答案</summary>

**答案：C。** `for` 迴圈會替你處理這個停止訊號；直接呼叫 `next()` 則要自行處理。

</details>

### 2. `yield` 讓函式按需求暫停與恢復

包含 `yield` 的 generator function 呼叫後先得到 generator object，函式本體尚未開始執行。每次 `next()` 讓它跑到下一個 `yield`，交出值並保留局部狀態；再次取值時從停下的位置繼續。

先預測下面每一行何時印出，再執行：

```python
from collections.abc import Iterator


def event_ids() -> Iterator[str]:
    print("start")
    yield "e1"
    print("resume")
    yield "e2"


events = event_ids()     # 尚未印出 start
print(next(events))      # 印出 start、e1
print(next(events))      # 印出 resume、e2
```

`Iterator[str]` 表示這個函式回傳可逐次取出字串的 iterator；呼叫函式得到 generator object，並不會立即印出 `start`。

### 3. 自己寫一條逐筆過濾管線

需求：輸入一批字典事件，依原順序交出 `kind == "subscription_created"` 且 `email` 非空的 email；前後空白要去掉。不要先建立完整結果 list，也不要修改輸入。先自行完成 `yield` 函式，再展開參考實作。

```python
from collections.abc import Iterable, Iterator

Event = dict[str, str]


def valid_subscription_emails(rows: Iterable[Event]) -> Iterator[str]:
    # TODO：逐筆讀取、檢查 kind、整理 email，符合時才 yield
    ...
```

測試資料：

```python
rows: list[Event] = [
    {"kind": "subscription_created", "email": " a@example.com "},
    {"kind": "page_view", "email": "b@example.com"},
    {"kind": "subscription_created", "email": "   "},
    {"kind": "subscription_created", "email": "c@example.com"},
]

result = valid_subscription_emails(rows)
assert list(result) == ["a@example.com", "c@example.com"]
assert list(result) == []  # 同一個 generator 已耗盡
```

<details>
<summary>自己完成並測試後，再看參考實作</summary>

```python
from collections.abc import Iterable, Iterator

Event = dict[str, str]


def valid_subscription_emails(rows: Iterable[Event]) -> Iterator[str]:
    for row in rows:
        if row.get("kind") != "subscription_created":
            continue
        email = row.get("email", "").strip()
        if email:
            yield email
```

這裡只檢查非空與事件類型，沒有驗證 email 格式。輸出順序和輸入相同；每次只保留目前一筆 `row` 與 `email`。若呼叫 `list(...)`，呼叫端仍會把所有結果放進記憶體，惰性的優點就只留在中間處理階段。

</details>

### 4. 只消費需要的部分

用 `itertools.islice` 只取前兩筆，觀察來源是否只讀到足夠的資料：

```python
from itertools import islice


def source() -> Iterator[Event]:
    for index in range(1_000_000):
        print("read", index)
        yield {"kind": "subscription_created", "email": f"user{index}@example.com"}


first_two = list(islice(valid_subscription_emails(source()), 2))
assert first_two == ["user0@example.com", "user1@example.com"]
```

預期只印出 `read 0`、`read 1`，因為下游只要求兩筆有效結果。若前面有無效事件，上游可能需要讀取超過兩筆，直到找到兩筆有效結果。惰性處理節省的是**尚未要求的計算與中間儲存**，不保證每個來源都可免費重讀。若來源是檔案、資料庫 cursor 或網路串流，還要正確關閉資源，並處理中途失敗與重試。

### Python 今日驗收

- [ ] 能說出 iterable、iterator、generator function 與 generator object 的關係。
- [ ] 執行 `next()` 範例，解釋 `yield` 前後的執行時機與耗盡行為。
- [ ] 從空白完成過濾 generator，驗證順序、空值與單次消費。
- [ ] 能說出逐筆處理的額外記憶體通常與目前狀態相關；若收集為 list，仍需 `O(輸出筆數)` 空間。

---

## Part 3｜React 回想：昨天的表單心智模型（15 分鐘）

先關閉 [第 6 週 Day 1](/docs/career-blueprint/week-06-day-01) 的表單章節，閉卷講完再核對。今天不新增 React API，重點是從昨天的實作提取可重用的資料流模型。

| 分鐘 | 任務 | 必須說出的內容 |
| ---: | --- | --- |
| 0–4 | 畫資料所有權 | controlled 的值在 state；uncontrolled 的值在 DOM |
| 4–8 | 講驗證與聚焦 | `required`／`type="email"`、提交時機、錯誤訊息與 ref 聚焦 |
| 8–12 | 講一個 trade-off | 即時連動與每次輸入 render，或提交時讀值與狀態較少 |
| 12–15 | 對照昨天並補洞 | 只補一個說不清楚的環節 |

**閉卷口述題：** 使用者輸入 `a@example.com` 再按提交。分別說明 controlled 與 uncontrolled 版「最新 email 在哪裡」、「何時驗證」、「驗證失敗如何讓焦點回到欄位」。最後選一種方式做「每字即時預覽」，說出它的便利與代價。

**單選｜哪句話正確描述這兩種輸入方式？**

- [ ] A. 使用 ref 聚焦的欄位一定是 uncontrolled。
- [ ] B. `value` 配合 `onChange` 讓 React state 持有目前值；`defaultValue` 只提供 DOM 初始值。
- [ ] C. Uncontrolled 欄位無法做 validation。

<details>
<summary>完成口述後再看答案與參考骨架</summary>

**答案：B。** Controlled 版每次輸入透過 `onChange` 更新 state，因此即時預覽直接讀同一份資料，代價是每次輸入會安排 React 更新，也要避免多份重複 state。Uncontrolled 版讓 DOM 保有目前值，提交時透過 `FormData` 或 ref 讀取；簡單提交表單較省 state，但需要每字即時連動時得另接事件與狀態。兩版都可驗證、顯示錯誤並用 ref 聚焦；ref 的存在不決定資料所有權。瀏覽器驗證只是使用體驗，若資料送到伺服器仍需後端驗證。

</details>

### React 今日驗收

- [ ] 關閉筆記完成一次不看稿的口述或錄音。
- [ ] 清楚說出目前值的 owner、驗證時機與 focus 如何觸發。
- [ ] 說出一個具體情境與 trade-off，而不是只說「controlled 比較好」。

---

## Part 4｜每日 System Design × 高併發 Combo：Producer → Broker → Consumer（20 分鐘）

沿用昨天的「訂閱成功後寄歡迎信」情境。訂閱資料與 outbox 事件在同一資料庫交易中寫入；publisher 將事件送到 broker，consumer 處理寄信。先畫清楚每一段的責任，再討論負載與故障。這裡的 broker 是保存並分派訊息的元件；它不替業務資料庫保證訂閱紀錄已成功建立。

| 分鐘 | 任務 | 產出 |
| ---: | --- | --- |
| 0–4 | 定義事件與成功承諾 | `subscription_created`、訂閱已持久化，信可稍後寄 |
| 4–9 | 畫三段資料流 | Producer、Broker、Consumer，標出 ack 與重試位置 |
| 9–14 | 加入故障與量測 | 發送失敗、積壓、重複投遞中的一種 |
| 14–18 | 主動產出四選一 | 自畫圖、自算三個數字、自寫 failure case 或口述 |
| 18–20 | 驗收與補課 | 未完成者排入週末，不延後下週主線 |

### 先認識角色：Broker、Consumer 與 ack

把事件想成一張「待辦單」：**Producer（發布者）** 把待辦單送出；**Broker（訊息中介）** 接收、保存並依設定分派待辦單；**Consumer（處理者）** 取到待辦單後執行工作。以本題為例，outbox publisher 是 producer，訊息佇列是 broker，寄歡迎信的 worker 是 consumer。Broker 負責訊息傳遞，不會替 consumer 寄信，也不知道外部寄信服務最後是否真的寄成功。

**ack 是什麼？** `ack` 是 *acknowledgement*（確認）的縮寫，可以把它當成一句「這件事我做完了」。本題的 consumer 寄信成功後，向 broker 發出 ack，broker 才知道這則訊息已處理。它不是寄信動作，也不是寄給使用者的信。Broker 回覆 producer「訊息已收到」，與 consumer 回覆 broker「工作已完成」，是兩個不同時點的確認。

| 時點 | 發生什麼事 | 誰確認誰 |
| --- | --- | --- |
| Producer 發布事件 | Broker 接受事件，producer 才能把 outbox 記成已投遞 | Broker 對 producer 確認「已接收」 |
| Consumer 取得事件 | Consumer 嘗試寄信；此時工作還不算完成 | 尚不應對 broker 確認處理完成 |
| Consumer 完成處理 | Consumer 發出 `ack`（acknowledgement，處理確認） | Consumer 對 broker 確認「這則訊息已處理」 |

**為什麼不先 ack？** 若先 ack、後寄信，consumer 在兩步之間當機，broker 可能認為工作已完成，不再重送，歡迎信就漏寄。若先寄信、後 ack，寄信成功但 ack 前當機，broker 可能重送；第二次處理就可能重複寄信。因此這類流程通常選擇「成功後 ack」，並用事件 ID 去重；若要避免外部寄信的重複副作用，還需寄信服務支援冪等鍵，或有能可靠查核寄送結果的機制。具體重送與保存保證仍取決於 broker 的設定。

### 1. 先畫最小資料流

自己畫之前，先回答：誰產生事件？broker 收到事件後負責什麼？consumer 處理成功前能否確認訊息？若 consumer 寄信成功、確認訊息前當機，重送會發生什麼？

**單選｜consumer 寄信後、ack 前當機，合理預期是什麼？**

- [ ] A. Broker 永遠知道信已送出，不會重送。
- [ ] B. 訊息可能重送，因此 consumer 或寄信流程需要冪等／去重。
- [ ] C. API 的訂閱資料必須一起回滾。

<details>
<summary>自己畫完再看參考圖與解析</summary>

**答案：B。** Broker 通常只知道訊息是否被確認，不知道外部寄信是否成功；重送與重複副作用是設計時要處理的情況。

```txt
Client → API ──同一交易──→ DB：訂閱紀錄＋outbox 事件
          │                       │
          └──訂閱成功回應←─────────┘
                                  │
                                  ▼
                Producer（outbox publisher）
                     │ publish／重試
                     ▼
                Broker（保存、排隊、分派）
                     │ deliver／可能重送
                     ▼
                Consumer（寄信 worker）──→ Email provider
                     │ 成功後 ack；用事件 ID 去重
                     └──────────────────────────→ Broker
```

Producer 要確認 broker 接受了訊息後，才可將 outbox 標成已投遞；否則要重試。Consumer 應在處理完成後 ack；若處理失敗，要限制重試次數並安排死信或人工檢查。事件 ID 可幫助去重，但若外部寄信服務沒有冪等能力，「寄出成功後、記錄成功前當機」仍可能重寄；需明確接受或補上外部冪等鍵與狀態查核。

</details>

### 2. 主動產出：至少完成一項

以下是練習要求與核對範例；看完範例不算自己的產出。

#### [ ] 一張小圖

自己畫 `Producer → Broker → Consumer`，標出：事件來源、publish 確認、consumer ack、重試箭頭與失敗落點。若沿用訂閱情境，再把 outbox 放在 producer 前面，並註明成功回應發生在資料庫交易完成後。

#### [ ] 三個數字

自己寫出帶單位的輸入速率、處理速率、尖峰秒數，再算新增積壓與清空時間。可用下列**練習假設**核對：每秒輸入 120 筆、consumer 每秒完成 80 筆、尖峰持續 300 秒，新增積壓 `(120 - 80) × 300 = 12,000 筆`。若輸入回落為 40 筆／秒、處理維持 80 筆／秒，僅清掉這段新增積壓至少還要 `12,000 ÷ (80 - 40) = 300 秒`；未計入原有積壓、失敗重試與擴容時間。數字都不是實測容量。

#### [ ] 一個 Failure Case

自行寫「觸發 → 使用者看到什麼 → 哪個指標上升 → 如何恢復 → 如何避免重複副作用」。例如 broker 暫時無法接受 publish：訂閱資料與 outbox 已提交，API 可依昨天定義回訂閱成功，但歡迎信會延遲；outbox 最舊待發事件年齡上升。恢復後重試 publish，consumer 按事件 ID 去重，驗證 outbox 年齡與待處理數下降。

#### [ ] 3 分鐘口述

```txt
0:00–0:35  說明「訂閱成功」承諾與事件來源。
0:35–1:20  指出 Producer、Broker、Consumer 各自責任與 ack。
1:20–2:20  說一種失敗、重試與重複副作用。
2:20–3:00  用三個數字解釋積壓與恢復時間。
```

### 今日 System Design 驗收

- [ ] 圖中可辨認 Producer、Broker、Consumer，以及成功回應與 ack 的位置。
- [ ] 能說出事件可能重送、consumer 為何要去重，並指出至少一個無法完全保證的外部副作用。
- [ ] 至少完成一項自己的小圖、三個數字、failure case 或 3 分鐘口述。
- [ ] 若未完成，已加入週末補課清單；下週主線照原計畫進行。

---

## 今日結束打卡與週末補課

每題依實際證據選一個狀態；讀懂參考解析不等於完成。需要補課時，請把相應任務安排到自己的週末時段並保存產出。

**今日演算法擇一完成（單選）**

- [ ] 尚未開始／未完成。
- [ ] 獨立嘗試 209 或 76，但尚未自己修正並驗證。
- [ ] 已完成 Medium 209：實測至少五組、寫 Big-O，能口述正整數前提與視窗移動規則。
- [ ] 已完成 Hard 76：實測至少七組、寫 Big-O，能口述字元需求與視窗不變量。

**Python iterator／yield（單選）**

- [ ] 尚未開始／未完成。
- [ ] 能解釋觀念，尚未獨立完成 generator 與測試。
- [ ] 已獨立完成 generator，驗證逐筆處理與耗盡行為。

**React 回想（單選）**

- [ ] 尚未開始／未完成。
- [ ] 看稿後能說明，仍需閉卷回想。
- [ ] 已閉卷說出心智模型與一個具體 trade-off。

**Queue／Event-driven Combo（單選）**

- [ ] 尚未開始／未完成，已排週末補課。
- [ ] 已理解參考圖，尚未完成自己的主動產出，已排週末補課。
- [ ] 已完成至少一項自己的產出，並核對重試與去重。

### 未完成才加入的週末補課清單

- [ ] 週六 30 分鐘：先補做 209，保留初版、跑本頁至少 5 組測資並寫 Big-O；已完成 209 而想挑戰 76，再另排時間練 76。
- [ ] 週六 20 分鐘：從空白寫 Python 過濾 generator，驗證 `next()`、耗盡與 `islice` 只取前兩筆。
- [ ] 週六 15 分鐘：不看稿重講 controlled／uncontrolled 的資料所有權、validation、focus 與一個 trade-off。
- [ ] 週日 20 分鐘：重畫 Producer → Broker → Consumer，標出 ack、重試、去重，完成至少一項主動產出。
- [ ] 全部完成，無需補課。

下一次練習前，閉卷回答：209 為什麼總和達標後仍要縮左端（若選 76，改回答字元需求滿足後為何縮左端）？同一個 generator 為何不能直接重用？`value` 與 `defaultValue` 誰持有目前值？consumer 在寄信後、ack 前當機會有什麼後果？
