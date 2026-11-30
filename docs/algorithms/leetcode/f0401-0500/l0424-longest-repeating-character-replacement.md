---
title: "[0424] Longest Repeating Character Replacement"
sidebar_label: "[0424] Longest Repeating Character Replacement"
description: "LeetCode 0424 Longest Repeating Character Replacement 三階段刷題筆記：先獨立讀題，再推導滑動窗口，最後遷移到工程情境。"
tags:
  - LeetCode
  - Medium
  - String
  - Interview
keywords: ["0424", "Longest Repeating Character Replacement", "LeetCode", "TypeScript", "Python", "字串題", "面試刷題"]
---

# [0424] Longest Repeating Character Replacement

> 題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)<br />
> 官方題目：[LeetCode 424. Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/description/)<br />
> 一個月預習索引：[2026-10-08（W05）](/docs/career-blueprint/leetcode-month-01)

請先計時、口述題意，再寫自己的版本。完成 Stage A 後才展開提示與 Stage B。

## Stage A｜解題前：先獨立完成（0–25 分鐘）

### 1. 題目基本資料

| 項目 | 內容 |
| --- | --- |
| 題號 | 0424 |
| 題名 | Longest Repeating Character Replacement |
| 難度 | Medium |
| 題目大類 | String |
| 官方題目 | [LeetCode：Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/description/) |
| 本次整理日期 | 2026-09-08；實際練習日期：＿＿＿＿ |
| 建議限時 | 第一次作答 20 分鐘，口述 5 分鐘 |

### 2. 白話題意

給你一個大寫英文字串 `s`，最多可以改掉 `k` 個位置上的字母。找出 **最長的一段連續文字**，使它經過允許的修改後能全部變成同一個字母；只回傳長度，不必回傳或真的改寫字串。

### 3. Input / Output 契約

`s` 只含大寫英文字母；`k` 是可替換位置數上限，不必用完。可把選中的字母改成任意其他大寫英文字母。

#### TypeScript

```ts
function characterReplacement(s: string, k: number): number;
```

#### Python

```python
def character_replacement(s: str, k: int) -> int: ...
```

| 項目 | 契約 |
| --- | --- |
| `s` | 非空、只含 `A–Z` 的字串 |
| `k` | 最多可修改的位置數，非負且不超過 `s.length` |
| 回傳值 | 可變成單一字母的最長連續片段長度 |
| 是否需用滿 `k` | 不必 |
| 是否修改輸入 | 本文實作不修改 `s` |

### 4. 官方範例拆解

#### 範例一

`s = "ABAB"`、`k = 2`，輸出 `4`：把兩個 `A` 改成 `B`，或把兩個 `B` 改成 `A`，整段長度為 4。

#### 範例二

`s = "AABABBA"`、`k = 1`，輸出 `4`：其中 `"BABB"` 這段可把 `A` 改為 `B`，得到四個連續的 `B`。

### 5. 限制條件

- `1 <= s.length <= 10^5`
- `s` 只含大寫英文字母。
- `0 <= k <= s.length`

先估算：用最大輸入規模代入你的比較次數，會做幾次工作？下列 Stage A 只記條件，解法方向留到後面。

### 6. 客觀關鍵字與線索

- 「連續」
- 「最多 `k` 個替換」
- 「全部變相同」
- 「固定 26 個大寫字母」

### 7. 面試確認問題

| 可以確認的問題 | 本題答案 |
| --- | --- |
| 替換是改字母還是刪除位置？ | 改字母，不改片段長度 |
| 必須恰好修改 `k` 個嗎？ | 不必，最多 `k` 個 |
| 要回傳片段或修改後字串嗎？ | 不用，只回傳長度 |
| 可用小寫或其他字元嗎？ | 不會，官方限定 `A–Z` |
| 每個位置的修改成本相同嗎？ | 是，每改一個位置算一次 |

### 8. 自訂測資與官方測資

先手算下表，不要直接執行程式確認答案。標為「自訂」的是本筆記另外設計。

