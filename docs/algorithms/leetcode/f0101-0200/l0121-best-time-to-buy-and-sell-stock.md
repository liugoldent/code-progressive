---
title: "[0121] Best Time to Buy and Sell Stock"
sidebar_label: "[0121] Best Time to Buy and Sell Stock"
description: "LeetCode 121 Best Time to Buy and Sell Stock 三階段筆記：獨立讀題、推導解法、TypeScript 與 Python 實作測試，以及工程應用與取捨。"
tags:
  - LeetCode
  - Easy
  - TypeScript
  - Python
  - Array
  - Interview
keywords: ["0121", "Best Time to Buy and Sell Stock", "TypeScript", "Python", "面試練習"]
---

# [0121] Best Time to Buy and Sell Stock

> 題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)<br />
> 官方題目：[LeetCode 121. Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/)<br />
> 今日完整日課：[第 5 週 Day 1：LeetCode、React 與 System Design](/docs/career-blueprint/week-05-day-01)<br />
> 整理日期：2026-09-08；預習日曆安排：2026-10-05。實際作答日期與完成狀態請自行填寫。

## Stage A｜解題前：先獨立完成（0–30 分鐘）

這一段先讀懂買賣的先後順序、手算測資，再寫自己的版本。遇到卡點才展開提示；Stage B 包含解法。

### 1. 題目基本資料

| 項目 | 內容 |
| --- | --- |
| 題號 | 0121 |
| 題名 | Best Time to Buy and Sell Stock |
| 難度 | Easy |
| 題目大類 | Array |
| 官方題目 | [LeetCode：Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) |
| 練習日期 | ＿＿＿＿（日曆安排不代表已完成） |
| 建議限時 | Stage A 30 分鐘、Stage B 30 分鐘；工程延伸另讀 |

### 2. 白話題意

你會拿到一個依日期排列的價格陣列。最多選一天買入，並在之後某一天賣出，找出這一筆交易能得到的最大收益。買入日必須早於賣出日；如果怎麼選都賺不到錢，就回傳 `0`。

### 3. Input / Output 契約

TypeScript：

```ts
function maxProfit(prices: number[]): number;
```

Python：

```python
def max_profit(prices: list[int]) -> int: ...
```

| 項目 | 契約 |
| --- | --- |
| `prices[i]` | 第 `i` 天的價格，位置順序就是日期順序 |
| 回傳值 | 最多一筆交易的最大非負收益，不是買賣日期 |
| 買賣順序 | 必須先買後賣，不能同一天或倒過來 |
| 沒有正收益 | 回傳 `0`，可以不交易 |
| 是否修改輸入 | 本文實作不修改 `prices` |

### 4. 官方範例拆解

#### 範例一

```text
輸入：prices = [7, 1, 5, 3, 6, 4]
輸出：5
```

第 2 天價格是 `1`，第 5 天價格是 `6`；先買後賣可得 `6 - 1 = 5`。不能用第 1 天的 `7` 當賣價，再回頭以 `1` 買入。

#### 範例二

```text
輸入：prices = [7, 6, 4, 3, 1]
輸出：0
```

價格一路下跌，任選較早一天買、較晚一天賣都沒有正收益，因此選擇不交易，回傳 `0`。

### 5. 限制條件

- `1 <= prices.length <= 10^5`
- `0 <= prices[i] <= 10^4`

先估算：如果每一天都與其他日期比較，最大輸入規模下會有多少次比較？這裡先記條件，解法方向留到 Stage B。

### 6. 客觀關鍵字與線索

這些只是題目提供的客觀訊號，還不是解法：

- 「先買後賣」
- 「最多一筆交易」
- 「最大收益」
- 「無利可圖回傳 `0`」
- 輸入按照日期順序排列

### 7. 面試確認問題

| 可以確認的問題 | 本題答案 |
| --- | --- |
| 可以買賣多次嗎？ | 不可以，最多一筆交易 |
| 可以先賣再買嗎？ | 不可以 |
| 沒有獲利時回傳什麼？ | `0` |
| 要回傳日期嗎？ | 不用，只回傳最大收益 |
| 有手續費、持有成本或滑價嗎？ | 題目沒有納入；真實產品要另訂契約 |

### 8. 自訂測資

先手算下表，不要直接執行程式確認答案。前兩組是官方範例，其餘是本筆記的自訂測資。

