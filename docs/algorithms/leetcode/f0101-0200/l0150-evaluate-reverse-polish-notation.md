---
title: "[0150] Evaluate Reverse Polish Notation"
sidebar_label: "[0150] Evaluate Reverse Polish Notation"
description: "LeetCode 0150 三階段刷題筆記：先獨立理解後綴運算式，再分析重複掃描的成本，最後連結到有限規則運算器。"
tags: [LeetCode, Medium, Interview]
keywords: ["0150", "Evaluate Reverse Polish Notation", "LeetCode", "TypeScript", "Python", "後綴運算式"]
---

# [0150] Evaluate Reverse Polish Notation

> 難度：Medium  
> 題目：[LeetCode 150](https://leetcode.com/problems/evaluate-reverse-polish-notation/description/)  
> 題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)  
> 安排練習：2026-10-19；實際日期依自己的紀錄  
> 建議時限：60 分鐘；先做 Stage A，留下第一版後再看 Stage B

## Stage A｜解題前：先自己讀、想、寫

### 1. 白話題意與 Input／Output

輸入是一個字串陣列，表示數字在前、運算子在後的算式。求整個算式的整數結果。例如 `2 1 + 3 *` 表示 `(2 + 1) × 3`。回傳一個整數，不需修改輸入陣列。

題目允許 `+`、`-`、`*`、`/`。數字可能為負；除法必須 **朝零截斷**，如 `-7 / 2 → -3`。題目保證算式有效、不會除以零，答案及中間結果可放入 32-bit 整數。

### 2. 官方範例：先只看值

| `tokens` | 結果 | 不涉及演算法的解讀 |
| --- | ---: | --- |
| `["2","1","+","3","*"]` | `9` | `(2 + 1) × 3 = 9` |
| `["4","13","5","/","+"]` | `6` | `4 + (13 / 5) = 4 + 2` |
| `["10","6","9","3","+","-11","*","/","*","17","+","5","+"]` | `22` | 依運算子位置展開後為 `((10 × (6 / ((9 + 3) × -11))) + 17) + 5` |

### 3. 限制與客觀線索

- `1 <= tokens.length <= 10^4`。
- token 是四種運算子之一，或 `[-200, 200]` 的整數字串。
- 運算式有效，沒有除零；中間值和答案在 32-bit 整數範圍內。
- 運算子放在其運算元後；同一個中間結果可能繼續參與後面的運算。

先問：如果每遇到運算子都要回頭找它需要的兩個值，最多會重看多少資料？能否只保留後續仍需使用的資料？此處先不要打開解法。

### 4. 面試確認與自訂測資

題目已保證合法及無除零，不需再要求錯誤輸入處理；若面試官把它延伸為真實 API，才確認非法 token、溢位與錯誤回報。`-11` 是一個負整數 token，與單獨的 `"-"` 運算子不同。

| 類別 | `tokens` | 預期 |
| --- | --- | ---: |
| 最小 | `["-11"]` | `-11` |
| 減法順序 | `["5","2","-"]` | `3` |
| 負數除法 | `["-7","2","/"]` | `-3` |
| 負除數 | `["7","-2","/"]` | `-3` |
| 乘零 | `["0","5","*"]` | `0` |
| 多層 | `["3","4","+","2","/"]` | `3` |

空輸入不在題目允許範圍；這裡不把它冒充官方 edge case。

### 5. 第一個直覺、成本與第一次實作

先用自己的話完成這三句：①最直接的正確做法是什麼？②每輪保留哪些值？③預估時間／額外空間是多少？再用三行 pseudocode 寫計畫。

閉卷模板：

```ts
function evalRPN(tokens: string[]): number {
  // 在此完成第一版；不要先看 Stage B。
  throw new Error('Implement me');
}
```

```python
def eval_rpn(tokens: list[str]) -> int:
    # 在此完成第一版；不要先看 Stage B。
    raise NotImplementedError
```

請自行記錄：開始時間、第一次完成時間、通過的測資、錯誤類型，以及真正卡住的一步。沒有提供你的第一版，因此這裡不預填「常犯錯」。

<details>
<summary>提示一：需求層級</summary>

運算子出現時，哪些舊結果仍可能被後面使用？哪些一旦算過就可被新結果取代？

</details>

<details>
<summary>提示二：資料結構方向</summary>

如果每次都取「最近尚未被消耗」的兩個值，哪種容器擅長取出最後放入的值？

</details>

<details>
<summary>提示三：接近實作</summary>

數字入 stack；運算子取兩個值，先取的是右邊，後取的是左邊；將結果放回 stack。

</details>

---

## Stage B｜解題分析：從反覆掃描到 Stack

### 1. 看到這題，怎麼想到要用 Stack？