| 類別／目的 | 輸入參數（依函式順序） | 預期 |
| --- | --- | --- |
| 官方 1 | `["ABAB", 2]` | `4` |
| 官方 2 | `["AABABBA", 1]` | `4` |
| 自訂：最小 | `["A", 0]` | `1` |
| 自訂：不需修改 | `["AAAA", 0]` | `4` |
| 自訂：不可修改 | `["ABCD", 0]` | `1` |
| 自訂：預算足夠 | `["ABCD", 4]` | `4` |
| 自訂：不可同時改兩端 | `["BAAAB", 1]` | `4` |
| 自訂：需反覆縮窗 | `["ABCDE", 1]` | `2` |

### 9. 第一個直覺

先在自己的筆記中回答：固定一段後，怎樣知道至少要改幾個位置？如何枚舉所有可能片段？找到符合的片段時，如何確定沒有漏掉更長的？

> 我的第一個想法：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿

### 10. 複雜度預估

令 `n = s.length`。第一版會檢查多少個片段？每個片段要數多少字母？額外保存多少資料？

> 我的預估：時間 `O(____)`，空間 `O(____)`。

### 11. 解題計畫

```txt
1. 我要按照什麼順序處理輸入：
2. 每一步如何判定／產生答案：
3. 何時停止，如何確認沒有漏解：
我認為最容易錯的測資與理由：
```

### 12. 第一次閉卷實作

#### TypeScript

```ts
function characterReplacementFirstAttempt(s: string, k: number): number {
  throw new Error("先完成自己的版本");
}
```

#### Python

```python
def character_replacement_first_attempt(s: str, k: int) -> int:
    raise NotImplementedError("先完成自己的版本")
```

| 紀錄 | 內容 |
| --- | --- |
| 花費時間 | ＿＿＿＿ |
| 是否一次通過 | ＿＿＿＿ |
| 錯誤類型 | ＿＿＿＿ |
| 卡住的位置 | ＿＿＿＿ |

<details>
<summary>提示一：從需求再想一步</summary>

固定片段長度減去其中最多的字母次數，代表什麼？

</details>

<details>
<summary>提示二：解法方向</summary>

用頻率陣列維持窗口；需要替換數超過 k 就移左端。

</details>

<details>
<summary>提示三：接近解法</summary>

為了清楚保持窗口合法，每次縮窗重算目前 26 格最大次數；O(26n) 仍是線性。

</details>

---

## Stage B｜解題分析：完成閉卷後再看（25–50 分鐘）

:::warning 先完成第一次作答

以下開始包含解法。若還沒自己嘗試，先停在 A 區。

:::

### 1. 看到這題，怎麼想到要用頻率陣列與滑動窗口？

**先抓住這個想法：** 對一段文字，保留出現最多的字母，修改次數最少；要找最長的合格連續片段，就得知道目前片段各字母的次數。

可以照這個順序想：

1. **題目要我回答什麼？** 最長能在 `k` 次修改內變成同字的連續片段有多長。
2. **最直接怎麼做？** 檢查每個起點、每個終點，數出各字母次數。
3. **哪件事重複？** 起點往右一格或終點往右一格時，大部分字母仍在片段內，卻又重新計數。
4. **該記什麼？** 保存目前片段的 26 種字母次數。對 `"AABA"`，長度 4、最多的 `A` 有 3 個，只需改 1 格。
5. **如何避免枚舉所有起點？** 右邊加入字母後，如果所需修改數超過 `k`，就移走左邊，直到目前片段重新符合預算。

`Set` 只能知道有哪些字母，分不出 `"AAAB"` 只需改 1 格而 `"AABB"` 需改 2 格。計數陣列才保存了判定所需的資訊。

**下次可以怎麼想：** 若一段資料的修正成本可由長度與頻率算出，且縮短不會增加最低修正成本，就可用窗口維持預算。

### 2. 暴力解／最直接的正確解

枚舉起點，逐步右擴並計次數；每次檢查長度−最高次數是否不超過 k，記錄合法最大長度。

#### TypeScript