| 類別／目的 | `prices` | 預期 |
| --- | --- | --- |
| 官方 1 | `[7, 1, 5, 3, 6, 4]` | `5` |
| 官方 2 | `[7, 6, 4, 3, 1]` | `0` |
| 自訂：單日 | `[5]` | `0` |
| 自訂：遞增 | `[1, 2, 3]` | `2` |
| 自訂：相同 | `[2, 2, 2]` | `0` |
| 自訂：值域邊界 | `[0, 10000]` | `10000` |
| 自訂：較低價出現在較高價後 | `[3, 8, 1, 2]` | `5` |

### 9. 第一個直覺

先回答，不必追求最佳解：

1. 最直接、一定正確的做法，是怎麼列出所有合法的買賣日期？
2. 如何保證買入日早於賣出日？
3. 如果某段價格下跌，答案應該怎麼處理？
4. 你的方法會不會反覆檢查同一段歷史？

> 我的第一個想法：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿

### 10. 複雜度預估

先填 `n` 的意思、每輪工作量、最多幾輪，以及另建了哪些資料。把 `n = 10^5` 代入你的做法，估算最差工作量。

> 我的預估：時間 `O(____)`，空間 `O(____)`。

### 11. 解題計畫

```txt
1. 我要按照什麼順序處理輸入：
2. 每一步如何判定／產生答案：
3. 何時停止，如何確認沒有漏解：
我認為最容易錯的測資與理由：
```

### 12. 第一次閉卷實作

沒有提供這次的作答，因此這裡不代填成功紀錄。先保留你真正寫出的第一版，再記錄結果。

#### TypeScript

```ts
function maxProfit(prices: number[]): number {
  throw new Error("先完成自己的版本");
}
```

#### Python

```python
def max_profit(prices: list[int]) -> int:
    raise NotImplementedError("先完成自己的版本")
```

```txt
實際耗時：
結果／失敗測資：
錯誤類型（契約／推導／邊界／語法／複雜度）：
卡點：
看到第幾層提示：
```

<details>
<summary>提示一：從需求再想一步</summary>

固定今天賣出，最好的買入價應在哪段資料中找？

</details>

<details>
<summary>提示二：解法方向</summary>

逐日保留過去最低價格，不用每次重掃前綴。

</details>

<details>
<summary>提示三：接近解法</summary>

先用今天價格減先前最低更新答案，再更新最低價；O(n) 時間、O(1) 空間。

</details>

---

## Stage B｜解題分析：完成閉卷後再看（30–60 分鐘）

:::warning 先完成第一次作答

以下開始包含解法。若還沒自己嘗試，先停在 A 區。

:::

### 1. 看到這題，怎麼想到要用前綴最小值？

**先抓住這個想法：** 不想每一天賣出時，都把之前所有買入日重新找一遍。若只問「今天賣出最多能賺多少」，過去最低的買入價就夠了。

可以照這個順序想：

1. **題目要我回答什麼？** 找一個較早的買入日與較晚的賣出日，讓價差最大。
2. **最直接怎麼做？** 每選一個賣出日，就把它與之前每個買入日配對。
3. **哪件事一直重複？** 每到新的一天，又重新找一遍較早日期中最低的價格。
4. **過去究竟要留下什麼？** 固定今天的賣價後，較高的歷史買價不會比最低買價更好，所以只需保留「今天之前最低價」。
5. **怎麼維持答案？** 用今天價格減先前最低價，和已找到的最大收益比較；再把今天價格納入之後日期可選的最低價。

例如先前價格是 `[7, 1, 5, 3]`，今天價格是 `6`。先前最低價 `1` 使今天候選收益為 `6 - 1 = 5`；其餘三個較高的買價不可能讓今天的收益更大。這個「到目前為止的最低價」稱為**前綴最小值**。

不需要用 Map 保存每一天的價格與位置，因為本題只回傳收益，沒有要回傳買入日期。也不能直接算全域最大值減全域最小值：在 `[3, 8, 1, 2]` 中，`8` 出現在 `1` 之前，不能先賣後買。

**下次可以怎麼想：** 若固定現在的決策後，過去只需要一個最值，就邊走邊保留該摘要，別重掃完整歷史。

### 2. 暴力解

最直接的正確做法，是列舉買入位置 `i` 與賣出位置 `j`，要求 `i < j`，記錄最大非負價差。

#### TypeScript

