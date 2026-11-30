---
title: "[0209] Minimum Size Subarray Sum"
sidebar_label: "[0209] Minimum Size Subarray Sum"
description: "LeetCode 0209 三階段刷題筆記：獨立讀題、推導滑動視窗，並遷移到連續時間區間分析。"
tags: [LeetCode, Medium, Array, Interview]
keywords: ["0209", "Minimum Size Subarray Sum", "LeetCode", "TypeScript", "Python", "陣列題", "面試刷題"]
---

# [0209] Minimum Size Subarray Sum

> 官方題目：[LeetCode 209. Minimum Size Subarray Sum](https://leetcode.com/problems/minimum-size-subarray-sum/description/)；今日完整日課：[第 6 週 Day 2：可變長度視窗](/docs/career-blueprint/week-06-day-02)

## Stage A｜解題前：先獨立完成（0–30 分鐘）

先讀契約與測資，自己寫第一版。下方提示與 Stage B 會揭露解法，請在獨立嘗試後再展開。

### 1. 題目基本資料

| 項目 | 內容 |
| --- | --- |
| 題號 | 0209 |
| 題名 | Minimum Size Subarray Sum |
| 難度 | Medium |
| 題目大類 | Array |
| 官方題目 | [LeetCode：Minimum Size Subarray Sum](https://leetcode.com/problems/minimum-size-subarray-sum/description/) |
| 本次整理日期 | 2026-10-14 |
| 建議限時 | 獨立嘗試 30 分鐘，修正、測試與口述 30 分鐘 |

### 2. 白話題意

你會拿到一個正整數陣列 `nums` 和正整數 `target`。要從陣列中挑出 **連在一起的一段**，讓這段數字相加至少達到 `target`，並回傳符合條件的 **最短長度**。沒有任何一段達標時回傳 `0`。

### 3. Input / Output 契約

```ts
function minSubArrayLen(target: number, nums: number[]): number;
```

Python：

```python
def min_sub_array_len(target: int, nums: list[int]) -> int:
    ...
```

| 項目 | 契約 |
| --- | --- |
| `target` | 正整數，要求的最低總和 |
| `nums` | 至少有一個元素，且每個元素都是正整數 |
| 回傳值 | 達標連續片段的最短長度；無解回傳 `0` |
| 「至少」 | 總和等於 `target` 也算達標 |
| 是否回傳片段本身 | 否，只回傳長度 |
| 是否修改輸入 | 本文實作不修改 `nums` |

### 4. 官方範例拆解

```text
target = 7, nums = [2, 3, 1, 2, 4, 3] → 2
```

最後兩個數字 `[4, 3]` 的總和是 7、長度是 2；任何單一數字都不到 7。

```text
target = 4, nums = [1, 4, 4] → 1
```

其中任一個 `4` 就達標，長度不可能比 1 更短。

```text
target = 11, nums = [1, 1, 1, 1, 1, 1, 1, 1] → 0
```

全部相加只有 8，因此不存在達標片段。

### 5. 限制條件

- `1 <= target <= 10^9`
- `1 <= nums.length <= 10^5`
- `1 <= nums[i] <= 10^4`
- 官方追問：寫出 `O(n)` 解法後，能否再寫出 `O(n log n)` 解法？

先估算：如果對每個起點都重新檢查後面的片段，`10^5` 個元素的最差成本會有多大？正整數這個條件會讓「加一個數字」與「拿掉一個數字」產生什麼方向性的變化？

### 6. 客觀關鍵字與線索

以下是題目直接給的訊號，先記下，不急著套演算法名稱：

- 「連續」的一段，不是任意挑選元素。
- 總和「大於或等於」目標。
- 回傳「最短長度」，不是最大總和。
- 全部元素都是正整數。
- 無解時有明確回傳值 `0`。

### 7. 面試確認問題

| 可以確認的問題 | 本題答案 |
| --- | --- |
| 片段可以不連續嗎？ | 不行 |
| 總和剛好等於目標算嗎？ | 算 |
| 可以沒有答案嗎？ | 可以，回傳 `0` |
| 陣列會有 `0` 或負數嗎？ | 官方限制不會 |
| 多組同樣短的答案怎麼辦？ | 只回傳長度，不需指定哪一組 |
| 要修改原陣列嗎？ | 不需要 |

### 8. 自訂測資

先手算預期，再跑程式：

| `target` | `nums` | 預期 | 為何要測 |
| ---: | --- | ---: | --- |
| `5` | `[5]` | `1` | 最短輸入，等於目標 |
| `6` | `[1, 2, 3]` | `3` | 只有整段達標 |
| `8` | `[2, 2, 2, 2, 2]` | `4` | 多組同長答案 |
| `100` | `[1, 2, 3]` | `0` | 無解 |
| `6` | `[2, 3, 1, 2]` | `3` | 重複數值、左端要正確移動 |
| `7` | `[1, 1, 1, 7]` | `1` | 答案出現在尾端 |

空陣列、`0` 與負數不在官方輸入範圍；若工程程式要支援它們，需另外定義契約。

### 9. 第一個直覺

1. 最直接、一定正確的做法是什麼？
2. 如果從每個起點都往右加，哪些總和被重算了？
3. 看到一段已經達標，還能往哪個方向嘗試縮短？
4. 若目前還未達標，哪個方向有機會讓總和變大？

> 我的第一個想法：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿

### 10. 複雜度預估

對每個起點重新累加後方數字，最多要加多少次？如果每一段又從頭 `reduce()` 求和，成本會如何改變？

> 我的預估：時間 `O(____)`，額外空間 `O(____)`；主要重複工作是＿＿＿＿。

### 11. 解題計畫

在寫 code 前，用三到五句話或偽碼記下：

```text
1. 目前要記住哪些資訊：
2. 什麼時候得到一段有效答案：
3. 有效後如何嘗試更短：
4. 無解時如何回傳：
```

### 12. 第一次閉卷實作

以下是留給自己填寫的空殼，不代表已完成：

```ts
function minSubArrayLenFirstAttempt(target: number, nums: number[]): number {
  throw new Error("先完成自己的版本");
}
```

Python：

```python
def min_sub_array_len_first_attempt(target: int, nums: list[int]) -> int:
    raise NotImplementedError("先完成自己的版本")
```

| 紀錄 | 內容 |
| --- | --- |
| 花費時間 | ＿＿＿＿ |
| 是否一次通過 | ＿＿＿＿ |
| 錯誤類型 | ＿＿＿＿ |
| 卡住的位置 | ＿＿＿＿ |

#### 分級提示

<details>
<summary>提示一：先問自己何時可以丟掉工作</summary>

固定一段的右端後，如果它已達標，保留更長的同右端片段，對「最短長度」有幫助嗎？

</details>

<details>
<summary>提示二：只維護會變動的資訊</summary>

相鄰片段大部分元素相同。可否只記目前片段的總和，加入右端或移走左端時只更新一個數字？

</details>

<details>
<summary>提示三：接近解法</summary>

讓右端逐步前進；總和達標時，先記錄長度，再反覆移動左端。因為全是正整數，移走左端後總和只會下降。

</details>

---

## Stage B｜解題分析：完成閉卷後再看（30–50 分鐘）

:::warning 先完成第一次作答

以下開始包含解法。若還沒自己嘗試，先停在 Stage A。

:::

### 1. 看到這題，怎麼想到要用滑動視窗？

**先抓住這個想法：** 我們要找一段連續數字，並且不想每換一個起點，就把後面的數字重新加一次。記住目前這一段的左右邊界與總和，就能在邊界移動時只加或減一個數字。

可以照這個順序想：

1. **題目要我回答什麼？** 找到總和至少達標的最短連續片段長度。
2. **最直接怎麼做？** 從每個起點往右累加，遇到達標就比較長度。
3. **哪件事一直重複？** 起點往右換一格時，許多數字已經在上一段算過，卻又重新相加。
4. **需要記住什麼？** 目前片段的 `left`、`right` 與總和 `sum`。這就是一個會移動的視窗；不需要保存每一段的完整副本。
5. **何時能安全移動邊界？** 陣列全為正數：加入右端使總和變大，移走左端使總和變小。未達標就往右找；已達標就嘗試向左縮短。

例如 `[2, 3, 1, 2]`、`target = 6`：前四個數字總和為 8，可以先記長度 4，再移走左端的 2，得到 `[3, 1, 2]`、總和 6、長度 3；再移走 3 就不達標，應停止縮小。

排序後找大數雖然看似容易，但排序會破壞「原本連續」的要求，不能替代目前片段的邊界與總和。

**下次可以怎麼想：** 若題目要找連續片段，片段狀態可在邊界移動時便宜更新，而且條件會隨移動呈單一方向變化，就試著保存目前片段，而不是重算所有片段。若有負數，先重新檢查方向性，不能照搬這個方法。

### 2. 暴力解

固定每個起點，往右逐個加入數字；第一次達標後就可停下，因為同一起點再往右只會更長。這是正確但最差仍為平方時間的解法。

```ts
function minSubArrayLenBruteForce(target: number, nums: number[]): number {
  let best = Infinity;

  for (let start = 0; start < nums.length; start += 1) {
    let sum = 0;
    for (let end = start; end < nums.length; end += 1) {
      sum += nums[end];
      if (sum >= target) {
        best = Math.min(best, end - start + 1);
        break;
      }
    }
  }

  return best === Infinity ? 0 : best;
}
```

Python：

```python
def min_sub_array_len_brute_force(target: int, nums: list[int]) -> int:
    best = float("inf")

    for start in range(len(nums)):
        total = 0
        for end in range(start, len(nums)):
            total += nums[end]
            if total >= target:
                best = min(best, end - start + 1)
                break

    return 0 if best == float("inf") else int(best)
```

### 3. 暴力解的瓶頸

若 `target` 大於所有元素的總和，第一個起點讀 `n` 個元素，第二個讀 `n-1` 個，依此類推：

```text
n + (n - 1) + ... + 1 = n × (n + 1) / 2
```

`n = 100,000` 時約為 50 億次加法。即使內層使用累加而非每次 `reduce()`，仍會重複掃描相同元素。如果每個候選片段都重新求和，成本還可能更高。

### 4. 從瓶頸推導滑動視窗

要避免重複求和，保留目前片段的 `sum`：

```text
右端新進來一個數字 → sum 加上它
左端移走一個數字   → sum 減去它
```

當 `sum` 尚未達標，右端向前才可能提高總和；當 `sum` 已達標，先記錄答案，再移動左端，尋找更短的達標片段。兩個邊界都只往右走，無需為下一個起點從頭掃描。

### 5. 為什麼是兩個邊界＋一個總和？

| 需要的操作 | 保存的資訊 | 每次成本 |
| --- | --- | ---: |
| 得知目前長度 | `left`、`right` | `O(1)` |
| 得知目前總和 | `sum` | `O(1)` 讀取 |
| 加入右端 | `sum += nums[right]` | `O(1)` |
| 移走左端 | `sum -= nums[left]` | `O(1)` |

只記總和卻不記邊界，無法知道要移走哪個數字；保存每個片段的陣列副本又會增加複製成本。這題只求最短長度，保存最佳長度就夠了。

### 6. 最佳解法步驟

1. 令 `left = 0`、`sum = 0`、`best = Infinity`。
2. `right` 從左到右走，每次把 `nums[right]` 加入 `sum`。
3. 只要 `sum >= target`，先以 `right - left + 1` 更新 `best`。
4. 從 `sum` 減去 `nums[left]`，再把 `left` 右移，嘗試更短片段。
5. 掃描結束，若 `best` 沒更新就回傳 `0`，否則回傳 `best`。

### 7. 核心不變量

在每次檢查 `sum >= target` 時，`sum` 正好等於閉區間 `nums[left..right]` 的總和。當它達標，**先記錄目前長度，再縮左端**；不能先刪掉元素才記錄。

每輪右端處理完並完成左縮後，目前片段若仍存在，其總和會低於 `target`。因為所有元素為正數，下一輪向右加入新元素才有機會再次達標。

### 8. 手動演算

以 `target = 7`、`nums = [2, 3, 1, 2, 4, 3]` 為例：

| 動作 | 目前片段 | 總和 | 最短長度 |
| --- | --- | ---: | ---: |
| 右端走到 index 3 | `[2, 3, 1, 2]` | 8 | 4 |
| 移走左端 `2` | `[3, 1, 2]` | 6 | 4 |
| 加入 `4` | `[3, 1, 2, 4]` | 10 | 4 |
| 記錄後移走 `3` | `[1, 2, 4]` | 7 | 4 |
| 記錄後移走 `1` | `[2, 4]` | 6 | 3 |
| 加入 `3` | `[2, 4, 3]` | 9 | 3 |
| 記錄後移走 `2` | `[4, 3]` | 7 | 3 |
| 記錄後移走 `4` | `[3]` | 3 | 2 |

表中的「最短長度」是每次檢查後的已知最佳值；最後找到 `[4, 3]`，回傳 `2`。

### 9. 完整實作

#### TypeScript

```ts
function minSubArrayLen(target: number, nums: number[]): number {
  let left = 0;
  let sum = 0;
  let best = Infinity;

  for (let right = 0; right < nums.length; right += 1) {
    sum += nums[right];

    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= nums[left];
      left += 1;
    }
  }

  return best === Infinity ? 0 : best;
}
```

#### Python

```python
def min_sub_array_len(target: int, nums: list[int]) -> int:
    left = 0
    total = 0
    best = float("inf")

    for right, value in enumerate(nums):
        total += value

        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1

    return 0 if best == float("inf") else int(best)
```

若在 LeetCode 提交，可將函式包進 `class Solution`，使用平台指定的方法名稱。本文保留獨立函式，方便本機測試。

### 10. 複雜度分析

- 暴力解：最差時間 `O(n²)`，額外空間 `O(1)`。
- 滑動視窗：時間 `O(n)`。`right` 最多走 `n` 次；雖然有內層 `while`，`left` 在整次執行中也最多走 `n` 次，所以總移動次數不超過約 `2n`。
- 滑動視窗額外空間：`O(1)`，只保存邊界、總和與最佳長度；輸入陣列不計入額外空間。

官方限制下，最多總和為 `10^5 × 10^4 = 10^9`，仍在 JavaScript 安全整數範圍內。若把演算法用於更大的工程資料，數值型別與溢位限制需另行檢查。

### 11. Edge cases 與常見錯誤

#### 把 `>=` 寫成 `>`

`target = 5`、`nums = [5]` 的答案是 1。總和 **等於** 目標也要處理。

#### 達標後只縮一次

一個右端可能對應多個達標片段。必須持續嘗試縮左端，直到總和不達標。

#### 先減左端再記錄

目前片段可能剛好達標；先減掉左端會漏掉這個有效答案，也可能把失效片段長度記成答案。

#### 無解時回傳 `Infinity`

用 `Infinity` 作為初值，結束前必須換成題目要求的 `0`。

#### 對負數照搬同一規則

若允許負數，往右加不一定讓總和上升，往左減也不一定讓總和下降；這套兩端只前進的證明不成立。變形題「可含負數、求最短達標子陣列」需要重新設計方法，例如前綴和搭配單調佇列。

### 12. 為什麼不用其他方法

| 方法 | 複雜度 | 本題取捨 |
| --- | --- | --- |
| 每個起點重新往右累加 | 最差 `O(n²)` 時間、`O(1)` 空間 | 容易先寫出正確版本；大輸入成本高 |
| 前綴和＋二分搜尋 | `O(n log n)` 時間、`O(n)` 空間 | 正數使前綴和遞增，可做官方追問；實作與空間成本較高 |
| 排序後挑大數 | 無法維持原陣列連續性 | 會改變題目要求 |
| 滑動視窗 | `O(n)` 時間、`O(1)` 空間 | 利用正數帶來的總和方向性，最適合本題 |

若題目改為允許負數，前綴和不再遞增，這裡的二分搜尋與滑動視窗都不能直接沿用。

### 13. 測試

同一套測資檢查暴力解與最佳解，並確認沒有修改輸入。包含三組官方範例及自訂邊界案例。

#### TypeScript

把本節測試、暴力解與完整實作放進同一個 TypeScript 檔執行：

```ts
const cases: Array<[number, number[], number]> = [
  [7, [2, 3, 1, 2, 4, 3], 2],
  [4, [1, 4, 4], 1],
  [11, [1, 1, 1, 1, 1, 1, 1, 1], 0],
  [5, [5], 1],
  [6, [1, 2, 3], 3],
  [8, [2, 2, 2, 2, 2], 4],
  [100, [1, 2, 3], 0],
  [6, [2, 3, 1, 2], 3],
  [7, [1, 1, 1, 7], 1],
];

for (const solve of [minSubArrayLenBruteForce, minSubArrayLen]) {
  for (const [target, nums, expected] of cases) {
    const before = JSON.stringify(nums);
    const actual = solve(target, nums);
    if (actual !== expected || JSON.stringify(nums) !== before) {
      throw new Error(JSON.stringify({ target, nums, expected, actual }));
    }
  }
}
console.log("209: both implementations passed");
```

#### Python

```python
def test_min_sub_array_len() -> None:
    cases = [
        (7, [2, 3, 1, 2, 4, 3], 2),
        (4, [1, 4, 4], 1),
        (11, [1, 1, 1, 1, 1, 1, 1, 1], 0),
        (5, [5], 1),
        (6, [1, 2, 3], 3),
        (8, [2, 2, 2, 2, 2], 4),
        (100, [1, 2, 3], 0),
        (6, [2, 3, 1, 2], 3),
        (7, [1, 1, 1, 7], 1),
    ]

    for solve in (min_sub_array_len_brute_force, min_sub_array_len):
        for target, nums, expected in cases:
            before = nums.copy()
            assert solve(target, nums) == expected
            assert nums == before


test_min_sub_array_len()
print("209: both implementations passed")
```

面試口述模板：

> 暴力解對每個起點重新往右加，最差 `O(n²)`。這題全是正整數，因此片段總和在加右端時只會變大、移走左端時只會變小。我保存目前片段總和，未達標就擴右端，達標就先記錄長度再持續縮左端。兩個邊界各最多走 `n` 次，因此時間 `O(n)`、額外空間 `O(1)`。

---

## Stage C｜解題後：遷移到 Production（50–60 分鐘）

### 1. 【這個資料結構／演算法是為了解決什麼問題？】

**回答：** 滑動視窗用來處理「我一直在看相鄰的一段資料，但不想每換一段就從頭再算」。例如分鐘計數 `[2, 3, 1, 2]`，前四分鐘總共 8；把第一分鐘移走後，只需算 `8 - 2 = 6`，不必再加一次 `3 + 1 + 2`。

這題保存的是**邊界與目前總和**；演算法負責判斷何時擴大、何時縮小。元素皆為正數，使總和有可預測的變動方向，從而把反覆掃描的最差 `O(n²)` 降為 `O(n)`，且只用 `O(1)` 額外空間。代價是必須先確認資料順序與數值條件；條件改變時要重新證明移動規則。

### 2. 【現實工作中哪裡會遇到？可以用這個題型去改善什麼？】

#### 情境 A：營運圖表找出達到活動門檻的最短時間段

- **原本麻煩在哪？** 要從每分鐘完成訂單數中，找出最短的連續幾分鐘，合計達到 500 筆。若每個起點都重新累加後方分鐘，長時間序列會重複算很多次。
- **怎麼套用 209？** `nums[i]` 換成第 `i` 分鐘的訂單數，`target` 換成 500，答案就是最短連續分鐘數。分鐘數不能是負數；空分鐘要填 `0`，仍可維持總和方向性。
- **做到哪裡就不夠？** 這是對一份已排序、完整的分鐘資料做批次分析。若有遲到事件、更正資料或跨時區分鐘邊界，先決定資料版本與補算方式；本機視窗不能自動修正舊結果。

#### 情境 B：用量報表找出達標的最短連續天數

- **原本麻煩在哪？** 每個日期都重新向後加每日請求量，天數多時會重複累加。
- **怎麼套用 209？** `nums[i]` 換成第 `i` 天的非負請求量，`target` 換成要分析的累計門檻；只要日期連續且缺資料與真正的零流量有區分，就可重用移動規則。
- **做到哪裡就不夠？** 如果分析的是每日「淨增減」而可能為負數，這題的滑動視窗不再保證正確。若只分析幾天資料，直接累加也可能更容易維護。

下面以情境 A 展開。

### 工程情境：活動訂單分鐘報表

報表已有一個依時間排列、每分鐘一筆的陣列。每筆 `count` 表示該分鐘已完成訂單數，允許 0，但不能為負。產品要顯示：「最短連續幾分鐘內，完成訂單數合計達到門檻？」這是歷史批次查詢，不是對未來流量的預測。

### 常見直覺寫法

```ts
type MinuteBucket = { minuteStart: string; count: number };

function shortestBusySpanSimple(buckets: MinuteBucket[], target: number): number {
  let best = Infinity;
  for (let start = 0; start < buckets.length; start += 1) {
    let total = 0;
    for (let end = start; end < buckets.length; end += 1) {
      total += buckets[end].count;
      if (total >= target) {
        best = Math.min(best, end - start + 1);
        break;
      }
    }
  }
  return best === Infinity ? 0 : best;
}
```

這份寫法在輸入已整理成連續分鐘、計數非負的前提下是正確的，也容易作為小資料或測試 oracle。

### 潛在問題與觸發門檻

當門檻高於整段總數時，內層迴圈會走到尾端，`n` 個分鐘桶最多約做 `n(n+1)/2` 次加法。若報表有 `10,000` 個分鐘桶，最差約 5,000 萬次加法；這是演算法推算，不是實測延遲。是否需要優化，仍應看真實資料規模與查詢頻率。

### 套用本題技巧

把「陣列元素」對應到「一分鐘的完成訂單數」，把 `target` 對應到報表門檻。當前片段的合計達標，先記錄長度，再移走最早的分鐘，看看能否用更短時間達標。計數為非負，因此加新分鐘不會降低合計，移走舊分鐘不會提高合計。`0` 與官方的正數限制不同，但這個方向性仍成立。

### Production 風格優化

輸入邊界要確認：時間是否嚴格每分鐘遞增、缺分鐘是否已補 `0`、計數與門檻是否為安全整數。若上游已保證這些，可在資料入口驗證一次，讓核心掃描保持簡單。

```ts
function shortestBusySpan(buckets: MinuteBucket[], target: number): number {
  if (!Number.isSafeInteger(target) || target <= 0) {
    throw new RangeError("target must be a positive safe integer");
  }

  let previousMinute: number | undefined;
  let totalCount = 0;
  for (const bucket of buckets) {
    const minute = Date.parse(bucket.minuteStart);
    if (!Number.isFinite(minute) || minute % 60_000 !== 0) {
      throw new RangeError("minuteStart must be an aligned timestamp");
    }
    if (previousMinute !== undefined && minute - previousMinute !== 60_000) {
      throw new RangeError("buckets must contain consecutive minutes");
    }
    if (!Number.isSafeInteger(bucket.count) || bucket.count < 0) {
      throw new RangeError("count must be a non-negative safe integer");
    }
    totalCount += bucket.count;
    if (!Number.isSafeInteger(totalCount)) {
      throw new RangeError("total count exceeds safe integer range");
    }
    previousMinute = minute;
  }

  let left = 0;
  let sum = 0;
  let best = Infinity;
  for (let right = 0; right < buckets.length; right += 1) {
    sum += buckets[right].count;
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= buckets[left].count;
      left += 1;
    }
  }
  return best === Infinity ? 0 : best;
}
```

範例：連續五分鐘的計數為 `[0, 2, 3, 0, 4]`、門檻是 7，最短片段是最後三分鐘 `[3, 0, 4]`，回傳 `3`。不能把中間的 0 分鐘略掉，否則回傳值不再代表真實經過分鐘數。

### 優化前後比較

| 寫法 | 最差計算成本 | 額外空間 | 成立條件 |
| --- | --- | --- | --- |
| 每個起點重新累加 | `O(n²)` | `O(1)` | 已整理為連續分鐘；計數非負才可在首次達標後停止 |
| 驗證後滑動視窗 | `O(n)` | `O(1)` | 分鐘連續、計數非負、安全整數範圍 |

輸入驗證也是 `O(n)`，不改變總時間量級。若上游已驗證，這裡可避免重複驗證，但責任要寫在函式契約中。

### 使用界線與代價

- 資料很少、只查一次時，直覺寫法可能更容易理解。
- 這個版本只回傳長度；若要顯示起迄時間，更新最佳答案時也要保存左右 index。
- 若分鐘資料有缺口，應先補 0 或回報資料不完整，不能直接把兩個不相鄰桶當連續分鐘。
- 若查的是「淨訂單變化」而有負數，這套移動條件不成立。
- 遲到訂單與資料更正須由資料管線決定何時重算；這個函式只計算傳入的快照。

### Code Review 說法

> 這段報表對每個起點重新加後面的分鐘數，門檻很高時會做平方量級的重複工作。既然輸入已按分鐘排列且計數非負，我們可以保存目前區間總和，達標時縮左端，將掃描降為線性時間；也請先確認缺分鐘與遲到資料的處理契約。

### 變形題

1. 若要回傳起訖分鐘，而不只是長度，應在何時保存左右 index？同長答案如何決定？
2. 若 `count` 可能是負數的淨變化，請找一組反例，說明本題視窗為何失效。
3. 若每分鐘可能缺資料，`0` 與「尚未收到資料」如何分開表示？何時可以公布最終答案？

### 一分鐘複習卡

| 問題 | 回想重點 |
| --- | --- |
| 怎麼想到滑動視窗？ | 要看連續片段；每換一段不想從頭加；保存左右邊界與目前總和。 |
| 暴力解 | 每個起點向右累加，最差 `O(n²)`。 |
| 瓶頸 | 相鄰片段的大部分數字被重複計算。 |
| 最佳解 | 右端加入；達標時先記長度，再持續移走左端。 |
| 每輪要保持什麼（不變量）？ | `sum` 等於目前視窗的總和；正數讓邊界移動方向可靠。 |
| 複雜度 | 時間 `O(n)`、額外空間 `O(1)`。 |
| 常見錯誤 | 漏掉 `=`、只縮一次、先減再記、套到負數。 |
| 工程用途 | 非負分鐘計數中，找達到門檻的最短連續時間。 |

## 相關連結

- [第 6 週 Day 2 完整日課](/docs/career-blueprint/week-06-day-02)
- [LeetCode 76｜Minimum Window Substring](/docs/algorithms/leetcode/f0001-0100/l0076-minimum-window-substring)：同樣找最短有效片段，但有效條件是字元需求。