```ts
function characterReplacementBrute(s: string, k: number): number {
  let best = 0;
  for (let left = 0; left < s.length; left++) {
    const counts = Array<number>(26).fill(0);
    let most = 0;
    for (let right = left; right < s.length; right++) {
      const index = s.charCodeAt(right) - 65;
      most = Math.max(most, ++counts[index]);
      if (right - left + 1 - most <= k) best = Math.max(best, right - left + 1);
    }
  }
  return best;
}
```

#### Python

```python
def character_replacement_brute(s: str, k: int) -> int:
    best = 0
    for left in range(len(s)):
        counts = [0] * 26
        most = 0
        for right in range(left, len(s)):
            index = ord(s[right]) - ord('A')
            counts[index] += 1
            most = max(most, counts[index])
            if right - left + 1 - most <= k:
                best = max(best, right - left + 1)
    return best
```

### 3. 暴力解的瓶頸

`n` 個起點各重新走後綴，最多有 `n(n+1)/2` 個片段。即使每延伸一步只更新一次頻率，仍需 `O(n²)` 時間；固定 26 格計數只用 `O(1)` 額外空間。`n = 100,000` 時約有五十億個片段，無法逐一檢查。

### 4. 從瓶頸推導資料結構／演算法

一段文字需要修改的最少位置數是「片段長度 − 其中最多的字母次數」。右端加入一字時，這個數不會下降；左端移除一字時，這個數不會增加。因此當目前片段超過預算，保留同一起點並繼續加右端也無法變好；左端可以單調向右移，不必回頭。

程式會用 `left`、`right` 表示目前連續片段的兩端，並用 `counts` 記住片段內每種字母的數量。先讓右端加入新字母；若需要替換的數量超過 `k`，就反覆移走左端字母。第 9 節的 Python 實作下方有逐行解釋。

### 5. 為什麼是這個資料結構／方法

| 操作 | 26 格頻率陣列成本 |
| --- | ---: |
| 加入右端字母 | `O(1)` |
| 移除左端字母 | `O(1)` |
| 找目前真正的最高次數 | `O(26)` |

這裡每次重算目前最高次數，讓「縮完後的窗口確實合法」和程式一致。字母集合固定，整體仍是線性時間。

### 6. 最佳解法步驟

1. counts 全零，left=0、best=0。
2. 右端字母次數加一。
3. 當窗口長度−目前最高次數>k，左端次數減一並 left++。
4. 窗口合法後再更新 best。

### 7. 核心不變量：每輪都要保持什麼

每輪 `while` 結束後，`counts` 精確描述 `[left, right]`，而且「窗口長度 − `max(counts)`」不大於 `k`；所以目前窗口 **真的** 能在預算內變成同字。`left` 只右移；被丟棄的較早起點，繼續加右端也不會重新合法。

### 8. 手動演算

| AABABBA，k=1 | 窗口／動作 | 長度−最高次數 | best |
| --- | --- | --- | --- |
| right=0..3 | AABA | 4−3=1 | 4 |
| right=4 | AABAB 超標，移兩次成 BAB | 3−2=1 | 4 |
| right=5 | BABB | 4−3=1 | 4 |
| right=6 | BABBA 超標，移到 BBA | 3−2=1 | 4 |

### 9. 完整實作

以下函式可直接拿來做本機練習。提交 LeetCode 時，依編輯器模板保留要求的函式名稱；Python 可放進 `class Solution` 並加上 `self`，其餘演算法相同。

#### TypeScript

```ts
function characterReplacement(s: string, k: number): number {
  const counts = Array<number>(26).fill(0);
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    counts[s.charCodeAt(right) - 65]++;
    while (right - left + 1 - Math.max(...counts) > k) {
      counts[s.charCodeAt(left) - 65]--;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

#### Python

```python
def character_replacement(s: str, k: int) -> int:
    counts = [0] * 26
    left = best = 0
    for right, c in enumerate(s):
        counts[ord(c) - ord('A')] += 1
        while right - left + 1 - max(counts) > k:
            counts[ord(s[left]) - ord('A')] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
