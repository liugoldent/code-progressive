---
title: "[0003] Longest Substring Without Repeating Characters"
sidebar_label: "[0003] Longest Substring Without Repeating Characters"
description: "LeetCode 3 Longest Substring Without Repeating Characters 三階段筆記：獨立讀題、推導解法、TypeScript 與 Python 實作測試，以及工程應用與取捨。"
tags:
  - LeetCode
  - Medium
  - String
  - Interview
keywords: ["0003", "Longest Substring Without Repeating Characters", "TypeScript", "Python", "面試練習"]
---

# [0003] Longest Substring Without Repeating Characters

> 題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)<br />
> 官方題目：[LeetCode 3. Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/)<br />
> 今日完整日課：[第 5 週 Day 2](/docs/career-blueprint/week-05-day-02)<br />
> 整理／官方題面核對：2026-09-08；實際練習日期與完成狀態由你填寫。

## Stage A｜解題前：先獨立完成（0–30 分鐘）

這一段先不提示最佳解法。請先計時、口述題意，再寫自己的版本。

### 1. 題目基本資料

| 項目 | 內容 |
| --- | --- |
| 題號 | 0003 |
| 題名 | Longest Substring Without Repeating Characters |
| 難度 | Medium |
| 題目大類 | String |
| 官方題目 | [LeetCode：Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) |
| 本次整理日期 | 2026-09-08；實際練習日期自行填寫 |
| 建議限時 | 第一次作答 20 分鐘，口述 5 分鐘 |

### 2. 白話題意

找一段連續字串，裡面每個字元都不重複，回傳其中最長的長度。不能跳過中間字元把不相鄰的內容拼起來。

### 3. Input / Output 契約

```ts
function lengthOfLongestSubstring(s: string): number;
```

Python：

```python
def length_of_longest_substring(s: str) -> int: ...
```

| 項目 | 契約 |
| --- | --- |
| `s` | 字串，可以是空字串 |
| 回傳值 | 最長合法連續子字串的長度，不回傳子字串本身 |
| 連續性 | 必須是 substring，不能跳過中間字元 |
| 是否修改輸入 | 字串不可原地修改；本文也不改動傳入資料 |
| 字元單位 | 本文兩種語言都逐 Unicode code point 處理；多碼點的可見符號不是一格 |

官方題面的字元範圍是英文字母、數字、符號及空白；Unicode 一致性是本筆記為雙語實作訂下的額外測試契約。

### 4. 官方範例拆解

#### 範例一

```text
輸入：s = "abcabcbb"
輸出：3
```

`"abc"`、`"bca"`、`"cab"` 都是長度 3 的連續片段，且片段內沒有重複字元；整段字串有重複，不能回傳 8。

#### 範例二

```text
輸入：s = "bbbbb"
輸出：1
```

任兩個相鄰的 `b` 都會重複，所以最長只能取單一字元。

#### 範例三

```text
輸入：s = "pwwkew"
輸出：3
```

`"wke"` 是長度 3 的連續片段；`"pwke"` 跳過中間字元，不是 substring。

### 5. 限制條件

官方限制：

- `0 <= s.length <= 10^5`
- 字串由英文字母、數字、符號及空白組成。

先估算：用最大輸入規模代入你的比較次數，會做幾次工作？

### 6. 客觀關鍵字與線索

這些是題目給的客觀訊號，還不是解法：

- 「連續子字串」
- 「不含重複字元」
- 「最長長度」
- 「空字串允許」
- 最大長度為 `10^5`

### 7. 面試確認問題

| 可以確認的問題 | 本題答案 |
| --- | --- |
| 是連續片段，還是可以跳字元？ | 必須連續，題面寫 substring |
| 空字串可能出現嗎？ | 可能，最短長度為 0 |
| 要回傳片段還是長度？ | 只回傳長度 |
| 大小寫是否視為同一字元？ | 題面沒有要求忽略大小寫；本文依精確字元比對 |
| 產品中 emoji、組合重音如何算？ | 題面未定義可見字形單位，實際產品需另行約定 |

### 8. 自訂測資

先手算下表，不要直接執行程式確認答案。標為「自訂」的是本筆記另外設計。

