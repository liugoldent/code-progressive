---
title: "[0567] Permutation in String"
sidebar_label: "[0567] Permutation in String"
description: "LeetCode 0567 Permutation in String 三階段刷題筆記：先獨立讀題，再推導固定長度窗口，最後連結到工程中的連續事件比對。"
tags:
  - LeetCode
  - Medium
  - String
  - Interview
keywords: ["0567", "Permutation in String", "LeetCode", "TypeScript", "Python", "字串題", "面試刷題"]
---

# [0567] Permutation in String

> 題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)<br />
> 官方題目：[LeetCode 567. Permutation in String](https://leetcode.com/problems/permutation-in-string/description/)<br />
> 一個月預習索引：[2026-10-12（W06）](/docs/career-blueprint/leetcode-month-01)

## Stage A｜解題前：先獨立完成（0–25 分鐘）

請先計時，自己讀題、手算範例並寫出第一版。這一段不提示要選哪種資料結構。

### 1. 題目基本資料

| 項目 | 內容 |
| --- | --- |
| 題號 | 0567 |
| 題名 | Permutation in String |
| 難度 | Medium |
| 題目大類 | String |
| 官方題目 | [LeetCode：Permutation in String](https://leetcode.com/problems/permutation-in-string/description/) |
| 本次整理日期 | 2026-10-06；實際練習日期：＿＿＿＿ |
| 建議限時 | 第一次作答 20 分鐘，口述 5 分鐘 |

### 2. 白話題意

給兩個字串 `s1`、`s2`。如果能在 `s2` 中找到一段 **連續** 文字，剛好包含 `s1` 的所有字母，而且每種字母的數量相同，就回傳 `true`；否則回傳 `false`。那一段裡的排列順序可以和 `s1` 不同。

### 3. Input / Output 契約

```ts
function checkInclusion(s1: string, s2: string): boolean;
```

Python：

```python
def check_inclusion(s1: str, s2: str) -> bool:
    ...
```

| 項目 | 契約 |
| --- | --- |
| `s1`、`s2` | 非空、只含小寫英文字母的字串 |
| 回傳值 | `s2` 是否含有 `s1` 某種排列組成的連續子字串 |
| 比對長度 | 該子字串必須和 `s1` 等長 |
| 字母重複 | 重複次數必須吻合，例如兩個 `a` 不能只找到一個 |
| 是否修改輸入 | 本文實作不修改字串 |

### 4. 官方範例拆解

#### 範例一

```text
輸入：s1 = "ab", s2 = "eidbaooo"
輸出：true
```

`s2` 中的連續片段 `"ba"`，使用的字母恰好是 `s1` 的 `a` 和 `b`，所以答案為 `true`。

#### 範例二

```text
輸入：s1 = "ab", s2 = "eidboaoo"
輸出：false
```

雖然 `s2` 含有 `a` 和 `b`，但沒有一段長度為 2 的連續片段同時包含這兩個字母。

### 5. 限制條件

- `1 <= s1.length, s2.length <= 10^4`
- `s1` 與 `s2` 只含小寫英文字母。

先估算：若 `s2` 有一萬個位置，每個位置都重新產生、檢查候選片段，最多會做多少工作？

### 6. 客觀關鍵字與線索

- 「某種排列」：順序可以改，字母種類和數量不能改。
- 「子字串」：要連續，不能跳過中間字母。
- 「是否存在」：找到一段就能回傳。
- 「小寫英文字母」：字母範圍已固定。

先只記下題目給的條件；如何利用它們留到 Stage B。

### 7. 面試確認問題

| 可以確認的問題 | 本題答案 |
| --- | --- |
| 是子字串還是子序列？ | 子字串，必須連續 |
| 要回傳位置嗎？ | 不用，只回傳布林值 |
| 大小寫或其他字元會出現嗎？ | 不會，官方限定小寫英文字母 |
| `s1` 比 `s2` 長怎麼辦？ | 不可能找到等長的片段，回傳 `false` |
| `s1` 能有重複字母嗎？ | 可以，須保留出現次數 |

### 8. 自訂測資

先自己預測答案，再看右欄。

| 類型 | `s1` | `s2` | 預期 |
| --- | --- | --- | --- |
| 官方一 | `"ab"` | `"eidbaooo"` | `true` |
| 官方二 | `"ab"` | `"eidboaoo"` | `false` |
| 最小長度 | `"a"` | `"a"` | `true` |
| 模式較長 | `"abc"` | `"ab"` | `false` |
| 重複字母 | `"aab"` | `"zzaba"` | `true` |
| 次數不符 | `"aab"` | `"zzabb"` | `false` |
| 最後一段才符合 | `"abc"` | `"zzcba"` | `true` |
| 字母都出現但不連續 | `"ab"` | `"axxb"` | `false` |

### 9. 第一個直覺

先回答：最直觀如何檢查 `s2` 的每一段候選？如何判斷兩段字是否只是順序不同？若有重複字母，你的判斷還正確嗎？

> 我的第一個想法：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿

### 10. 複雜度預估

令 `m = s1.length`、`n = s2.length`。第一版會檢查幾段？每段需做多少事？額外保存多少資料？

> 我的預估：時間 `O(____)`，空間 `O(____)`。

### 11. 解題計畫

```text
1. 我要逐一檢查哪些候選：
2. 怎麼判定某個候選符合：
3. 找到後如何停止：
4. 最可能漏掉的邊界：
```

### 12. 第一次閉卷實作

不要代填作答結果，完成後保留原稿。

```ts
function checkInclusionFirstAttempt(s1: string, s2: string): boolean {
  throw new Error("先完成自己的版本");
}
```

Python：

```python
def check_inclusion_first_attempt(s1: str, s2: str) -> bool:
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
<summary>提示一：重看需求</summary>

候選片段的長度會變嗎？如果 `s1` 有兩個 `a`，候選需要幾個 `a`？

</details>

<details>
<summary>提示二：思考重複工作</summary>

相鄰兩個等長片段，多數字母沒有變。從前一段移到下一段時，真正離開與進來的各是什麼？

</details>

<details>
<summary>提示三：接近解法</summary>

保存 `s1` 和目前等長片段的 26 種字母次數；右移一格時只減少左端、增加新右端，再比較兩組次數。

</details>

---

## Stage B｜解題分析：完成閉卷後再看（25–50 分鐘）

:::warning 先完成第一次作答

以下開始包含解法。若還沒自己嘗試，先停在 A 區。

:::

### 1. 看到這題，怎麼想到要用頻率陣列與固定長度窗口？

**先抓住這個想法：** 題目容許改變順序，卻要求每個字母的數量相同；因此要比較的是「每種字母各有幾個」。候選永遠和 `s1` 等長，只要逐段檢查這個長度。

可以照這個順序推導：

1. **題目要我回答什麼？** `s2` 有沒有一段連續文字，字母數量和 `s1` 一樣。
2. **最直接怎麼做？** 枚舉每個等長片段，每次重新數字母。
3. **哪件事重複？** 相鄰片段共用 `m - 1` 個字，卻被整段重數。
4. **該記什麼？** 記住上一段的各字母次數；右移時只更新離開和進來的字母。
5. **為何用陣列？** 官方限定 `a` 到 `z`，用 26 格直接對應字母，更新單格是 `O(1)`。

例如 `s1 = "ab"`、`s2 = "eidbaooo"`，走到片段 `"db"` 時，下一段 `"ba"` 只需移除 `d`、加入 `a`；此時 `a:1, b:1` 和目標相同。

`Set` 只存「出現過沒」，會把 `"aab"` 和 `"abb"` 都看成 `{a,b}`，資訊不夠；排序每段也能比較，但會重做排列工作。

**下次可以怎麼想：** 要找固定長度的連續片段，且判斷只和片段內各類數量有關時，先想相鄰片段有什麼可沿用，再選保存次數的容器。

### 2. 暴力解

每個候選片段都重新數一次 26 種字母，再與 `s1` 比較；這是容易驗證的基準版本。

```ts
function checkInclusionBruteForce(s1: string, s2: string): boolean {
  const m = s1.length;
  if (m > s2.length) return false;
  const target = Array<number>(26).fill(0);
  for (const letter of s1) target[letter.charCodeAt(0) - 97] += 1;

  for (let start = 0; start + m <= s2.length; start += 1) {
    const candidate = Array<number>(26).fill(0);
    for (let offset = 0; offset < m; offset += 1) {
      candidate[s2.charCodeAt(start + offset) - 97] += 1;
    }
    if (candidate.every((count, index) => count === target[index])) return true;
  }
  return false;
}
```

Python：

```python
def check_inclusion_brute_force(s1: str, s2: str) -> bool:
    m = len(s1)
    if m > len(s2):
        return False
    target = [0] * 26
    for letter in s1:
        target[ord(letter) - ord('a')] += 1

    for start in range(len(s2) - m + 1):
        candidate = [0] * 26
        for letter in s2[start:start + m]:
            candidate[ord(letter) - ord('a')] += 1
        if candidate == target:
            return True
    return False
```

### 3. 暴力解的瓶頸

最多有 `n - m + 1` 個候選；每個候選重新讀 `m` 個字，雖然只差左右各一個字，仍從頭計數。時間為 `O(m + (n - m + 1)(m + 26))`，常寫作 `O(nm)`；暫存 26 格是 `O(1)` 額外空間。Python 的切片還會複製長度 `m` 的字串，但不改變此量級。

### 4. 從瓶頸推導資料結構／演算法

把目前片段想成一個固定長度的框。從 `"eidb"` 移到 `"idba"`，只少了 `e`，多了 `a`；其餘字母次數不變。保存框內頻率，就能以兩次單格更新取代整段重數。

### 5. 為什麼是頻率陣列與固定長度窗口

| 需要的操作 | 26 格陣列的成本 |
| --- | ---: |
| 加入右端字母 | `O(1)` |
| 移除左端字母 | `O(1)` |
| 比對整組字母次數 | `O(26)` |

字母集合固定，`O(26)` 是固定成本。若字元可能是任意 Unicode，不能直接用這個 26 格索引，應改用 Map／dict 並重新分析相異字元數。

### 6. 最佳解法步驟

1. 若 `m > n`，直接回傳 `false`。
2. 分別統計 `s1` 與 `s2` 前 `m` 個字的頻率。
3. 先比較第一個窗口，符合就回傳 `true`。
4. 右移一格：扣掉舊左端，加入新右端，再比較頻率。
5. 所有長度 `m` 的窗口都走過而未符合，回傳 `false`。

### 7. 核心不變量

每次比較之前，`window` 的第 `i` 格 **精確等於目前這段連續 `m` 個字裡第 `i` 種字母的數量**。因為長度相同，26 格全等當且僅當目前片段是 `s1` 的某種排列。

### 8. 手動演算

`s1 = "ab"`，`s2 = "eidbaooo"`，`m = 2`：

| 片段 | 從前一段移除／加入 | 主要次數 | 與目標相同？ |
| --- | --- | --- | --- |
| `ei` | 初始化 | `e:1, i:1` | 否 |
| `id` | `e`／`d` | `i:1, d:1` | 否 |
| `db` | `i`／`b` | `d:1, b:1` | 否 |
| `ba` | `d`／`a` | `b:1, a:1` | 是，回傳 `true` |

### 9. 完整實作

#### TypeScript

```ts
function checkInclusion(s1: string, s2: string): boolean {
  const length = s1.length;
  if (length > s2.length) return false;

  const target = Array<number>(26).fill(0);
  const window = Array<number>(26).fill(0);
  const indexOf = (text: string, index: number): number => text.charCodeAt(index) - 97;

  for (let index = 0; index < length; index += 1) {
    target[indexOf(s1, index)] += 1;
    window[indexOf(s2, index)] += 1;
  }

  const matches = (): boolean =>
    window.every((count, index) => count === target[index]);
  if (matches()) return true;

  for (let right = length; right < s2.length; right += 1) {
    window[indexOf(s2, right - length)] -= 1;
    window[indexOf(s2, right)] += 1;
    if (matches()) return true;
  }
  return false;
}
```

#### Python

```python
def check_inclusion(s1: str, s2: str) -> bool:
    length = len(s1)
    if length > len(s2):
        return False

    target = [0] * 26
    window = [0] * 26
    for index in range(length):
        target[ord(s1[index]) - ord('a')] += 1
        window[ord(s2[index]) - ord('a')] += 1

    if window == target:
        return True
    for right in range(length, len(s2)):
        window[ord(s2[right - length]) - ord('a')] -= 1
        window[ord(s2[right]) - ord('a')] += 1
        if window == target:
            return True
    return False
```

#### Python 逐行解釋

這段程式要找的是：`s2` 裡有沒有一段 **連續、長度與 `s1` 相同** 的文字，且每種字母的出現次數都與 `s1` 相同。`target` 記錄 `s1` 的次數，`window` 記錄目前正在檢查的那段 `s2`。

| 程式碼 | 這行在做什麼 |
| --- | --- |
| `def check_inclusion(s1: str, s2: str) -> bool:` | 定義函式：輸入兩個字串，找到符合條件的連續片段就回傳 `True`，否則回傳 `False`。 |
| `length = len(s1)` | 記住 `s1` 的長度；每次要檢查的 `s2` 片段都必須有這個長度。 |
| `if length > len(s2):` | 若 `s1` 比整個 `s2` 還長，`s2` 不可能有等長片段。 |
| `return False` | 在上述情況下直接結束，不必建立計數表。 |
| `target = [0] * 26` | 建立 26 格計數表，保存 `s1` 中 `a` 到 `z` 各出現幾次；之後不再修改。 |
| `window = [0] * 26` | 建立另一個 26 格計數表，保存目前 `s2` 片段中各字母的次數。 |
| `for index in range(length):` | 同時走過 `s1` 全部字母，以及 `s2` 的第一段、長度為 `length` 的文字。 |
| `target[ord(s1[index]) - ord('a')] += 1` | 把 `s1` 目前字母加入 `target`。`ord(字母) - ord('a')` 讓 `a` 對應索引 0、`b` 對應索引 1，依此類推。 |
| `window[ord(s2[index]) - ord('a')] += 1` | 把 `s2` 第一段中的目前字母加入 `window`。 |
| `if window == target:` | 先比較 `s2` 的第一段。兩個計數表全相同，表示字母種類與各自次數都相同，順序可以不同。 |
| `return True` | 第一段符合，就立即結束。若 `s1`、`s2` 等長，這一步尤其重要，因為後面的滑動迴圈不會執行。 |
| `for right in range(length, len(s2)):` | 從第一段後面的字母開始，逐一把新字母當作下一段的右端。 |
| `window[ord(s2[right - length]) - ord('a')] -= 1` | 移除上一段的左端字母：右端現在是 `right`，新片段的左端是 `right - length + 1`，所以離開的是 `right - length`。 |
| `window[ord(s2[right]) - ord('a')] += 1` | 加入新右端的字母。這兩次更新後，`window` 才精確表示新的等長片段。 |
| `if window == target:` | 檢查新片段的每種字母數量是否都與 `s1` 相同。 |
| `return True` | 找到符合的片段，立即結束。 |
| `return False` | 第一段與所有右移後的片段都不符合，才回傳 `False`。 |

例如 `s1 = "ab"`、`s2 = "eidbaooo"`，`length = 2`。初始化時 `window` 代表 `"ei"`。第一次右移時 `right = 2`，扣掉 `s2[0]` 的 `e`，加入 `s2[2]` 的 `d`，`window` 就改為代表 `"id"`。繼續右移到 `"ba"` 時，`window` 與 `target` 都是 `a:1, b:1`，因此回傳 `True`。

**每輪要保持什麼：** 每次比較前，`window` 都必須準確記錄目前這段連續 `length` 個字母的次數。只比較 `s1` 與目前片段的原始字串是否相等不夠，因為 `"ab"` 與 `"ba"` 雖然順序不同，仍是合法的排列；比較 26 格次數才能同時顧到重複字母。初始化需 `O(length)`；每次右移更新兩格並比較固定 26 格，所以整體時間 `O(len(s1) + 26 × len(s2))`，在固定小寫字母集合下是 `O(len(s1) + len(s2))`，額外空間是 `O(1)`。

LeetCode Python 提交時，依平台模板把方法放進 `class Solution` 並命名 `checkInclusion(self, s1, s2)`；此處用獨立函式方便本機練習。

### 10. 複雜度分析

令 `m = len(s1)`、`n = len(s2)`。初始化 `O(m)`；最多比較 `n - m + 1` 次，每次檢查固定 26 格，因此時間 `O(m + 26(n - m + 1))`，在固定小寫字母集合下為 `O(m + n)`。兩個 26 格陣列需 `O(26) = O(1)` 額外空間。這裡沒有列出可能更複雜的「維護符合格數」技巧，因為固定 26 格掃描已經夠清楚且是線性。

### 11. 邊界條件與常見錯誤

- **忘記比較第一段：** 若 `s1 = "ab"`、`s2 = "ba"`，滑動迴圈不會執行，但答案應為 `true`。
- **只用 Set：** `"aab"` 與 `"abb"` 的字母種類相同，次數不同。
- **把子字串當子序列：** `"axxb"` 含 `a`、`b`，卻沒有連續的 `"ab"` 或 `"ba"`。
- **右移時忘記扣左端：** 頻率會累積成整個前綴，而不是目前片段。
- **長度不足還切片：** `m > n` 時立刻回傳 `false`。

### 12. 為什麼不用其他方法

| 方法 | 時間 | 取捨 |
| --- | --- | --- |
| 每段重新計數 | `O(nm)` | 容易寫與驗證，規模小時足夠 |
| 每段排序後比較 | `O(nm log m)` | 能判定排列，但重做排序 |
| 固定長度窗口＋26 格計數 | `O(m + n)` | 只更新變動的兩個字母，適合本題 |
| 維護 26 格中的不符格數 | `O(m + n)` | 每次比對可降為 `O(1)`，但更新邏輯較複雜；固定 26 格時收益有限 |

若需求改成「找最短、但長度不固定的片段」，窗口長度及判定條件都會改變，不能照搬本題的固定長度流程。

### 13. 測試

把本節測試與 Stage B 同語言的兩個函式放在同一檔執行。除了官方兩例，還檢查重複字母、最後一段、最小長度、輸入較短與連續性。

#### TypeScript

```ts
const cases: [string, string, boolean][] = [
  ["ab", "eidbaooo", true], ["ab", "eidboaoo", false],
  ["a", "a", true], ["abc", "ab", false],
  ["aab", "zzaba", true], ["aab", "zzabb", false],
  ["abc", "zzcba", true], ["ab", "axxb", false],
  ["ab", "ba", true], ["aaa", "aaaa", true],
];
for (const solve of [checkInclusionBruteForce, checkInclusion]) {
  for (const [s1, s2, expected] of cases) {
    if (solve(s1, s2) !== expected) {
      throw new Error(`Incorrect: ${JSON.stringify({ s1, s2, expected })}`);
    }
  }
}
console.log("Permutation in String: both implementations passed");
```

#### Python

```python
def test_check_inclusion() -> None:
    cases = [
        ("ab", "eidbaooo", True), ("ab", "eidboaoo", False),
        ("a", "a", True), ("abc", "ab", False),
        ("aab", "zzaba", True), ("aab", "zzabb", False),
        ("abc", "zzcba", True), ("ab", "axxb", False),
        ("ab", "ba", True), ("aaa", "aaaa", True),
    ]
    for solve in (check_inclusion_brute_force, check_inclusion):
        for s1, s2, expected in cases:
            assert solve(s1, s2) is expected, (s1, s2, expected)


test_check_inclusion()
print("Permutation in String: both implementations passed")
```

面試口述模板：

> 排列只改順序，不改每種字母的數量。先從每段重新計數的 `O(nm)` 做法出發，發現相鄰等長片段只換掉左右各一字，因此保存 26 格頻率，移動時做兩次更新，再比對目標頻率。固定字母集合下總時間 `O(m+n)`、空間 `O(1)`。

---

## Stage C｜解題後：遷移到 Production（50–60 分鐘）

### 1. 【這個資料結構／演算法是為了解決什麼問題？】

**回答：** 當你要反覆檢查一串資料裡「連續的每 `m` 筆是否剛好包含某些類別與次數」，不想每換一個起點就重新數完 `m` 筆。

例如期待事件類型 `A, A, B`，目前三筆是 `A, B, A`，順序不同但計數相同。向右移一筆時，只扣離開的事件、加進入的事件。頻率陣列 **保存各類別數量**；固定長度窗口 **決定哪些事件屬於目前片段**。代價是額外保存類別計數，且比對 26 格仍有固定成本。

### 2. 【現實工作中哪裡會遇到？可以用這個題型去改善什麼？】

#### 情境 A：單一裝置的連續事件稽核

- **原本麻煩在哪？** 對同一裝置的時間序列，每一段三筆事件都重新統計事件種類，批次變大或重複查詢時會做很多相同工作。
- **怎麼套用這題？** `s1` 的字母換成「期望事件代碼」，`s2` 換成「依時間排序、同一裝置的事件代碼」。搜尋連續三筆是否剛好各有要求的數量，順序可不同。
- **做到哪裡就不夠？** 這只能說類別和次數符合，不代表事件間隔時間符合；若要限制五分鐘內，還需檢查時間戳。跨裝置的事件也不能混在一條序列。

#### 情境 B：前端短序列操作分析

- **原本麻煩在哪？** 為了判斷使用者連續幾次操作是否包含指定種類，每次操作都重新掃描最近 `m` 筆。
- **怎麼套用這題？** 每來一筆操作，就讓窗口向右移一格並更新計數；有重複類型時，次數仍能準確判定。
- **做到哪裡就不夠？** 使用者切換帳號、重新開始流程或資料漏傳時，必須重設窗口；不同頁籤的順序需要由事件來源定義。

### 工程情境：單一裝置的連續事件比對

報表收到已按時間排序、屬於同一裝置的一批事件代碼；需求是找出 **第一段** 連續 `m` 筆，事件類型次數與期望清單完全相同，回傳起點 index，找不到回傳 `null`。這比 LeetCode 的布林值多了位置，但保留同一個計數條件。以下例子限 `A` 至 `Z`，空期望清單當成無效輸入。

### 常見直覺寫法

```ts
function firstMatchingRunBefore(expected: string, events: string): number | null {
  if (!/^[A-Z]+$/.test(expected) || !/^[A-Z]*$/.test(events)) {
    throw new TypeError("Expected uppercase event codes.");
  }
  const sortedExpected = [...expected].sort().join("");
  for (let start = 0; start + expected.length <= events.length; start += 1) {
    const sortedRun = [...events.slice(start, start + expected.length)]
      .sort().join("");
    if (sortedRun === sortedExpected) return start;
  }
  return null;
}
```

這段在小批次資料中容易理解，也會依序回傳最早符合的片段。

### 潛在問題與觸發門檻

若期望長度 `m`、事件數 `n`，每段都切片並排序，最差約 `O(nm log m)`，且每次產生暫時陣列與字串。若 `n = 10,000`、`m = 100`，就可能重複處理約一百萬個事件位置，還包含排序；這是操作量估算，實際延遲應量測。

### 套用本題技巧

把事件代碼對應到 26 格。先建立期望與第一段的次數；每右移一步只扣一筆、加一筆，然後比較。`events` 仍保留原始順序，回傳的是起點，不需要真的重排或改寫事件。

### Production 風格優化

```ts
function firstMatchingRun(expected: string, events: string): number | null {
  if (!/^[A-Z]+$/.test(expected) || !/^[A-Z]*$/.test(events)) {
    throw new TypeError("Expected uppercase event codes.");
  }
  const length = expected.length;
  if (length > events.length) return null;

  const target = Array<number>(26).fill(0);
  const window = Array<number>(26).fill(0);
  const at = (text: string, index: number): number => text.charCodeAt(index) - 65;
  for (let index = 0; index < length; index += 1) {
    target[at(expected, index)] += 1;
    window[at(events, index)] += 1;
  }
  const matches = (): boolean =>
    window.every((count, index) => count === target[index]);
  if (matches()) return 0;

  for (let right = length; right < events.length; right += 1) {
    window[at(events, right - length)] -= 1;
    window[at(events, right)] += 1;
    if (matches()) return right - length + 1;
  }
  return null;
}
```

### 優化前後比較

| 寫法 | 時間 | 額外空間 | 行為 |
| --- | --- | --- | --- |
| 每段切片排序 | `O(nm log m)` | 單段 `O(m)` | 回傳第一個符合起點 |
| 頻率窗口 | `O(m + 26n)`，固定類別下 `O(m+n)` | `O(26)` | 同樣回傳第一個符合起點 |

兩版都先驗證輸入，驗證本身需 `O(n+m)`；窗口版沒有改變事件順序或來源資料。

### 使用界線與代價

- 只有十幾筆、偶爾查一次時，排序版可能更容易維護；先量測再決定。
- 若事件代碼不再固定為 `A–Z`，需改用 Map／dict，並重新考慮比較成本。
- 如果「同一段」還有時間上限、裝置切換或其他條件，單純頻率吻合不足以判定。
- 持續流入的事件若只需最近 `m` 筆，可保留窗口計數，但仍要定義重啟、重送、漏件與順序規則。

### Code Review 說法

> 這裡每往後一筆就重新切片、排序最近 `m` 筆；若報表會掃到萬筆事件，可以保存目前片段的類別次數，右移時只更新離開和進入的兩筆，再比對固定 26 格。兩版都會回傳最早起點，建議用重複事件與最後一段才符合的測資確認，再看實測耗時是否值得替換。

### 變形題

1. 若必須依照期望事件的 **順序** 出現，頻率相同還夠嗎？
2. 若每段事件必須發生在五分鐘內，需要額外保存或檢查什麼？
3. 若要回傳 **所有** 符合起點，複雜度還要計入哪一項輸出成本？

### 一分鐘複習卡

| 項目 | 答案 |
| --- | --- |
| 怎麼想到頻率陣列？ | 排列只改順序；要知道每種字母有幾個，固定 26 種可直接計數 |
| 暴力解 | 每個等長片段重新數字母 |
| 暴力瓶頸 | 相鄰片段共用大部分字，卻反覆重數 |
| 最佳化 | 固定長度窗口，左端減一、右端加一 |
| 每輪都要保持什麼？ | 比對時，26 格必須精確表示目前片段；這就是 invariant |
| 時間／空間 | 固定字母集合下 `O(m+n)`／`O(1)` |
| 常見錯誤 | 漏掉第一段、只看字母種類、忘記扣左端 |
| Production | 連續事件類別比對；時間與資料來源規則需另行驗證 |

---

## 相關連結

- [Longest Repeating Character Replacement](/docs/algorithms/leetcode/f0401-0500/l0424-longest-repeating-character-replacement)
- [Minimum Window Substring](/docs/algorithms/leetcode/f0001-0100/l0076-minimum-window-substring)
- [一個月 LeetCode 預習索引](/docs/career-blueprint/leetcode-month-01)