```

#### Python 逐行解釋

這個「窗口」是 `s[left:right + 1]`，也就是目前正在檢查的連續片段。

| 程式碼 | 這行在做什麼 |
| --- | --- |
| `def character_replacement(s: str, k: int) -> int:` | 定義函式：輸入字串與最多可替換次數，回傳最長合法片段的長度。 |
| `counts = [0] * 26` | 建立 26 格計數表，分別記錄目前片段中 `A` 到 `Z` 的出現次數；`counts[0]` 對應 `A`。 |
| `left = best = 0` | `left` 是目前片段的起點，`best` 是已找到的最長合法長度，兩者起初都是 0。 |
| `for right, c in enumerate(s):` | 讓右端從左到右走過字串；`right` 是位置，`c` 是該位置的字母。 |
| `counts[ord(c) - ord('A')] += 1` | 把右端新字母加入計數。`ord(c) - ord('A')` 把 `A` 對應到索引 0、`B` 對應到索引 1，依此類推。 |
| `while right - left + 1 - max(counts) > k:` | 若目前片段至少要替換的字母數超過 `k`，就持續縮短片段；可能需要縮不只一次，所以用 `while`。 |
| `counts[ord(s[left]) - ord('A')] -= 1` | 從計數表扣掉即將離開片段的左端字母。 |
| `left += 1` | 左端往右移一格；扣掉字母後，`counts` 仍準確描述新的片段。 |
| `best = max(best, right - left + 1)` | 離開 `while` 後片段已符合預算，拿它的長度更新最長紀錄。 |
| `return best` | 所有右端位置都檢查完後，回傳最長長度。 |

`while` 的判斷式可以拆成三部分：

```text
right - left + 1             目前片段長度
max(counts)                  片段中出現最多次的字母數量
片段長度 - max(counts)        把其他字母全改成該字母，至少需替換幾個位置
```

例如目前片段是 `"AABA"`：長度是 4，`A` 出現 3 次，所以只需把 `B` 改掉，最少替換 `4 - 3 = 1` 個位置。若 `k = 0`，這段超過預算，程式便持續移動 `left`，直到片段重新合法。

**每輪要保持什麼：** 更新 `best` 時，`counts` 必須準確表示 `[left, right]`，而且目前片段最多只需替換 `k` 個字母。左右兩端各最多走過字串一次；每次 `max(counts)` 掃固定 26 格，所以時間是 `O(26n) = O(n)`，額外空間是 `O(26) = O(1)`。

### 10. 複雜度分析

右端前進 `n` 次，左端最多前進 `n` 次；每次判定掃固定 26 格，所以總時間 `O(26n) = O(n)`，額外空間 `O(26) = O(1)`。暴力解是 `O(n²)` 時間、`O(1)` 空間。若字母集合大小改為 `σ`，重算最高值會是 `O(σn)`，不能再直接把 26 視為常數。

### 11. 邊界條件與常見錯誤

- **把相異種類數當修改數：** `"AAAB"` 有兩種字母，卻只需改 1 格。
- **縮窗忘記扣頻率：** `counts` 就不再代表目前窗口。
- **把最多 `k` 次當恰好 `k` 次：** 已全相同的片段也合法。
- **使用歷史最高次數卻宣稱目前窗口合法：** 歷史值可能大於目前窗口真正的最高次數；若要回傳真實片段，應使用精確次數或另立證明。

### 12. 為什麼不用其他方法

舊文採用只增不減的歷史 maxCount，可以以較少常數求最長長度，但中間窗口可能不合法；它需要「只追求可達最大長度」的另一套證明，不能與本頁不變量混用。要回傳真實窗口時，重算精確頻率更容易驗證。固定目標字母逐一跑 26 次窗口也是 O(26n)。

### 13. 可執行測試

把本頁 Stage B 的暴力解、完整實作及下列同語言測試依序放進 `solution.ts`／`solution.py`；不要混入 Stage A 的空白模板。TypeScript 使用已有的 `tsx` 執行器執行 `tsx solution.ts`，或先用 TypeScript 編譯器以 ES2020 編譯再執行；Python 使用 `python3 solution.py`。

測試同時驗證暴力與窗口解法、兩組官方範例及自訂邊界。回傳值是數字，直接比較即可；字串在兩種語言中都不會被函式修改。

#### TypeScript

```ts
const cases: { args: [string, number]; expected: number }[] = [
  {"args": ["ABAB", 2], "expected": 4},
  {"args": ["AABABBA", 1], "expected": 4},
  {"args": ["A", 0], "expected": 1},
  {"args": ["AAAA", 0], "expected": 4},
  {"args": ["ABCD", 0], "expected": 1},
  {"args": ["ABCD", 4], "expected": 4},
  {"args": ["BAAAB", 1], "expected": 4},
  {"args": ["ABCDE", 1], "expected": 2}
];
const normalize = (value: unknown): string => JSON.stringify(value);
for (const solve of [characterReplacementBrute, characterReplacement]) {
  for (const { args, expected } of cases) {
    const before = JSON.stringify(args);
    const actual = solve(...args);
    if (normalize(actual) !== normalize(expected)) {
      throw new Error(JSON.stringify({ args, expected, actual }));
    }
    if (JSON.stringify(args) !== before) throw new Error('輸入被修改');
  }
}
console.log('424: both implementations passed ' + cases.length + ' cases');
```

#### Python

```python
import copy
import json