```ts
function maxProfitBrute(prices: number[]): number {
  let best = 0;
  for (let buy = 0; buy < prices.length; buy += 1) {
    for (let sell = buy + 1; sell < prices.length; sell += 1) {
      best = Math.max(best, prices[sell] - prices[buy]);
    }
  }
  return best;
}
```

#### Python

```python
def max_profit_brute(prices: list[int]) -> int:
    best = 0
    for buy in range(len(prices)):
        for sell in range(buy + 1, len(prices)):
            best = max(best, prices[sell] - prices[buy])
    return best
```

賣出位置從 `buy + 1` 開始，所以不會在同一天買賣，也不會倒過來交易。`best` 從 `0` 開始，表示可以選擇不交易。

### 3. 暴力解的瓶頸

雙層迴圈最多比較 `n × (n - 1) / 2` 組。當 `n = 100,000`，最差是 `4,999,950,000` 組，對這個輸入規模太多。

重複的工作是：每換一個賣出日，又查一次之前哪些日子可買。對固定賣價來說，較高的買價不會比最低買價更好，所以不必保留所有較早價位供重查。

### 4. 從瓶頸推導資料結構／演算法

把「重新掃描全部較早價格」改成「讀取一個先前最低價」。從第二天開始，先前最低價初始化為第一天；每輪先評估今天賣出的收益，再把今天價格納入未來可用的最低價。

### 5. 為什麼是前綴最小值，而不是保存全部價格

| 每輪需要的操作 | 保存方式 | 成本 |
| --- | --- | ---: |
| 取得今天之前的最低買價 | `minBefore` 一個變數 | `O(1)` |
| 更新到目前為止的最大收益 | `best` 一個變數 | `O(1)` |

價格陣列本來就按日期排列；`minBefore` 只存較早日期的最低價格，不需要額外記錄每一天，也不需要 Map 查找。這是單次掃描的前綴摘要；雖課表分類在 Sliding Window，本題沒有過期的左邊界，不需硬套收縮視窗的迴圈。

### 6. 最佳解法步驟

1. 設 `minBefore = prices[0]`、`best = 0`。
2. 從索引 `1` 開始，用當天價格減 `minBefore`，更新 `best`。
3. 再用當天價格更新 `minBefore`，供後面的日期使用。
4. 掃完後回傳 `best`。

先算今天候選收益，再更新最低價，讓「今天買」不會混進「今天賣」的候選。

### 7. 核心不變量：每輪都要保持什麼

處理第 `i` 天之前，每輪都要保持：

> `minBefore` 是第 `0` 到 `i - 1` 天的最低價；`best` 是賣出日在第 `i` 天之前的最佳非負收益。

先用 `minBefore` 計算今天賣出的候選收益，才把今天價格納入最低價，買日因此嚴格早於賣日。更新 `best` 後，不變量也會延伸到下一輪。

### 8. 手動演算

以 `prices = [7, 1, 5, 3, 6, 4]` 為例。第 0 天只用來初始化 `minBefore = 7`、`best = 0`；表格從第 1 天開始。

| 日期 index | 今天價 | 今天之前的最低價 | 今天候選收益 | 更新後 `best` | 更新後最低價 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 7 | -6 | 0 | 1 |
| 2 | 5 | 1 | 4 | 4 | 1 |
| 3 | 3 | 1 | 2 | 4 | 1 |
| 4 | 6 | 1 | 5 | 5 | 1 |
| 5 | 4 | 1 | 3 | 5 | 1 |

負的候選收益不會把 `best` 降到 `0` 以下。掃完後最大收益是 `5`。

### 9. 完整實作

以下函式可直接拿來做本機練習。提交 LeetCode 時，依編輯器模板保留要求的函式名稱；Python 可放進 `class Solution` 並加上 `self`，其餘演算法相同。

#### TypeScript

```ts
function maxProfit(prices: number[]): number {
  let minBefore = prices[0];
  let best = 0;

  for (let i = 1; i < prices.length; i += 1) {
    best = Math.max(best, prices[i] - minBefore);
    minBefore = Math.min(minBefore, prices[i]);
  }

  return best;
}
```

#### Python

```python
def max_profit(prices: list[int]) -> int:
    min_before = prices[0]
    best = 0

    for i in range(1, len(prices)):
        best = max(best, prices[i] - min_before)
        min_before = min(min_before, prices[i])

    return best
```

