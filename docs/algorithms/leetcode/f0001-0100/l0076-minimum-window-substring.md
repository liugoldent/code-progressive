---
title: "[0076] Minimum Window Substring"
sidebar_label: "[0076] Minimum Window Substring"
description: "LeetCode 0076 Minimum Window Substring 三階段刷題筆記：先獨立理解題意與邊界，再推導解法，最後遷移到事件序列的最短診斷區間。"
tags: [LeetCode, Hard, String, Interview]
keywords: ["0076", "Minimum Window Substring", "LeetCode", "TypeScript", "Python", "字串題", "面試刷題"]
---

# [0076] Minimum Window Substring

> 題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)<br />
> 官方題目：[LeetCode 76. Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/)<br />
> 今日完整日課：[第 6 週 Day 2](/docs/career-blueprint/week-06-day-02)

## Stage A｜解題前：先獨立嘗試（0–30 分鐘）

這一段只整理題目與練習步驟。先計時、寫自己的計畫與第一版；**前 30 分鐘不要往下看 Stage B**。今天先理解題目並嘗試，不要求第一次就獨立完成最優解。

### 1. 題目基本資料

| 項目 | 內容 |
| --- | --- |
| 題號／題名 | 0076 Minimum Window Substring |
| 難度／大類 | Hard／String |
| 官方題目 | [LeetCode 76](https://leetcode.com/problems/minimum-window-substring/) |
| 本次整理日期 | 2026-10-13 |
| 建議限時 | 前 30 分鐘獨立嘗試；後 30 分鐘提示、修正、測試與 Big-O |

### 2. 白話題意

給你字串 `s` 和 `t`。要在 `s` 裡找到一段**連在一起** 的文字，裡面至少包含 `t` 所需的每個字元與次數，並讓這段文字儘可能短。如果找不到，就回傳空字串。例如 `t = "AABC"` 要求至少兩個 `A`、一個 `B`、一個 `C`；只看字元種類不夠。

### 3. Input / Output 契約

```ts
function minWindow(s: string, t: string): string;
```

```python
def min_window(s: str, t: str) -> str:
    ...
```

| 項目 | 契約 |
| --- | --- |
| 輸入 | `s` 是搜尋來源；`t` 指定各字元需求次數 |
| 回傳 | 符合需求的最短連續子字串；無解為 `""` |
| 重複字元／大小寫 | 次數必須足夠；大寫與小寫不同 |
| 同長答案 | 官方保證最短答案唯一 |
| 修改輸入 | 本文實作不修改輸入字串 |

### 4. 官方範例拆解

| `s` | `t` | 回傳 | 為什麼 |
| --- | --- | --- | --- |
| `"ADOBECODEBANC"` | `"ABC"` | `"BANC"` | 連續包含 `A`、`B`、`C`；較早的 `"ADOBEC"` 更長 |
| `"a"` | `"a"` | `"a"` | 整個 `s` 就符合需求 |
| `"a"` | `"aa"` | `""` | `s` 只有一個 `a`，需求是兩個 |

### 5. 限制條件

- `1 <= s.length, t.length <= 10^5`。
- `s`、`t` 只含大寫和小寫英文字母。
- 官方測資保證最短答案唯一。
- 官方追問：能否在 `O(|s| + |t|)` 時間內完成？

先估算：當長度接近 `10^5`，若每個起點都重新檢查後面大量字元，工作量可能有多大？

### 6. 客觀關鍵字與線索

以下是題目給的訊號，先不要直接把它們翻譯成演算法名稱：「連續子字串」不能跳字；「包含重複字元」需要核對次數；「最短」要比較有效答案的長度；「無解」要回傳空字串；長度與線性時間追問提醒你注意重複工作。

### 7. 面試確認問題

| 問題 | 本題答案 |
| --- | --- |
| 可以跳過中間字元嗎？ | 不可以，必須連續 |
| `t` 有兩個相同字元時需要兩個嗎？ | 需要 |
| 大小寫相同嗎？ | 不同 |
| 找不到或有同長答案時怎辦？ | 無解回空字串；同長最短答案官方保證唯一 |
| 會有空輸入嗎？ | 官方限制不會；可當延伸測試 |

### 8. 自訂測資

先手算預期值，再執行程式：

| 類別 | `s` | `t` | 預期 |
| --- | --- | --- | --- |
| 重複需求 | `"ABAAC"` | `"AAC"` | `"AAC"` |
| 多餘字元 | `"AAABBC"` | `"ABC"` | `"ABBC"` |
| 中間才符合 | `"zzabcz"` | `"abc"` | `"abc"` |
| 次數不足 | `"ab"` | `"aab"` | `""` |
| 大小寫 | `"aA"` | `"A"` | `"A"` |
| 答案在最後 | `"xxabc"` | `"abc"` | `"abc"` |

### 9. 第一個直覺

先回答：你會檢查哪些候選片段？怎樣確認一段文字包含 `t` 的所有字元與次數？何時更新最短答案？哪些片段會被重複檢查？

> 我的第一個想法：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿

### 10. 複雜度預估

令 `m = |s|`、`n = |t|`。估計你的第一版會檢查多少個候選片段、每個候選需做多少工作、會不會複製子字串。

> 我的預估：時間 `O(____)`；額外空間 `O(____)`。最貴的重複工作是：＿＿＿＿。

### 11. 解題計畫

```text
1. 我先整理哪些資訊？
2. 我如何走過可能的連續片段？
3. 我怎樣知道片段已符合 t？
4. 符合時如何保存目前最短的答案？
5. 沒有符合片段時回傳什麼？
```

### 12. 第一次實作與紀錄

保留自己的第一版，不把參考答案冒充成閉卷成果。

```ts
function minWindowFirstAttempt(s: string, t: string): string {
  throw new Error("先完成自己的版本");
}
```

```python
def min_window_first_attempt(s: str, t: str) -> str:
    raise NotImplementedError("先完成自己的版本")
```

| 紀錄 | 內容 |
| --- | --- |
| 獨立嘗試時間 | ＿＿＿＿ |
| 第一版通過的測資 | ＿＿＿＿ |
| 卡住的位置 | ＿＿＿＿ |
| 看了哪一層提示 | ＿＿＿＿ |
| 修正後的測試結果 | ＿＿＿＿ |

#### 分級提示

<details>
<summary>提示一：回到需求</summary>

如果目前這段文字已包含 `t` 所需的所有字元，繼續加長它會讓答案更短嗎？下一步可以改動哪一端？

</details>

<details>
<summary>提示二：思考重複工作</summary>

相鄰兩段文字只差邊界加入或移走的字元。能否記住目前片段中每種字元的數量，讓每次改動不必重數整段？

</details>

<details>
<summary>提示三：接近解法</summary>

用可變長度視窗。右端逐步加入字元；當需求已滿足時，先記錄答案，再反覆移動左端，直到再移走一個字元就不滿足需求。重複字元要按份數計入。

</details>

---

## Stage B｜解題分析：第一次嘗試後再看（30–55 分鐘）

:::warning 先完成 Stage A

以下開始有解法與程式。只看懂答案不算完成；要自己修正、執行測試並寫 Big-O。

:::

### 1. 看到這題，怎麼想到要用字元計數與可變長度視窗？

**先抓住這個想法：** 題目要找連續文字，而我們一直在問「這段裡每種字元夠不夠」。相鄰片段大量重疊，保留目前片段的計數，比每換一段就從頭數更省工作。

1. **題目要什麼？** 找出包含 `t` 全部需求的最短連續片段。
2. **最直接怎麼做？** 列出候選片段，逐段數字元並比較長度。
3. **哪裡浪費？** 相鄰片段共用多數字元，卻被反覆從頭數。
4. **需要記住什麼？** 每種字元還欠幾個，以及所有需求是否已滿足。
5. **如何改動？** 右端加字元直到有效；有效後縮左端，把不必要字元去掉，邊縮邊比較最短長度。

只存「字元出現過沒」的 `Set` 不夠，因為 `t = "AAC"` 要求兩個 `A`。把所有子字串都存起來則做了不必要的複製。這題要的是**目前片段的次數狀態**。

**下次可以怎麼想：** 當題目要求連續區間、兩端可以逐步移動，且新增或移走一項時能更新是否符合條件，就先找出該保存的狀態，再判斷每個邊界能否只走一次。

### 2. 暴力解

先數好 `t` 的需求；對 `s` 的每個起點向右擴張，逐字累加。第一次滿足需求時，對這個起點而言已是最短片段；記錄它，換下一個起點。

#### TypeScript

```ts
function minWindowBruteForce(s: string, t: string): string {
  if (t.length > s.length) return "";
  const need = new Map<string, number>();
  for (const char of t) need.set(char, (need.get(char) ?? 0) + 1);
  let bestStart = -1;
  let bestLength = Infinity;

  for (let start = 0; start < s.length; start += 1) {
    const seen = new Map<string, number>();
    let satisfied = 0;
    for (let end = start; end < s.length; end += 1) {
      const char = s[end];
      const required = need.get(char);
      if (required !== undefined) {
        const count = (seen.get(char) ?? 0) + 1;
        seen.set(char, count);
        if (count <= required) satisfied += 1;
      }
      if (satisfied === t.length) {
        const length = end - start + 1;
        if (length < bestLength) {
          bestStart = start;
          bestLength = length;
        }
        break;
      }
    }
  }
  return bestStart < 0 ? "" : s.slice(bestStart, bestStart + bestLength);
}
```

#### Python

```python
from collections import Counter


def min_window_brute_force(s: str, t: str) -> str:
    if len(t) > len(s):
        return ""
    need = Counter(t)
    best_start = -1
    best_length = float("inf")

    for start in range(len(s)):
        seen: dict[str, int] = {}
        satisfied = 0
        for end in range(start, len(s)):
            char = s[end]
            if char in need:
                count = seen.get(char, 0) + 1
                seen[char] = count
                if count <= need[char]:
                    satisfied += 1
            if satisfied == len(t):
                length = end - start + 1
                if length < best_length:
                    best_start = start
                    best_length = length
                break
    return "" if best_start < 0 else s[best_start:best_start + best_length]
```

### 3. 暴力解的瓶頸

每換一個起點，`seen` 都從空白開始。即使上一輪已數過幾乎相同的字元，新一輪還是要重新走過它們。最壞有 `O(|s|)` 個起點，每個可能往右看 `O(|s|)` 個字元，時間 `O(|t| + |s|²)`。計數表最多保存 `t` 的不同字元，額外空間 `O(k)`，`k` 為種類數。真正要消除的是**每換起點就重數一大段**。

### 4. 從瓶頸推導視窗狀態

不要每次換起點就丟掉計數。讓右端只往前走，把新字元加入；片段有效後固定右端，移動左端並更新同一份計數。若移走必要字元後失效，再繼續右擴。

用 `need[char] = 目前還欠幾個 char`：正數是欠缺，零是剛好，負數是目前片段多出該字元。另用 `matched` 記錄已滿足多少個**必要字元份數**，達到 `t.length` 時才有效。

### 5. 為什麼是 Map／dict 加兩個邊界？

每次加入或移走一個字元，要查詢並更新它的剩餘需求。`Map`／`dict` 的單鍵查找與更新平均視為 `O(1)`；兩個邊界只保存目前區間的位置，不複製字串。題目只有大小寫英文字母，也可用固定大小陣列；本文用 Map／dict 使「字元 → 剩餘需求」更易讀。`Set` 不能表示重複需求。

### 6. 最佳解法步驟

1. 數出 `t` 每個字元的需求，令 `matched = 0`。
2. 右端加入一個在 `t` 中的字元：若加入前還欠它，`matched` 加一；再把剩餘需求減一。
3. 當 `matched == t.length`，先比較長度並保存最佳起點與長度。
4. 移走左端：若它屬於 `t`，把剩餘需求加一；加完若變為正數，表示移走一份必需字元，`matched` 減一。
5. 左縮到失效後繼續右擴。最後只切出一次最佳片段；沒找到回傳 `""`。

### 7. 核心不變量

每輪都保持：對 `t` 的每個字元，`need[char] = 原本需求數 − 目前片段中的數量`；`matched` 是目前片段已覆蓋的必要字元份數，最多為 `t.length`。因此 `matched == t.length` **當且僅當** 片段有效。`need` 可以為負，表示多餘字元，不是錯誤。

### 8. 手動演算

用 `s = "ABAAC"`、`t = "AAC"`。初始需求為 `A: 2, C: 1`，`matched = 0`；`B` 不在需求中。

| 動作 | 目前片段 | 欠 `A` | 欠 `C` | `matched` | 結果 |
| --- | --- | ---: | ---: | ---: | --- |
| 加入第一個 `A` | `"A"` | 1 | 1 | 1 | 尚未有效 |
| 加入 `B` | `"AB"` | 1 | 1 | 1 | 尚未有效 |
| 加入第二個 `A` | `"ABA"` | 0 | 1 | 2 | 尚未有效 |
| 加入第三個 `A` | `"ABAA"` | -1 | 1 | 2 | 多出的 `A` 不增加 matched |
| 加入 `C` | `"ABAAC"` | -1 | 0 | 3 | 有效，先記長度 5 |
| 移走左端 `A` | `"BAAC"` | 0 | 0 | 3 | 仍有效，更新長度 4 |
| 移走 `B` | `"AAC"` | 0 | 0 | 3 | 仍有效，更新長度 3 |
| 移走 `A` | `"AC"` | 1 | 0 | 2 | 失效，停止左縮 |

答案是 `"AAC"`。多出的 `A` 可以移走；再移走一個必要的 `A` 就不行。

### 9. 完整實作

#### TypeScript

```ts
function minWindow(s: string, t: string): string {
  if (t.length > s.length) return "";
  const need = new Map<string, number>();
  for (const char of t) need.set(char, (need.get(char) ?? 0) + 1);
  let matched = 0;
  let left = 0;
  let bestStart = -1;
  let bestLength = Infinity;

  for (let right = 0; right < s.length; right += 1) {
    const entering = s[right];
    const required = need.get(entering);
    if (required !== undefined) {
      if (required > 0) matched += 1;
      need.set(entering, required - 1);
    }
    while (matched === t.length) {
      const length = right - left + 1;
      if (length < bestLength) {
        bestStart = left;
        bestLength = length;
      }
      const leaving = s[left];
      const remaining = need.get(leaving);
      if (remaining !== undefined) {
        need.set(leaving, remaining + 1);
        if (remaining + 1 > 0) matched -= 1;
      }
      left += 1;
    }
  }
  return bestStart < 0 ? "" : s.slice(bestStart, bestStart + bestLength);
}
```

#### Python

```python
from collections import Counter


def min_window(s: str, t: str) -> str:
    if len(t) > len(s):
        return ""
    need = Counter(t)
    matched = 0
    left = 0
    best_start = -1
    best_length = float("inf")

    for right, entering in enumerate(s):
        if entering in need:
            if need[entering] > 0:
                matched += 1
            need[entering] -= 1
        while matched == len(t):
            length = right - left + 1
            if length < best_length:
                best_start = left
                best_length = length
            leaving = s[left]
            if leaving in need:
                need[leaving] += 1
                if need[leaving] > 0:
                    matched -= 1
            left += 1
    return "" if best_start < 0 else s[best_start:best_start + best_length]
```

本文保留獨立函式方便本機測試；提交 LeetCode 時包進 `class Solution` 的 `minWindow` 方法即可。

### 10. 複雜度分析

令 `m = |s|`、`n = |t|`、`k = t` 中不同字元種類數。建需求表需 `O(n)` 時間、`O(k)` 空間；右端最多前進 `m` 次，左端也最多前進 `m` 次，每次平均 `O(1)` 更新，主迴圈平均 `O(m)`；最後切一次答案需 `O(答案長度)`，最多 `O(m)`。總時間平均 `O(m + n)`；不計輸出字串的額外空間為 `O(k)`。題目字母表固定為 52 種，故也可把計數表視為固定大小。

若每次找到更短片段就立即複製子字串，切片成本可能累積；保存起點與長度可避免。Map／dict 查找按一般雜湊平均成本分析。

### 11. 邊界條件與常見錯誤

| 情況 | 容易犯的錯 | 檢查方式 |
| --- | --- | --- |
| `t` 比 `s` 長 | 仍假設有答案 | `"a", "aa"` 回 `""` |
| 重複需求 | 只用 `Set` 看字元種類 | `"ABAAC", "AAC"` 回 `"AAC"` |
| 多餘字元 | 第三個 `A` 也讓 matched 加一 | `"AAAC", "AAC"` 要兩個而非三個 |
| 左縮順序 | 先移走字元才記答案 | `"a", "a"` 回 `"a"` |
| 移走必要字元 | 忘記讓 matched 減一 | `"AAC"` 移成 `"AC"` 後失效 |
| 右邊界 | 漏掉最後一個字元 | `"xxabc", "abc"` 回 `"abc"` |
| 大小寫 | 把 `a`、`A` 當一樣 | `"aA", "A"` 回 `"A"` |

### 12. 為什麼不用其他方法？

| 方法 | 時間 | 本題取捨 |
| --- | --- | --- |
| 每段都重新計數 | 最壞可達 `O(m³)` | 片段很多，切片與逐段計數也重做 |
| 每個起點逐步向右計數 | `O(n + m²)` | 適合先寫正確版，長輸入仍慢 |
| 排序每個片段再比較 | 更高 | 本題不需要排序後順序 |
| 可變長度視窗＋計數 | 平均 `O(m + n)` | 連續區間且可逐字更新 |

若條件變成「依 `t` 的順序出現，但中間可跳字」，就不是同一個連續子字串問題，不能直接套本題的規則。

### 13. 測試：兩種語言都跑官方範例與邊界

把測試和兩個函式放在同一檔案。保留第一次失敗與修正紀錄，比只貼成功訊息更有複習價值。

#### TypeScript

將三段 TypeScript 放進 `minimum-window-substring.ts`，使用練習專案的 TypeScript 執行工具執行。

```ts
const cases: Array<[string, string, string]> = [
  ["ADOBECODEBANC", "ABC", "BANC"], ["a", "a", "a"], ["a", "aa", ""],
  ["ABAAC", "AAC", "AAC"], ["AAABBC", "ABC", "ABBC"],
  ["zzabcz", "abc", "abc"], ["ab", "aab", ""],
  ["aA", "A", "A"], ["xxabc", "abc", "abc"],
];
for (const solve of [minWindowBruteForce, minWindow]) {
  for (const [s, t, expected] of cases) {
    const actual = solve(s, t);
    if (actual !== expected) {
      throw new Error(`${solve.name}(${s}, ${t}): expected ${expected}, got ${actual}`);
    }
  }
}
console.log("Minimum Window Substring: both implementations passed");
```

#### Python

將三段 Python 放進 `minimum_window_substring.py`，執行 `python minimum_window_substring.py`。

```python
def test_min_window() -> None:
    cases = [
        ("ADOBECODEBANC", "ABC", "BANC"), ("a", "a", "a"), ("a", "aa", ""),
        ("ABAAC", "AAC", "AAC"), ("AAABBC", "ABC", "ABBC"),
        ("zzabcz", "abc", "abc"), ("ab", "aab", ""),
        ("aA", "A", "A"), ("xxabc", "abc", "abc"),
    ]
    for solve in (min_window_brute_force, min_window):
        for s, t, expected in cases:
            actual = solve(s, t)
            assert actual == expected, (solve.__name__, s, t, expected, actual)


test_min_window()
print("Minimum Window Substring: both implementations passed")
```

面試口述骨架：暴力解對每個起點重新數字元，最壞 `O(|s|²)`。相鄰候選片段重疊很多，因此保留目前片段還欠的字元數。右端加入直到有效；有效時先記錄，再盡量移動左端。每個邊界最多走過 `s` 一次，總時間平均 `O(|s| + |t|)`，計數表空間 `O(k)`。

---

## Stage C｜解題後：遷移到 Production（55–60 分鐘）

### 1. 【這個資料結構／演算法是為了解決什麼問題？】

**回答：** 不想每換一段資料，就把那段從頭數一遍。假設目前事件片段已有「開始、重試」，下一筆是「逾時」；加入這筆時只更新逾時次數，不必重數先前事件。左端移走一筆時也一樣。

計數表保存「每種項目還欠幾個」，兩個邊界決定「目前在看哪一段」。演算法用加右端、縮左端找最短有效片段，將每個起點重新掃描的最壞 `O(m²)` 變為平均 `O(m)`；代價是維持計數狀態，且條件必須能隨邊界的一進一出正確更新。

### 2. 【現實工作中哪裡會遇到？可以用這個題型去改善什麼？】

#### 情境 A：從事件日誌擷取最短診斷片段

- **原本麻煩在哪？** 一條請求有大量按順序排列的事件，想取出同時包含「重試兩次、逾時一次」的最短連續區間；每個起點從頭數，長 trace 會重複讀很多次。
- **怎麼套用這題？** 題目的字元換成事件類型；`t` 中重複字元換成「需要兩筆 retry」。計數與有效條件相同，答案改為事件起訖位置。
- **做到哪裡就不夠？** 若要求事件先後順序、固定秒數內，或跨多條 trace 合併，還要加入新條件；片段計數不能保證因果關係。

#### 情境 B：文字摘要的最短上下文

- **原本麻煩在哪？** 從已標準化的文字擷取包含多個指定字元的最短連續上下文，反覆切片並重數會造成大量分配。
- **怎麼套用這題？** 字元仍是字元；只保存最佳起點與長度，最後切一次字串。
- **做到哪裡就不夠？** 真正搜尋常按「詞」而非字元，還涉及 Unicode 正規化、大小寫、斷詞與高亮位置；不能直接搬用本題的英文字元限制。

### 工程情境：請求 Trace 的最短故障診斷區間

輸入是一條已依時間排序的 trace。找**最短連續事件區間**，其中至少有兩次 `retry` 與一次 `timeout`，讓排查頁預設展開最有資訊量的一段。找不到回傳 `null`；同長取較早區間。函式不修改輸入，也不推斷事件是否互為因果。

```ts
type TraceEvent = Readonly<{
  id: string;
  type: "start" | "retry" | "timeout" | "success";
  timestampMs: number;
}>;
type EventRange = Readonly<{ start: number; endExclusive: number }>;
```

### 常見直覺寫法

對每個起點往右找，數到符合需求就記下該起點的最短區間。這個版本容易核對，適合事件數很少的 trace。

```ts
function shortestDiagnosticRangeBruteForce(
  events: readonly TraceEvent[],
): EventRange | null {
  let best: EventRange | null = null;
  for (let start = 0; start < events.length; start += 1) {
    let retry = 0;
    let timeout = 0;
    for (let end = start; end < events.length; end += 1) {
      if (events[end].type === "retry") retry += 1;
      if (events[end].type === "timeout") timeout += 1;
      if (retry >= 2 && timeout >= 1) {
        if (best === null || end + 1 - start < best.endExclusive - best.start) {
          best = { start, endExclusive: end + 1 };
        }
        break;
      }
    }
  }
  return best;
}
```

### 潛在問題與觸發門檻

若 trace 只有十幾筆事件，雙層掃描可能完全夠用。若有 10,000 筆，而必要事件很晚才出現，最壞接近 `10,000 × 9,999 / 2` 次事件檢查；若排查頁一次分析多條 trace，就值得量測。這是比較次數估算，不是實測毫秒數。

### 套用本題技巧與 Production 風格優化

固定需求可直接用兩個計數器表示：當前區間有幾次 retry、幾次 timeout。右端加入事件，符合後縮左端；回傳 index 區間，讓 UI 決定何時切片、顯示或虛擬化渲染。

```ts
function shortestDiagnosticRange(
  events: readonly TraceEvent[],
): EventRange | null {
  let retry = 0;
  let timeout = 0;
  let left = 0;
  let best: EventRange | null = null;

  for (let right = 0; right < events.length; right += 1) {
    if (events[right].type === "retry") retry += 1;
    if (events[right].type === "timeout") timeout += 1;
    while (retry >= 2 && timeout >= 1) {
      const endExclusive = right + 1;
      if (best === null || endExclusive - left < best.endExclusive - best.start) {
        best = { start: left, endExclusive };
      }
      if (events[left].type === "retry") retry -= 1;
      if (events[left].type === "timeout") timeout -= 1;
      left += 1;
    }
  }
  return best;
}
```

函式假設上游已確立同一條 trace 的事件順序；它不排序也不修改陣列。半開區間 `[start, endExclusive)` 可直接用 `events.slice(start, endExclusive)` 顯示。用 `<` 比較長度，保留較早的同長答案；若產品要按時間長度而非事件筆數選取，需改寫目標。

### 優化前後比較

| 面向 | 每個起點重新掃描 | 保留目前區間計數 |
| --- | --- | --- |
| 最壞時間 | `O(e²)` | `O(e)`，`e` 為事件筆數 |
| 額外空間 | `O(1)` | `O(1)`，固定需求只用兩個計數器 |
| 回傳語意 | 最短筆數區間，同長取最早 | 相同 |
| 輸入順序／修改 | 依既有順序，不修改 | 相同 |

### 使用界線與代價

- 小量、低頻 trace 可保留直覺版；先量測事件量與耗時。
- 這裡求的是最少**事件筆數**。若要最短時間跨度、指定先後順序或同一服務的事件，計數條件不夠。
- 若事件持續串流且永遠無法湊齊需求，左端可能長時間不動，緩衝區持續成長；需要保留期限、最大長度或改成離線批次。
- 多服務事件若時間戳不可靠，要先確立排序與 trace 邊界；本地視窗不能修正分散式因果順序。

### Code Review 說法

> 目前每換一個起點就重新掃後續事件；長 trace 上可能重複檢查接近平方量級的資料。這裡只需維持目前區間的 retry 與 timeout 次數，可以讓左右邊界各走一次，回傳的 index 與同長規則維持一致。若 trace 通常只有十幾筆，先保留現版並量測即可。

### 變形題

1. 如果 `retry` 必須在 `timeout` 之前，為什麼只看次數不夠？
2. 如果要找所有同長最短區間，回傳型別與空間成本會怎麼改？
3. 如果事件來自多個服務，如何先定義排序與 trace 歸屬？

### 一分鐘複習卡

| 項目 | 答案 |
| --- | --- |
| 怎麼想到計數與視窗？ | 一直檢查重疊的連續片段；要知道每種字元還欠幾個，進出一個字元就更新一次 |
| 暴力解／瓶頸 | 每個起點重新往右數；相鄰片段共用大部分字元卻重數 |
| 最佳化 | 右端擴張到有效，再把左端縮到剛好失效 |
| 每輪都要保持什麼？ | `need` 反映目前片段還欠的份數；`matched == len(t)` 當且僅當有效，這就是 invariant |
| 時間／空間 | 平均 `O(m + n)`／計數表 `O(k)`，不計輸出；`m`、`n` 分別是 `s`、`t` 的長度 |
| 常見錯誤 | 忽略重複字元、左縮前忘記記答案、移走必要字元後仍當有效 |
| Production | 最短連續事件區間；先確認順序、同長規則與串流保留上限 |

---

## 相關連結

- [Permutation in String](/docs/algorithms/leetcode/f0501-0600/l0567-permutation-in-string)
- [第 6 週 Day 2：最小覆蓋視窗、Python 與 Queue](/docs/career-blueprint/week-06-day-02)