| 類別／目的 | 輸入參數（依函式順序） | 預期 |
| --- | --- | --- |
| 官方 1 | `["abcabcbb"]` | `3` |
| 官方 2 | `["bbbbb"]` | `1` |
| 官方 3 | `["pwwkew"]` | `3` |
| 自訂：空 | `[""]` | `0` |
| 自訂：左界不能退 | `["abba"]` | `2` |
| 自訂：不是整段清空 | `["dvdf"]` | `3` |
| 自訂：空白符號 | `["a b!a"]` | `4` |
| 自訂：大小寫不同 | `["aA"]` | `2` |

再自行補一筆「最長片段在字串尾端」的測資，避免只驗證前段。

### 9. 第一個直覺

先在自己的筆記中回答，不必追求最佳解：

1. 從每個起點向右找，遇到重複就停，是否一定能找到最長片段？
2. 換下一個起點時，剛剛檢查過的內容有多少會再看一次？
3. 若遇到重複，怎麼保證下一段仍然連續？

> 我的第一個想法：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿

### 10. 複雜度預估

在寫 code 前先估算：

- `n` 代表什麼？每個起點最多檢查多少字元？
- 在 `n = 10^5` 時，最壞情況會做多少次檢查？
- 需要另存哪些資訊？空間會隨 `n` 增加嗎？

> 我的預估：時間 `O(____)`，空間 `O(____)`。

### 11. 解題計畫

```txt
1. 我要按照什麼順序處理輸入：
2. 每一步如何判定／產生答案：
3. 何時停止，如何確認沒有漏解：
我認為最容易錯的測資與理由：
```

### 12. 第一次閉卷實作

不要捏造成功紀錄。完成後再填寫：

#### TypeScript

```ts
function lengthOfLongestSubstring(s: string): number {
  throw new Error("先完成自己的版本");
}
```

#### Python

```python
def length_of_longest_substring(s: str) -> int:
    raise NotImplementedError("先完成自己的版本")
```

| 紀錄 | 內容 |
| --- | --- |
| 花費時間 | ＿＿＿＿ |
| 是否一次通過／失敗測資 | ＿＿＿＿ |
| 錯誤類型 | 契約／推導／邊界／語法／複雜度：＿＿＿＿ |
| 卡住的位置 | ＿＿＿＿ |
| 看到第幾層提示 | ＿＿＿＿ |

#### 分級提示

<details>
<summary>提示一：從需求再想一步</summary>

遇到重複時，必須丟掉目前整段，還是只丟到舊字元的下一格？

</details>

<details>
<summary>提示二：解法方向</summary>

用 Map／dict 記字元最近出現的位置，維持一段不重複的窗口。

</details>

<details>
<summary>提示三：接近解法</summary>

left=max(left,lastSeen[c]+1)，不能讓 left 倒退；再更新最近位置與答案。

</details>

---

## Stage B｜解題分析：完成閉卷後再看（30–50 分鐘）

:::warning 先完成第一次作答

以下開始包含解法。若還沒自己嘗試，先停在 A 區。

:::

### 1. 看到這題，怎麼想到要用滑動窗口與最近位置 Map／dict？

**先抓住這個想法：** 要找連續且不重複的片段，就讓片段右端逐字往前；出現重複時，只移走造成衝突的左側部分。Map／dict 記住每個字元上次出現的位置，讓左端可以直接移到正確位置。

可以照這個順序想：

1. **題目要我回答什麼？** 一段連續、沒有重複字元的片段能有多長。
2. **最直接怎麼做？** 從每個起點重新往右檢查，遇到重複就停。
3. **哪件事一直重複？** 換起點後，前一段的大部分字元還要重新檢查。
4. **哪些資訊可以沿用？** 前一段若已無重複，加入新字元後，只有新字元可能造成衝突；舊片段其餘部分不用重驗。
5. **如何知道左端該移到哪裡？** 記住新字元上一次的位置；若它還在目前片段內，就把左端推到舊位置的下一格。

以 `abba` 為例，讀到第二個 `b` 時，左端從 0 推到 2，留下新的 `b`。再讀到最後的 `a`，舊 `a` 在目前片段外，左端維持 2，不能退回 1。

Set 也能記目前片段有哪些字元，但不記它們的位置；遇到重複時要逐格移左並刪除字元。只記出現次數也無法直接知道該移到哪一格。

**下次可以怎麼想：** 當題目要求「連續片段」，加入右邊的新資料可能破壞條件，而移動左邊界能恢復條件，就試著保留仍有效的部分；若還需要直接跳到衝突位置，再記最近位置。