兩版都直接從第二天開始，因為第一天之前沒有合法買入日。官方保證至少有一天，因此可安全使用 `prices[0]`。

### 10. 複雜度分析

- 最佳化解時間 `O(n)`：從第二天到最後一天各處理一次，每輪只有減法、比較與更新。
- 最佳化解額外空間 `O(1)`：只保留 `minBefore` 和 `best`，不計入輸入陣列。
- 暴力解時間 `O(n²)`、額外空間 `O(1)`：枚舉所有合法買賣日期組合。

Python 若寫 `prices[1:]` 會額外複製 `O(n)` 資料；本頁以索引遍歷避免這個隱藏成本。

### 11. Edge cases 與常見錯誤

#### 直接算全域最大值減最小值

`[3, 8, 1, 2]` 的全域最大 `8` 早於全域最小 `1`，不能用 `8 - 1 = 7` 當收益。合法最大收益是先以 `3` 買、再以 `8` 賣，得到 `5`。

#### 把每段上升都加總

`[1, 5, 3, 6]` 若把兩段上升都加起來會得到 `7`，那代表買賣兩次。本題最多一筆交易，答案是 `6 - 1 = 5`。

#### 沒有獲利時回傳負數

`[7, 6, 4, 3, 1]` 的候選收益都非正，但可以不交易，所以 `best` 從 `0` 開始，最後回傳 `0`。

#### 更新最低價後忘記歷史最佳答案

`[3, 8, 1, 2]` 後面雖出現更低的 `1`，先前以 `3` 買、`8` 賣的收益 `5` 仍然有效。`minBefore` 與 `best` 要分別保存。

#### 只剩一天

`[5]` 沒有更晚的賣出日；迴圈不執行，回傳 `0`。

### 12. 為什麼不用其他方法

| 方法 | 時間／額外空間 | 本題取捨 |
| --- | --- | --- |
| 雙層迴圈枚舉日期 | `O(n²)`／`O(1)` | 容易驗證正確性，但最大輸入規模下比較過多 |
| 全域最大值減最小值 | `O(n)`／`O(1)` | 忽略先買後賣，可能算出不合法收益 |
| 兩個索引追蹤買賣日 | `O(n)`／`O(1)` | 若還要回傳日期值得使用；只需收益時保存最低價較直接 |
| 前綴最小值 | `O(n)`／`O(1)` | 每輪只需先前最低價與歷史最佳收益 |

若改成多次交易、有冷卻期或持倉限制，就需要新的狀態與決策規則，不能直接重用這個單筆交易公式。

### 13. 測試

把本頁 Stage B 的暴力解、完整實作及下列同語言測試依序放進 `solution.ts`／`solution.py`；不要混入 Stage A 的空白模板。TypeScript 使用已有的 `tsx` 執行器執行 `tsx solution.ts`，或先用 TypeScript 編譯器以 ES2020 編譯再執行；Python 使用 `python3 solution.py`。

測試同時驗證暴力解與最佳化解、兩組官方範例、五組自訂邊界，以及輸入不被修改。答案是單一數值，可以直接比對，不需要正規化輸出。

#### TypeScript

```ts
const cases: { args: [number[]]; expected: number }[] = [
  { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
  { args: [[7, 6, 4, 3, 1]], expected: 0 },
  { args: [[5]], expected: 0 },
  { args: [[1, 2, 3]], expected: 2 },
  { args: [[2, 2, 2]], expected: 0 },
  { args: [[0, 10000]], expected: 10000 },
  { args: [[3, 8, 1, 2]], expected: 5 },
];

for (const solve of [maxProfitBrute, maxProfit]) {
  for (const { args, expected } of cases) {
    const before = JSON.stringify(args);
    const actual = solve(...args);

    if (actual !== expected) {
      throw new Error(JSON.stringify({ args, expected, actual }));
    }
    if (JSON.stringify(args) !== before) {
      throw new Error("輸入被修改");
    }
  }
}
console.log(`121: both implementations passed ${cases.length} cases`);
```

#### Python