**直接答案：** 每個運算子要使用「最近兩個尚未被消耗的值」，而且用完後它們會被一個新結果取代。這種最後放入、先取出的順序，適合 Stack。

先想最直接的做法：在 token 清單裡找到 `"4", "13", "5", "/"` 中可先計算的 `"13", "5", "/"`，把這三個位置改成 `"2"`，變成 `"4", "2", "+"`。若每次都從頭找並搬動陣列，大量工作重複。真正要記住的不是完整修改史，而是後面還沒用到的值。讀到 `"13"`、`"5"` 時保存它們；讀到 `"/"` 時拿最近的兩個，放回結果 `2`。再讀 `"+"`，就有 `4` 和 `2`。

普通單一變數保存得太少：連續多個數字還未遇到運算子時，必須同時留住多個值。反覆修改原陣列則保存了多餘的已消耗 token。**下次可以怎麼想：** 當輸入順序已決定、每一步只需取最近未處理的值，而且用完就由結果替換，可考慮 Stack；先確認運算元的先後順序。

### 2. 暴力解與瓶頸

一個正確但較慢的方法是複製 token 陣列，反覆掃描第一組相鄰的「數字、數字、運算子」，計算後以新值替換這三項。此法容易理解，卻每次可能掃過並搬動 `O(n)` 個 token，最多約 `O(n)` 次運算，時間最壞 `O(n²)`；工作陣列需 `O(n)` 空間。以下程式只用於觀察瓶頸，正式面試版本用後面的解法。

```ts
function evalRPNBrute(tokens: string[]): number {
  const work = [...tokens];
  const isOperator = (value: string) => ['+', '-', '*', '/'].includes(value);
  while (work.length > 1) {
    for (let i = 2; i < work.length; i++) {
      if (!isOperator(work[i]) || isOperator(work[i - 1]) || isOperator(work[i - 2])) continue;
      const left = Number(work[i - 2]);
      const right = Number(work[i - 1]);
      const result = calculate(left, right, work[i]);
      work.splice(i - 2, 3, String(result));
      break;
    }
  }
  return Number(work[0]);
}
```

```python
def eval_rpn_brute(tokens: list[str]) -> int:
    work = tokens.copy()
    operators = {"+", "-", "*", "/"}
    while len(work) > 1:
        for i in range(2, len(work)):
            if work[i] not in operators or work[i - 1] in operators or work[i - 2] in operators:
                continue
            left, right = int(work[i - 2]), int(work[i - 1])
            work[i - 2:i + 1] = [str(calculate(left, right, work[i]))]
            break
    return int(work[0])
```

`calculate` 的兩種語言版本見下方。這些程式依賴題目保證合法；若輸入不合法，應另外處理無法找到可計算片段的情況。

### 3. 從瓶頸推導資料結構與步驟

需要加速的動作是：**取得最近兩個尚未使用的值、刪掉它們、放回一個新值**。Stack 的放入與取出都是 `O(1)` 攤銷成本，不必反覆掃描或移動較早的 token。逐一讀取 token：

1. 若是數字，轉成整數並放入 Stack。
2. 若是運算子，先取出 `right`，再取出 `left`，計算 `left op right`。
3. 把結果放回 Stack；全部讀完後，唯一留下的值就是答案。

### 4. 核心不變量與手動演算

**每輪都要保持什麼（invariant）：** 處理完目前 token 後，Stack 自底向上保存已讀前綴中「尚未被後續運算子消耗」的數字或部分算式結果，而且順序與它們出現的順序一致。

以 `["4","13","5","/","+"]` 為例：

| 已讀 token | 動作 | Stack（底 → 頂） |
| --- | --- | --- |
| `4` | 保存數字 | `[4]` |
| `13` | 保存數字 | `[4, 13]` |
| `5` | 保存數字 | `[4, 13, 5]` |
| `/` | `13 / 5 → 2` | `[4, 2]` |
| `+` | `4 + 2 → 6` | `[6]` |

### 5. 完整實作

TypeScript 的 `Math.trunc` 對負商是朝零截斷；Python 的 `//` 是向負無限大取整，因此這裡用整數絕對值除法及符號決定結果，避免把大整數先轉為浮點數。

```ts
function calculate(left: number, right: number, operator: string): number {
  switch (operator) {
    case '+': return left + right;
    case '-': return left - right;
    case '*': return left * right;
    case '/': return Math.trunc(left / right);
    default: throw new Error(`Unknown operator: ${operator}`);
  }
}

function evalRPN(tokens: string[]): number {
  const values: number[] = [];
  for (const token of tokens) {
    if (token !== '+' && token !== '-' && token !== '*' && token !== '/') {
      values.push(Number(token));
      continue;
    }
    const right = values.pop()!;
    const left = values.pop()!;
    values.push(calculate(left, right, token));
  }
  return values[0];
}
```