### 2. 暴力解／最直接的正確解

枚舉每個起點，每次建立新的 Set 向右擴張；遇第一個重複就停止該起點。

#### TypeScript

```ts
function lengthOfLongestSubstringBrute(s: string): number {
  const chars = [...s];
  let best = 0;
  for (let i = 0; i < chars.length; i++) {
    const seen = new Set<string>();
    for (let j = i; j < chars.length; j++) {
      if (seen.has(chars[j])) break;
      seen.add(chars[j]);
      best = Math.max(best, j - i + 1);
    }
  }
  return best;
}
```

#### Python

```python
def length_of_longest_substring_brute(s: str) -> int:
    best = 0
    for i in range(len(s)):
        seen: set[str] = set()
        for j in range(i, len(s)):
            if s[j] in seen:
                break
            seen.add(s[j])
            best = max(best, j - i + 1)
    return best
```

### 3. 暴力解的瓶頸

相鄰起點的範圍大量重疊。例如在 `"abcdef"` 中，從 `a` 檢查到 `f` 後，換成 `b` 又會重查 `b` 到 `f`。假設可出現的字元種類隨輸入增加，最差要檢查 `n + (n - 1) + ... + 1` 個位置，為 `O(n²)`。

若字元集合固定有 `σ` 種，從同一起點最多只能向右檢查約 `σ + 1` 個字元，界線可寫為 `O(n × min(n, σ))`。本文仍以不預設固定字元表的通用分析說明方法。

### 4. 從瓶頸推導資料結構／演算法

慢的是「換一個起點，又從頭檢查整段」。如果保留已知沒有重複的片段，每次只要檢查剛加入右端的字元。

假設目前片段為 `"abc"`，右端再加入 `b`。新片段只有這個 `b` 造成衝突；把左端移到舊 `b` 後面，留下 `"cb"`，便可繼續。要直接找到舊 `b`，就保存「字元 → 最近位置」。若舊位置已經在片段外，左端保持原位，因此更新時取 `max(left, previous + 1)`。

### 5. 為什麼是這個資料結構／方法

這題需要兩件事：查出某字元上次在哪裡，以及更新它的最新位置。TypeScript 的 `Map<string, number>` 與 Python 的 `dict[str, int]` 都可保存「字元 → 最近位置」，一般雜湊情況下讀寫平均 `O(1)`。

| 方法 | 能回答什麼 | 遇到重複時 |
| --- | --- | --- |
| 每次重新掃描 | 目前片段有沒有重複 | 重新從下一個起點檢查 |
| Set | 目前片段是否已有該字元 | 逐格移左並刪除，仍可達平均 `O(n)` |
| Map／dict | 該字元最近出現的位置 | 直接推動左界，平均 `O(1)` 更新 |

TypeScript 用 `for...of` 逐碼點走且自行累加 `right`，避免 UTF-16 code unit 索引與 Python code point 索引混用；最佳化版本也不必先建立整串字元陣列。