```python
import copy

cases = [
    {"args": [[7, 1, 5, 3, 6, 4]], "expected": 5},
    {"args": [[7, 6, 4, 3, 1]], "expected": 0},
    {"args": [[5]], "expected": 0},
    {"args": [[1, 2, 3]], "expected": 2},
    {"args": [[2, 2, 2]], "expected": 0},
    {"args": [[0, 10000]], "expected": 10000},
    {"args": [[3, 8, 1, 2]], "expected": 5},
]

for solve in (max_profit_brute, max_profit):
    for case in cases:
        args = copy.deepcopy(case["args"])
        before = copy.deepcopy(args)
        actual = solve(*args)
        assert actual == case["expected"], (args, actual, case["expected"])
        assert args == before, "輸入被修改"

print("121: both implementations passed", len(cases), "cases")
```

面試口述模板：

> 暴力解會列舉所有先買後賣的日期，最差 `O(n²)`。固定今天賣出後，只需要知道之前的最低買價，所以掃描時保留 `minBefore`，並持續更新歷史最佳收益 `best`。每輪先算收益、再更新最低價，保證買入日較早。整體時間 `O(n)`、額外空間 `O(1)`。

---

## Stage C｜解題後：遷移到 Production

### 1. 【這個資料結構／演算法是為了解決什麼問題？】

**回答：** 它解決「每來一筆新資料，就把之前所有資料重新找一遍最低點」的重複工作。

例如依時間到來的指標值是 `[3, 8, 1, 2]`。原本每個新值都要掃描之前的值，才能知道從較早低點到現在最多上升多少；改成邊走邊記之前最低值，就能立即計算今天的候選上升幅度。最後答案是 `8 - 3 = 5`，後面雖有更低的 `1`，也不能抹掉已經發生的上升。

一個變數保存先前最低值，演算法則決定「先比較今天、再更新最低值」的順序。它把整批資料的計算從 `O(n²)` 降到 `O(n)`，額外只需 `O(1)` 空間；代價是這個摘要只適合時間順序固定、舊資料不會從計算範圍移除的情況。

### 2. 【現實工作中哪裡會遇到？可以用這個題型去改善什麼？】

#### 情境 A：監控報表找歷史最大上升幅度

- **原本麻煩在哪？** 報表每選一個較晚時間點，就重掃所有較早的延遲或資源使用量樣本，找當時之前的最低值。
- **怎麼套用本題？** 「股價」換成「監控樣本值」，「先買後賣的價差」換成「較晚值減較早低點」。保留先前最低值與目前最大上升幅度即可。
- **做到哪裡就不夠？** 這只描述歷史變化，不是異常預測。若樣本亂序、更正舊資料，或只看最近五分鐘，必須另外處理排序、重算或過期值。

#### 情境 B：產品報表找某指標從低點到後續高點的最大成長

- **原本麻煩在哪？** 每次生成報表都把先前每個日值與較晚日值兩兩比較，資料長期累積後成本變高。
- **怎麼套用本題？** 每天的指標值對應一個 `prices[i]`，後一天減先前最低日值對應一筆合法交易的收益；單次走訪即可得到整段期間最大上升量。
- **做到哪裡就不夠？** 如果報表需要百分比成長、交易日期、缺漏資料處理或多個分群，就要重新定義輸出與狀態；不能只把本題函式換個名稱。

下面展開情境 A，示範在程式邊界驗證時間順序與樣本值。

### 工程情境：監控報表的最大向上變化

假設報表一次拿到一組依時間排序的單一指標快照，例如每分鐘的延遲值。函式輸出「較晚樣本比某個較早樣本最多高多少」，少於兩點時回傳 `0`。此處假設樣本值是範圍內的整數，時間戳嚴格遞增；這是工程案例自行訂的契約，不是 LeetCode 題面的限制。

### 常見直覺寫法

先完整檢查輸入，再用雙層迴圈列舉所有「較早點 → 較晚點」。這個版本容易和需求對照，資料少時也可以接受。

```ts
type Sample = { at: number; value: number };
function validateSamples(samples: readonly Sample[]): void {
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    if (!Number.isSafeInteger(s.at) || !Number.isInteger(s.value) || Math.abs(s.value) > 1e9
      || (i > 0 && samples[i - 1].at >= s.at)) throw new Error('invalid chronological samples');
  }
}
function largestRiseBefore(samples: readonly Sample[]): number {
  validateSamples(samples);
  let best = 0;
  for (let earlier = 0; earlier < samples.length; earlier += 1) {
    for (let later = earlier + 1; later < samples.length; later += 1) {
      best = Math.max(best, samples[later].value - samples[earlier].value);
    }
  }
  return best;
}
```