```python
def calculate(left: int, right: int, operator: str) -> int:
    if operator == "+":
        return left + right
    if operator == "-":
        return left - right
    if operator == "*":
        return left * right
    if operator == "/":
        magnitude = abs(left) // abs(right)
        return -magnitude if (left < 0) != (right < 0) else magnitude
    raise ValueError(f"Unknown operator: {operator}")


def eval_rpn(tokens: list[str]) -> int:
    values: list[int] = []
    for token in tokens:
        if token not in {"+", "-", "*", "/"}:
            values.append(int(token))
            continue
        right = values.pop()
        left = values.pop()
        values.append(calculate(left, right, token))
    return values[0]
```

TypeScript 的 `!` 依賴題目「有效運算式」保證；真實 API 應檢查缺少運算元。題目也保證中間值在 32-bit 整數範圍內，因此 JavaScript `number` 可以精確表示這些整數。

### 6. 可執行測試

把同語言的 `calculate`、暴力解與正式解放在同一檔案，接著執行：

```ts
const cases: Array<[string[], number]> = [
  [['2', '1', '+', '3', '*'], 9],
  [['4', '13', '5', '/', '+'], 6],
  [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+'], 22],
  [['-11'], -11],
  [['5', '2', '-'], 3],
  [['-7', '2', '/'], -3],
  [['7', '-2', '/'], -3],
  [['0', '5', '*'], 0],
  [['3', '4', '+', '2', '/'], 3],
];
for (const [tokens, expected] of cases) {
  const before = [...tokens];
  if (evalRPN(tokens) !== expected || evalRPNBrute(tokens) !== expected) throw new Error(`Failed: ${tokens}`);
  if (tokens.join('|') !== before.join('|')) throw new Error('Input mutated');
}
console.log(`${cases.length} cases passed`);
```

```python
cases: list[tuple[list[str], int]] = [
    (["2", "1", "+", "3", "*"], 9),
    (["4", "13", "5", "/", "+"], 6),
    (["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"], 22),
    (["-11"], -11),
    (["5", "2", "-"], 3),
    (["-7", "2", "/"], -3),
    (["7", "-2", "/"], -3),
    (["0", "5", "*"], 0),
    (["3", "4", "+", "2", "/"], 3),
]
for tokens, expected in cases:
    before = tokens.copy()
    assert eval_rpn(tokens) == expected
    assert eval_rpn_brute(tokens) == expected
    assert tokens == before
print(f"{len(cases)} cases passed")
```

### 7. 複雜度、邊界與替代方法

正式解讀取 `n` 個 token 各一次；每個 token 做固定次數的 `push`／`pop` 和整數運算，時間 `O(n)`。Stack 最壞保存 `O(n)` 個數字或部分結果，額外空間 `O(n)`。這裡不計輸入與輸出本身。

常見錯誤是把先取出的值當成左運算元，讓 `5 2 -` 算成 `-3`；或用 Python `//` 把 `-7 / 2` 算成 `-4`。負數 token `"-11"` 不是運算子。`0` 是合法結果，不能用 truthy 判斷 Stack 是否有值。

若只是少量固定算式，反覆替換陣列也能得到正確答案，寫法可能更直觀；輸入長到 `10^4` 時會有不必要的重掃成本。若需求是一般中綴算式、括號或運算子優先序，還需要先解析語法，不能直接把本題的 token 處理迴圈套上去。

---

## Stage C｜解題後：把技巧帶回工程

### 【這個資料結構／演算法是為了解決什麼問題？】

**回答：** 不想每算一個局部結果，就從頭搜尋整份指令並搬動陣列。比如 `4 13 5 / +`：原做法把 `13 5 /` 找出、算成 `2`、重建為 `4 2 +`；Stack 做法只保存 `[4, 13, 5]`，取後兩個並放回 `2`。Stack 這個容器保存「尚未消耗的值」；逐一讀取並歸約的演算法決定何時放入或取出。它把反覆搜尋的 `O(n²)` 降為 `O(n)` 時間，代價是 `O(n)` 額外記憶體。

### 【現實工作中哪裡會遇到？可以用這個題型去改善什麼？】

**回答：** 一種情境是後台有預先編譯好的有限計算規則，例如報表欄位 `收入 成本 - 稅率 *`。原本若每算一步都重掃並重建指令，規則長、呼叫頻繁時會浪費時間；把數值 token 放入 Stack、遇運算子取出需要的值，就能逐項執行。這題的 token 對應規則指令，部分結果對應報表中間值。界線是本題只處理可信、合法的四則運算；產品規則必須額外檢查指令是否合法、數值範圍、權限，以及規則版本。

另一個情境是前端提供報價試算預覽：同樣的指令可在瀏覽器快速算出預估值，但正式價格仍需伺服器依當前規則與資料重算。前端 Stack 能改善本機求值效率，不能保證伺服器資料一致，也不能取代金額精度與交易驗證。