cases = [
    (("ABAB", 2), 4), (("AABABBA", 1), 4),
    (("A", 0), 1), (("AAAA", 0), 4),
    (("ABCD", 0), 1), (("ABCD", 4), 4),
    (("BAAAB", 1), 4), (("ABCDE", 1), 2),
]
def normalize(value):
    return value

for solve in (character_replacement_brute, character_replacement):
    for args, expected in cases:
        actual = solve(*args)
        assert actual == expected, (args, actual, expected)
print('424: both implementations passed', len(cases), 'cases')
```

面試口述模板：

> 每段要改的最少位置數，是片段長度減去最多的字母次數。暴力解逐段計數要 `O(n²)`；改用 26 格頻率記住目前片段，右端加入後若超過預算就移動左端。每輪更新答案前窗口確實合法，左右端各最多走 `n` 次，時間 `O(n)`、空間 `O(1)`。

---

## Stage C｜解題後：遷移到 Production（50–60 分鐘）

### 1. 【這個資料結構／演算法是為了解決什麼問題？】

**回答：** 不想為了找可容忍少數例外的最長連續段，就把每個片段重數一次、甚至真的改寫資料。

例如狀態序列 `A, A, B, A` 容許一筆異類事件；四筆中 `A` 有三筆，只需把 `B` 視為一筆例外。頻率陣列保存目前段落各類別的數量，滑動窗口決定哪些位置仍在段落內；「長度減去最多次數」才是此題的判定式。用 26 格額外記憶體，換掉反覆列舉片段的成本。這裡只做分析，不會改寫原始事件。

### 2. 【現實工作中哪裡會遇到？可以用這個題型去改善什麼？】

#### 情境 A：日誌品質分析

- **原本麻煩在哪？** 要找一批固定類型事件中「最多 `k` 筆異類」的最長連續段，逐一枚舉起訖位置會隨資料量平方成長。
- **怎麼套用這題？** 字母對應事件類型代碼，替換對應「報表容忍一筆例外」；窗口只計數並產出長度，不修改稽核日誌。
- **做到哪裡就不夠？** 每種異常若有不同嚴重度，就不能只用「異類筆數」衡量；跨裝置資料也不能混成一條序列。

#### 情境 B：前端操作序列摘要

- **原本麻煩在哪？** 每次新增一筆操作都重新掃描歷史，尋找一段大致相同操作類型的最長區間。
- **怎麼套用這題？** 類型代碼對應字母，允許的少數不同操作對應 `k`；每次只更新窗口兩端及計數。
- **做到哪裡就不夠？** 使用者切換或流程重置時需重設資料；若要容忍的是「時間間隔」而非異類筆數，判定式必須改寫。

### 3. 工程遷移情境

固定 `A–Z` 的狀態序列報表，回傳最長長度。這裡的「替換」只代表分析時可容忍一筆不同狀態，不會修改或刪除原始日誌。工程函式額外允許空序列並回傳 0；預算需為非負整數，且不得超過序列長度。

### 4. 常見直覺寫法

```ts
function validateRunInput(sequence: string, budget: number): void {
  if (!/^[A-Z]*$/.test(sequence) || sequence.length > 100000 || !Number.isInteger(budget)
    || budget < 0 || budget > sequence.length) throw new Error('invalid run input');
}
function tolerantRunBefore(sequence: string, budget: number): number {
  validateRunInput(sequence, budget);
  return characterReplacementBrute(sequence, budget);
}
```

### 5. 潛在問題與觸發門檻

長度十萬的事件序列最多有 `100000 × 100001 / 2`，約五十億個片段。這是片段數估算，並非效能實測。線性窗口適合一次批次摘要；若每條事件進來都從頭呼叫，累積成本仍可能平方，應另設計有生命週期的增量狀態。

### 6. 套用本題技巧

把 `s` 映射成狀態代碼序列、`k` 映射成報表容忍的異類筆數。仍以「長度 − 最多類型次數」衡量例外，不把它當成真實更改事件的成本。窗口中的 `counts` 只保存目前段落，既不複製整段也不改寫來源。

### 7. Production 風格優化

工程例子以 TypeScript 展示資料契約；演算法本身的雙語版本與測試見 Stage B。

```ts
function tolerantRun(sequence: string, budget: number): number {
  validateRunInput(sequence, budget);
  return characterReplacement(sequence, budget);
}
```

### 8. 優化前後比較

| 寫法 | 時間 | 額外空間 | 行為 |
| --- | --- | --- | --- |
| 每個起點都檢查後續片段 | `O(n²)` | `O(26)` | 回傳最長長度 |
| 精確頻率窗口 | `O(26n) = O(n)` | `O(26)` | 同樣回傳最長長度 |

前置正規式驗證也需 `O(n)`。沒有額外輸出整段，因契約只求長度；兩版都不修改來源序列。

### 9. 使用界線與代價

- 資料量很小、只執行一次時，暴力版比較容易除錯；先量測再決定是否替換。
- 若狀態類型擴成任意字串，改用 Map 後每輪取最大可能依類型數增加，不能沿用固定 26 格的複雜度。
- 若要回傳真實區間與例外位置，需保存更新最佳長度時的左右界，最後再掃一次該區間。
- 日誌來自不同裝置或排序不可靠時，應先按裝置與時間處理，否則「連續」沒有明確意義。

### 10. Code Review 說法

> 這個摘要只需頻率算例外數，不必枚舉每個起點；建議用精確頻率窗口，保留預算驗證，並避免把歷史 maxCount 的寬鬆窗口當作真實可回傳區間。

### 11. 變形題

1. 指定必須變成 A，公式與狀態怎麼簡化？
2. 每字修改成本不同，最多頻率還是最便宜選擇嗎？
3. 要回傳實際片段與例外位置，應保存哪個時刻的區間？

### 12. 一分鐘複習卡

| 問題 | 回想要點 |
| --- | --- |
| 怎麼想到這個資料結構／方法？ | 若一段資料的修正成本可由長度與頻率算出，且縮短不會增加最低修正成本，就可用窗口維持預算。 |
| 最直接的解法與瓶頸 | 每個起點重新計數，O(n²)。 |
| 最佳化方法 | 頻率陣列與滑動窗口 |
| 每輪都要保持什麼（invariant） | 目前頻率精確，更新 best 前窗口確實符合預算。 |
| 時間／空間 | O(26n)=O(n)，O(26)=O(1)。 |
| 常見錯誤 | 歷史最高值版本不可宣稱每輪合法。 |
| 工作用途與限制 | 容忍少數異類的序列分析；不修改原日誌。 |

完成後回填：實際練習日期＿＿；TypeScript／Python 測試＿＿；能否閉卷解釋＿＿；下次要重寫的部分＿＿。

---

## 相關連結

- [Permutation in String](/docs/algorithms/leetcode/f0501-0600/l0567-permutation-in-string)
- [Longest Substring Without Repeating Characters](/docs/algorithms/leetcode/f0001-0100/l0003-longest-substring-without-repeating-characters)
- [一個月 LeetCode 預習索引](/docs/career-blueprint/leetcode-month-01)