`validateSamples` 先確認樣本值與時間順序；計算函式不會修改輸入。`later` 從 `earlier + 1` 開始，因此候選上升一定從較早時間走向較晚時間。

### 潛在問題與觸發門檻

- 一次只有幾十個點，雙層迴圈可能已足夠；是否值得改，應看報表產生頻率與實測耗時。
- 一次有 `100,000` 個點，最多要比較 `4,999,950,000` 組。線性掃描只需處理約十萬個點。
- 以上是比較次數估算，不是執行時間實測。先確認實際資料量與延遲需求，再決定優化優先度。

### 套用本題技巧

把「買入最低價」換成「先前最低指標值」，把「賣出價」換成「今天的指標值」。每輪先用今天值減較早最低值更新答案，再把今天值加入未來可用的最低值。不能改成全域最大值減全域最小值，因為那可能把較晚低點和較早高點倒過來配。

### Production 風格優化

工程例子以 TypeScript 展示資料契約；演算法本身的雙語版本與測試見 Stage B。

```ts
function largestRise(samples: readonly Sample[]): number {
  validateSamples(samples);
  if (samples.length < 2) return 0;
  let minimum = samples[0].value;
  let best = 0;

  for (let i = 1; i < samples.length; i += 1) {
    best = Math.max(best, samples[i].value - minimum);
    minimum = Math.min(minimum, samples[i].value);
  }

  return best;
}
```

`samples` 是輸入資料，不在函式內修改；`minimum` 只保存較早樣本的最低值，`best` 保存整段已找到的最大上升量。驗證仍在計算前執行，不能為了效能省略資料契約。

### 優化前後

| 面向 | 雙層掃描 | 前綴最小值 |
| --- | --- | --- |
| 計算時間 | 最差 `O(n²)` | `O(n)` |
| 輸入驗證 | `O(n)` | `O(n)` |
| 額外空間 | `O(1)` | `O(1)` |
| 先後順序 | `earlier < later` | `minimum` 只來自先前樣本 |
| 是否修改輸入 | 否 | 否 |

新版不生成樣本值副本，直接讀取 `readonly` 紀錄。兩版的結果應一致；複雜度改善不代表每種資料量都能測到明顯延遲差。

### 使用界線與代價

- 整段歷史、舊資料不過期時，一個最低值就夠；若只看最近五分鐘，最低值過期後要移除，需要能維護窗口最小值的結構。
- 輸入亂序或更正過去樣本時，先重新整理順序或重算；單一摘要不能自行修復過去的狀態。
- 若產品要百分比成長，遇到先前最低值為 `0` 時必須另外定義行為，不能直接套用差值公式。
- 少量且低頻的資料，保留易讀的雙層迴圈也合理；是否改寫由資料規模與量測決定。

### Code Review 說法

> 目前每個較晚樣本都會與先前樣本重新配對；如果報表可能到十萬個點，最差會比較近五十億組。這裡只需保留較早的最低值，就能單次掃描完成，並維持原本的時間順序與輸入驗證。若之後改成最近五分鐘窗口，還需要另外處理最低值過期。

### 變形題

1. 回傳達成最大價差的兩天，同值時如何選？
2. 要最大下降幅度，應保存過去什麼摘要？
3. 只允许持有最多 k 天，為何單一全歷史最小值不夠？

### 一分鐘複習卡

| 問題 | 回想要點 |
| --- | --- |
| 怎麼想到前綴最小值？ | 固定今天賣出，只需知道今天之前最低的買價；邊走邊記，不必重掃。 |
| 最直接的解法與瓶頸 | 列舉先買後賣，O(n²)。 |
| 最佳化方法 | 前綴最小值 |
| 每輪都要保持什麼（invariant） | minBefore 只含今天之前；best 保留歷史最好。 |
| 時間／空間 | O(n) 時間，O(1) 空間。 |
| 常見錯誤 | 全域 max−min；變成多筆交易。 |
| 工作用途與限制 | 歷史指標最大上升；過期窗口需新結構。 |

完成後回填：實際練習日期＿＿；TypeScript／Python 測試＿＿；能否閉卷解釋＿＿；下次要重寫的部分＿＿。

---

## 相關連結

- [第 5 週 Day 1：LeetCode、React 與 System Design](/docs/career-blueprint/week-05-day-01)
- [回到一個月預習索引](/docs/career-blueprint/leetcode-month-01)