### 工程遷移情境：有限報表規則執行器

假設內部服務每天執行大量 **已驗證** 的後綴運算式。開發者可能先把 token 清單複製到工作陣列，找到可計算的三項就用結果取代。這是正確的初版；規則很短、執行次數很少時也足夠。當單條規則有數千 token、每次報表都要為大量資料列執行，反覆掃描與搬動才成為瓶頸。

改為逐項執行時，**每輪都要保持** Stack 只含尚未消耗的值。以下是面向真實輸入的 TypeScript 版本，加入 token 數量、運算元、除零、整數與結果範圍檢查；其權限與規則來源驗證應在呼叫前處理。

```ts
type Operator = '+' | '-' | '*' | '/';
type Instruction = { kind: 'number'; value: number } | { kind: 'operator'; value: Operator };

function runRule(instructions: Instruction[]): number {
  if (instructions.length === 0 || instructions.length > 10_000) throw new Error('Invalid rule length');
  const values: number[] = [];
  for (const instruction of instructions) {
    if (instruction.kind === 'number') {
      if (!Number.isSafeInteger(instruction.value)) throw new Error('Invalid number');
      values.push(instruction.value);
      continue;
    }
    if (values.length < 2) throw new Error('Missing operand');
    const right = values.pop()!;
    const left = values.pop()!;
    if (instruction.value === '/' && right === 0) throw new Error('Division by zero');
    const result = calculate(left, right, instruction.value);
    if (!Number.isSafeInteger(result)) throw new Error('Result out of range');
    values.push(result);
  }
  if (values.length !== 1) throw new Error('Extra operands');
  return values[0];
}
```

```python
from typing import Literal, TypedDict

Operator = Literal["+", "-", "*", "/"]

class NumberInstruction(TypedDict):
    kind: Literal["number"]
    value: int

class OperatorInstruction(TypedDict):
    kind: Literal["operator"]
    value: Operator

Instruction = NumberInstruction | OperatorInstruction

def run_rule(instructions: list[Instruction]) -> int:
    if not 1 <= len(instructions) <= 10_000:
        raise ValueError("Invalid rule length")
    values: list[int] = []
    for instruction in instructions:
        if instruction["kind"] == "number":
            value = instruction["value"]
            if type(value) is not int or abs(value) > 2**53 - 1:
                raise ValueError("Invalid number")
            values.append(value)
            continue
        if len(values) < 2:
            raise ValueError("Missing operand")
        right, left = values.pop(), values.pop()
        if instruction["value"] == "/" and right == 0:
            raise ValueError("Division by zero")
        result = calculate(left, right, instruction["value"])
        if abs(result) > 2**53 - 1:
            raise ValueError("Result out of range")
        values.append(result)
    if len(values) != 1:
        raise ValueError("Extra operands")
    return values[0]
```

這兩版把可表示範圍限制到 JavaScript safe integer，方便跨語言比對；若處理金額或小數，應另訂 decimal／最小貨幣單位與捨入規則。原始工作陣列版最壞 `O(n²)` 時間，逐項執行版 `O(n)`；兩者都需 `O(n)` 工作空間。改善的是多次重掃，不是資料一致性或業務正確性的全部。

在 Code Review 可以這樣說：「這段規則每算一步都重新掃描並 splice；若規則長度或執行頻率上升，成本會隨長度平方增加。我們可以逐項讀取，保存尚未使用的結果；同時保留目前的非法 token、除零與範圍檢查。」若規則只有三五個 token 且極少執行，先維持簡單實作也合理。

### 變形題

1. 若 token 允許變數名稱，何時查值？變數不存在要回什麼錯誤？
2. 若增加一元負號，運算子需要幾個運算元？原本的「永遠取兩個」還成立嗎？
3. 若要支援中綴算式與括號，哪些解析工作必須先做？

### 一分鐘複習卡

| 問題 | 一句回答 |
| --- | --- |
| 怎麼想到 Stack？ | 每個運算子要取最近兩個尚未消耗的值，取完以結果替換。 |
| 暴力解與瓶頸？ | 反覆找 `數字 數字 運算子` 並重建陣列，可能 `O(n²)`。 |
| 最佳解？ | 數字入 Stack；運算子依右、左順序取值，算完放回。 |
| 每輪都要保持什麼（invariant）？ | Stack 依序保存目前仍未被消耗的部分結果。 |
| 成本？ | 時間 `O(n)`；額外空間 `O(n)`。 |
| 最易錯？ | 減法／除法順序與負數除法朝零截斷。 |
| 工作上何時用？ | 已驗證的後綴規則要反覆執行時，可逐項求值；仍要驗證輸入與數值範圍。 |