想對照每行程式看這兩種資料各負責什麼，可接著讀 [Python 逐行解讀](#python-逐行解讀)。

### 6. 最佳解法步驟

1. left=0、best=0，建立最近位置表。
2. 讀到字元 c，若有舊位置，left=max(left,舊位置+1)。
3. 記錄 c 的新位置。
4. 用 right−left+1 更新最大長度。

### 7. 核心不變量：每輪都要保持什麼

在每次處理完右端 `right` 後：

> `[left, right]` 這段連續片段沒有重複字元；`left` 從不倒退；`lastSeen` 保存每個已讀字元的最近位置；`best` 是到目前為止見過的最大合法長度。

若舊位置小於 `left`，它已不在片段內，故不必移動左界。這也是 `max` 不能省略的理由。

### 8. 手動演算

| abba 的 right | 字元 | 舊位置 | left 更新後 | 窗口／best |
| --- | --- | --- | --- | --- |
| 0 | a | 無 | 0 | a／1 |
| 1 | b | 無 | 0 | ab／2 |
| 2 | b | 1 | 2 | b／2 |
| 3 | a | 0 | max(2,1)=2 | ba／2 |

### 9. 完整實作

以下函式可直接拿來做本機練習。提交 LeetCode 時，依編輯器模板保留要求的函式名稱；Python 可放進 `class Solution` 並加上 `self`，其餘演算法相同。

#### TypeScript

```ts
function lengthOfLongestSubstring(s: string): number {
  const lastSeen = new Map<string, number>();
  let left = 0, right = 0, best = 0;
  for (const c of s) {
    const previous = lastSeen.get(c);
    if (previous !== undefined) left = Math.max(left, previous + 1);
    lastSeen.set(c, right);
    best = Math.max(best, right - left + 1);
    right++;
  }
  return best;
}
```

#### Python

```python
def length_of_longest_substring(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = best = 0
    for right, c in enumerate(s):
        if c in last_seen:
            left = max(left, last_seen[c] + 1)
        last_seen[c] = right
        best = max(best, right - left + 1)
    return best
```

#### Python 逐行解讀

先記住四個名字：`right` 是目前讀到的位置，`left` 是目前合法片段的起點；`last_seen` 記每個字元**最近一次**出現的位置，`best` 記到目前為止找到的最長長度。現在考慮的片段就是 `s[left:right + 1]`。

| 程式碼 | 這一行做什麼 |
| --- | --- |
| `def length_of_longest_substring(s: str) -> int:` | 定義函式；`s: str` 表示輸入是字串，`-> int` 表示回傳整數長度。這些是型別註記，不會自行執行驗證。 |
| `last_seen: dict[str, int] = {}` | 建立空字典。key 是字元，value 是該字元最近一次出現的索引。例如讀完 `"ab"` 後，內容是 `{'a': 0, 'b': 1}`。 |
| `left = best = 0` | 同時把兩個變數設為 0。`left` 是目前片段的起點；`best` 是已找到的最長長度。空字串沒有可讀的字元，最後仍會回傳 0。 |
| `for right, c in enumerate(s):` | 從左到右讀每個字元。`enumerate(s)` 每次給一組「索引、字元」；例如 `"ab"` 會依序給 `(0, 'a')`、`(1, 'b')`。`right` 向右前進，`c` 是這一輪新加入的字元。 |
| `if c in last_seen:` | 檢查 `c` 以前是否出現過。曾出現不代表它還在目前片段內，因此下一行仍要比較左界。 |
| `left = max(left, last_seen[c] + 1)` | 若舊 `c` 還在片段內，就把起點移到舊 `c` 的下一格，排除重複；`max` 保證起點不倒退。若舊 `c` 已在片段左邊，則保留原本的 `left`。 |
| `last_seen[c] = right` | 把 `c` 的最近位置更新為這一輪的 `right`，讓後續再遇到 `c` 時能查到最新位置。不論舊位置是否在片段內，都要更新。 |
| `best = max(best, right - left + 1)` | `right - left + 1` 是目前合法片段的長度；和舊紀錄相比，保留較大值。加 1 是因為左右兩端的字元都算在片段內，例如索引 0 到 1 的長度是 2。 |
| `return best` | 所有字元處理完後，回傳曾出現過的最長合法片段長度，而不是片段內容。 |

#### 只看這四行：先排除重複，再計算長度

可以把 `left` 想成目前這段的「入口」。讀到新字元 `c` 時，先問：「以前看過 `c` 嗎？如果看過，舊的 `c` 還在入口右邊嗎？」只有舊的 `c` **仍在目前這段裡**，入口才需要往右移，跳過舊的 `c`。

原本的 `if` 加 `max`，也可以拆成下面較長但意思相同的寫法：

```python
if c in last_seen and last_seen[c] >= left:
    left = last_seen[c] + 1
last_seen[c] = right
best = max(best, right - left + 1)
```

前兩行只決定「這段從哪裡開始」；第三行更新供**未來**查詢的紀錄；第四行才量「現在這段有多長」。`last_seen` 即使保存了窗口外的舊位置，也沒有關係，因為它不會讓 `left` 倒退。

用 `s = "abba"` 完整走一次。索引是 `0:a、1:b、2:b、3:a`；表中的「目前這段」是在這一輪移動 `left` 後，從 `left` 取到 `right`。

| 正在讀 | `if` 查到什麼？ | `left` 怎麼變？ | `last_seen[c] = right` 後 | 目前這段 | `best` |
| --- | --- | --- | --- | --- | ---: |
| `right=0, c='a'` | 沒看過 `a` | 維持 0 | `a → 0` | `"a"`，長度 1 | 1 |
| `right=1, c='b'` | 沒看過 `b` | 維持 0 | `b → 1` | `"ab"`，長度 2 | 2 |
| `right=2, c='b'` | 舊 `b` 在 1，仍在目前這段 | `max(0, 1+1)=2` | `b → 2`，覆蓋舊位置 | `"b"`，長度 1 | 仍是 2 |
| `right=3, c='a'` | 舊 `a` 在 0，已在目前這段外 | `max(2, 0+1)=2` | `a → 3`，覆蓋舊位置 | `"ba"`，長度 2 | 仍是 2 |

最後一輪是關鍵：`if c in last_seen` **會成立**，因為字典確實記得 `a`；但舊 `a` 在索引 0，現在的入口已是 2，所以不需要縮短 `"ba"`。`max` 就是避免把入口退回 1。若退回 1，會把 `"bba"` 錯當成沒有重複的片段。

### 10. 複雜度分析

令 `n` 為迭代的字元數，`u` 為遇過的相異字元數。最佳化版本的右端走 `n` 次，每次平均 `O(1)` 查詢、寫入及更新，所以平均時間 `O(n)`；Map／dict 最多保存 `u` 種字元，額外空間 `O(u)`，且 `u ≤ n`。不能在沒有說明字元集合大小時一律寫空間 `O(1)`。

暴力版在通用字元集合下最差時間 `O(n²)`。TypeScript 暴力版把字串展開成陣列，額外空間 `O(n)`；Python 暴力版每個起點重建的 Set 最多保存 `O(u)` 個字元。最佳版不建立整串陣列。

### 11. 邊界條件與常見錯誤

#### 左界倒退

在 `"abba"` 的最後一個 `a`，舊位置 0 已在目前片段外。若直接寫 `left = previous + 1`，左界會從 2 退到 1，錯把 `"bba"` 當成合法片段。要用 `max`。

#### 漏掉索引 0

TypeScript 不可寫 `if (previous)`，因為合法的上次位置可能是 0；應檢查 `previous !== undefined`。

#### 遇重複就清空整段

`"dvdf"` 遇第二個 `d` 後，仍可保留 `"vd"`，再加入 `f` 得到長度 3 的 `"vdf"`。

#### 混淆片段與子序列

`"pwwkew"` 中 `"pwke"` 不是連續片段，不能把長度 4 當成答案。

#### 長度少算一格

索引從 `left` 到 `right` 都包含在片段中，長度是 `right - left + 1`。

### 12. 為什麼不用其他方法

| 方法 | 時間／空間 | 何時考慮 |
| --- | --- | --- |
| 每個起點重新檢查 | 通用情況最差 `O(n²)`／TypeScript 版 `O(n)` | 輸入小、需要最容易驗證的基準版 |
| Set 與逐格縮窗 | 平均 `O(n)`／`O(u)` | 不需要直接跳到舊位置，偏好只保存目前片段 |
| Map／dict 與直接跳界 | 平均 `O(n)`／`O(u)` | 想清楚表示衝突位置與左界移動 |
| 固定大小位置陣列 | `O(n)`／`O(σ)` | 字元集合小且固定，索引編碼已明確 |

若產品處理任意文字，要先定義 code point 或使用者可見的 grapheme；兩者長度可能不同，不能因官方範例都是英文就忽略產品語意。

### 13. 可執行測試

把本頁 Stage B 的暴力解、完整實作及下列同語言測試依序放進 `solution.ts`／`solution.py`；不要混入 Stage A 的空白模板。TypeScript 使用已有的 `tsx` 執行器執行 `tsx solution.ts`，或先用 TypeScript 編譯器以 ES2020 編譯再執行；Python 使用 `python3 solution.py`。

測試同時驗證兩種解法、所有官方範例、自訂邊界與輸入不被修改。這題只回傳一個數字，直接比較即可。

#### TypeScript

```ts
const cases: { args: [string]; expected: number }[] = [
  {"args": ["abcabcbb"], "expected": 3},
  {"args": ["bbbbb"], "expected": 1},
  {"args": ["pwwkew"], "expected": 3},
  {"args": [""], "expected": 0},
  {"args": ["abba"], "expected": 2},
  {"args": ["dvdf"], "expected": 3},
  {"args": ["a b!a"], "expected": 4},
  {"args": ["aA"], "expected": 2},
  {"args": ["abccdef"], "expected": 4},
  {"args": ["😀a😀b"], "expected": 3}
];
for (const solve of [lengthOfLongestSubstringBrute, lengthOfLongestSubstring]) {
  for (const { args, expected } of cases) {
    const before = JSON.stringify(args);
    const actual = solve(...args);
    if (actual !== expected) {
      throw new Error(JSON.stringify({ args, expected, actual }));
    }
    if (JSON.stringify(args) !== before) throw new Error('輸入被修改');
  }
}
console.log('3: both implementations passed ' + cases.length + ' cases');
```

#### Python

```python
cases = [
    ("abcabcbb", 3), ("bbbbb", 1), ("pwwkew", 3),
    ("", 0), ("abba", 2), ("dvdf", 3),
    ("a b!a", 4), ("aA", 2), ("abccdef", 4),
    ("😀a😀b", 3),
]
for solve in (length_of_longest_substring_brute, length_of_longest_substring):
    for s, expected in cases:
        before = s
        actual = solve(s)
        assert actual == expected, (s, actual, expected)
        assert s == before, '輸入被修改'
print('3: both implementations passed', len(cases), 'cases')
```

面試口述模板：

> 暴力解從每個起點重新檢查，通用情況最差 `O(n²)`。我需要保留仍有效的連續片段，所以用左右邊界表示窗口，Map／dict 記字元最近位置。新字元若已在窗口內，就把左界推到舊位置後一格；左界不能倒退。右端只走一次，平均時間 `O(n)`、額外空間 `O(u)`。

---

## Stage C｜解題後：遷移到 Production（50–60 分鐘）

### 1. 【這個資料結構／演算法是為了解決什麼問題？】

**回答：** 當資料必須保持連續，而你又不想每換一個起點就重新檢查整段時，可以保留仍有效的部分，只移走造成衝突的左側資料。

例如事件種類依序是 `A, B, B, C`。從頭重找會重查 `B, C`；保留窗口時，讀到第二個 `B` 只把左端移到第一個 `B` 後面，接著可得到 `B, C`。Map 保存每種事件最近出現的位置；滑動窗口的移動規則則負責維持「目前這段無重複」。

原本在可變種類的資料上可能反覆檢查 `O(n²)` 次，現在每筆向右讀一次，平均 `O(n)`。代價是最多保存 `u` 種資料的最近位置，需 `O(u)` 額外空間；事件種類很少時，實際改善也可能有限。

### 2. 【現實工作中哪裡會遇到？可以用這個題型去改善什麼？】

#### 情境 A：產品分析中的連續互動

- **原本麻煩在哪？** 分析器從每筆事件重新往後掃，找「沒有重複事件種類的最長連續片段」，批次大時會重查相同事件。
- **怎麼套用本題？** 題目的字元對應 `event.type`，連續子字串對應依時間排列的連續事件；保存每種 type 的最近位置，更新合法片段的左界。
- **做到哪裡就不夠？** 這算的是相鄰事件的種類多樣性，不是事件去重；亂序事件、跨裝置合併、時間區間規則都要先由資料管線定義。

#### 情境 B：連續頁面導覽模式

- **原本麻煩在哪？** 想找一段不重複頁面的最長連續導覽，每換一個起點就重新檢查頁面 ID。
- **怎麼套用本題？** 字元改成標準化的 page ID，右端逐筆加入瀏覽紀錄；重訪頁面時只移到上次該頁面之後。
- **做到哪裡就不夠？** 若需求是「30 分鐘內的 session」，還要依時間切分；若同一頁有多個 URL，需先定義 ID 正規化，否則同頁可能被當成不同頁。

### 工程情境：單一 session 的連續互動分析

以下展開情境 A：離線 UX 分析器處理**單一使用者、單一已定義 session** 的事件種類序列，回傳「沒有重複種類的最長連續互動」長度。上游先依時間與穩定的次序欄位排序；同一批資料的順序固定，才能重現結果。此函式把 type 字串按精確相等判定，不負責跨使用者合併或去重。

### 常見直覺寫法

```ts
function uniqueEventSpanBefore(types: readonly string[]): number {
  let best = 0;
  for (let i = 0; i < types.length; i++) {
    const seen = new Set<string>();
    for (let j = i; j < types.length && !seen.has(types[j]); j++) {
      seen.add(types[j]); best = Math.max(best, j - i + 1);
    }
  }
  return best;
}
```

### 潛在問題與觸發門檻

當 n 大、不同事件類型也多，逐起點重掃可能接近平方；若類型只有十種，原版每起點很快遇重複，應用 O(n·min(n,σ)) 分析實際成本。

例如 10,000 筆中大多數 type 都不同，內層檢查次數可能接近 `10,000 × 10,001 / 2`，約五千萬次。這是最壞情境的比較次數推算，並非毫秒實測；應量測批次規模、類型數量與分析頻率。

### 套用本題技巧

對應關係是「字元 → event type」、「字元最近位置 → 這種事件在序列中的最近 index」。每輪結束後，`[left, right]` 的 event type 沒有重複，且左界不倒退。若需求改為「不重複 event ID」，而每個 ID 原本就唯一，這個指標通常沒有分析價值，不能機械地換 key。

### Production 風格優化

工程例子以 TypeScript 展示資料契約；演算法本身的雙語版本與測試見 Stage B。

```ts
function uniqueEventSpan(types: readonly string[]): number {
  const last = new Map<string, number>();
  let left = 0, best = 0;
  for (let right = 0; right < types.length; right++) {
    const prev = last.get(types[right]);
    if (prev !== undefined) left = Math.max(left, prev + 1);
    last.set(types[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

### 優化前後

| 面向 | 逐起點重查 | 最近位置 Map |
| --- | --- | --- |
| 時間 | 通用情況最差 `O(n²)`；固定 `σ` 種時為 `O(n × min(n, σ))` | 平均 `O(n)` |
| 額外空間 | 每個起點的 Set 最多 `O(u)` | Map 最多 `O(u)` |
| 事件順序 | 依傳入順序 | 相同，不排序 |
| 輸入修改 | 不修改 | 不修改 |
| 回傳語意 | 最長連續無重複 type 的長度 | 相同 |

改善的是重複檢查次數；實際耗時仍須用真實資料量測。

### 使用界線與代價

- 批次小、類型少、低頻執行時，原版容易檢查，也可能足夠快。
- Map 會保留曾遇過的類型；無限流或開放式 type 欄位需要記憶體策略。若只需當前窗口，可用移出時刪除的 Set 版本。
- 此函式只接受已排序且已切分 session 的 type 陣列；若重算跨 session 的資料，連續性的定義會改變。
- 找到長度並不代表能直接解釋使用者行為。事件遺漏、重送及分類版本不同，都會影響指標意義；應在資料進入分析器前處理。

### Code Review 說法

> 目前每換一個起點都會重新掃描事件；當單一 session 有很多不同 type 時，檢查次數可能接近平方。可以保存各 type 最近位置，遇重複時只把左界推到衝突後一格，維持原事件順序。建議用 `A, B, B, A` 測試左界不倒退，並以實際批次量測是否值得增加 Map。

### 變形題

1. 允許每種字元最多兩次，要多保存什麼？
2. 改回傳窗口本身，如何保存最優起點而不反覆切片？
3. 輸入是無限事件流，Map 的清理策略是什麼？

### 一分鐘複習卡

| 問題 | 回想要點 |
| --- | --- |
| 怎麼想到滑動窗口與 Map／dict？ | 要保留連續且無重複的片段；每次只需處理新字元，用最近位置決定左界移到哪裡 |
| 暴力解 | 每個起點重建 Set，向右檢查到重複 |
| 暴力瓶頸 | 換起點後重查大量相同字元 |
| 最佳化 | 右端逐字前進；遇重複時只把左端移到舊位置後面 |
| 每輪都要保持什麼？ | 目前窗口無重複、左界不倒退；這就是 invariant |
| 時間 | 平均 `O(n)` |
| 空間 | `O(u)`，`u` 是不同字元數 |
| 常見錯誤 | 左界倒退、漏掉索引 0、清空整窗 |
| Production | 找最長連續無重複事件種類的互動；先定義排序與 session |

完成後回填：實際練習日期＿＿；TypeScript／Python 測試＿＿；能否閉卷解釋＿＿；下次要重寫的部分＿＿。

---

## 相關連結

- [Two Sum](/docs/algorithms/leetcode/f0001-0100/l0001-two-sum)
- [一個月 LeetCode 預習索引](/docs/career-blueprint/leetcode-month-01)
