---
sidebar_position: 1
sidebar_label: "Day 1"
slug: "/career-blueprint/week-06-day-01"
title: "第 6 週 Day 1：Permutation in String、Find All Anagrams、React 表單與非同步處理"
description: "140 分鐘日課：閉卷完成 Permutation in String，可加練 Medium 438 Find All Anagrams；比較 React 表單，並判斷 Queue 情境中的同步和非同步邊界。"
tags: [Career, Interview, NeetCode 150, React, System Design]
keywords: ["Permutation in String", "LeetCode 567", "Find All Anagrams in a String", "LeetCode 438", "Sliding Window", "controlled input", "uncontrolled input", "validation", "focus", "Queue", "Event-driven", "同步", "非同步"]
---

# 第 6 週 Day 1：固定長度視窗、React 表單與非同步工作

> 安排日期：2026-10-12；實際練習以當日為準  
> 今日總時數：140 分鐘  
> 練習重點：演算法、前端工程與系統設計的共通能力  
> 本週 NC150 分類：Sliding Window  
> 本週 System Design 主題：Queue／Event-driven

接續 [第 5 週 Day 5](/docs/career-blueprint/week-05-day-05)。先留下自己的推導、程式與設計，再展開參考解析；完成狀態只依實際練習勾選。

作答方式：知識題先單選，再展開解析；進度題依事實勾選。Markdown 勾選清單不會在網站自動保存，請自行保存程式、測試輸出與圖。未完成與已完成不可同時勾選。

## 今日完成定義

- [ ] **NeetCode 150｜60 分鐘**：指定 Permutation in String；先讀題與 constraints，說出 brute force／Pattern，再閉卷實作、測 Edge Cases、寫 Big-O。
- [ ] **Medium 加練｜另加 25 分鐘（自選）**：LeetCode 438 Find All Anagrams in a String；將 567 的固定長度視窗改成回傳所有符合的起點。若加練，今日總時數為 165 分鐘。
- [ ] **React 主線｜50 分鐘**：比較 controlled／uncontrolled、validation、focus，完成一個表單與行為驗證。
- [ ] **收尾｜10 分鐘**：記錄具體卡點與明確的週末補課項目。
- [ ] **每日 System Design × 高併發 Combo｜20 分鐘**：本週 Queue／Event-driven；今日微題是判斷同步或非同步處理，自己完成一張小圖／三個數字／一個 failure case／3 分鐘口述中的至少一項。

題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)。System Design 若未完成，加入週末補課清單；不影響下週主線。

| 時間 | 任務 | 必須留下的證據 |
| --- | --- | --- |
| 20:30–21:30 | Permutation in String | 題意與限制、暴力解、Pattern、閉卷程式、測資、Big-O |
| 21:30–22:20 | React 表單 | 兩種輸入方式、validation、focus 的實作或操作紀錄 |
| 22:20–22:30 | 收尾 | 卡點、週末補課時段與驗收方式 |
| 22:30–22:50 | Queue／Event-driven Combo | 同步／非同步判斷與至少一項主動產出 |

---

## Part 1｜NeetCode 150：Permutation in String（60 分鐘）

完整三階段題解與 TypeScript／Python 練習放在 [LeetCode 567｜Permutation in String](/docs/algorithms/leetcode/f0501-0600/l0567-permutation-in-string)。先做 Stage A；完成自己的初版與測試後，再看 Stage B。官方題目與限制見 [LeetCode 567](https://leetcode.com/problems/permutation-in-string/description/)。

### 今日 60 分鐘執行節奏

| 分鐘 | 任務 | 產出 |
| ---: | --- | --- |
| 0–8 | 讀題與 constraints | 一句 Input／Output；標出連續、等長、小寫英文字母 |
| 8–16 | 手算範例與自訂測資 | 先寫預期值，不先跑程式 |
| 16–24 | 說出 brute force | 枚舉候選片段、比較字母次數與成本 |
| 24–32 | 找出重複工作與 Pattern | 固定長度視窗如何移動、狀態如何更新 |
| 32–47 | 閉卷實作 | TypeScript 或 Python 第一版；不看 Stage B |
| 47–56 | 測 Edge Cases | 跑下表至少 7 組，記錄失敗與修正 |
| 56–60 | 寫 Big-O 並口述 | 說出 invariant、時間與額外空間 |

### 1. 先確認題目契約

輸入 `s1` 和 `s2` 都是非空小寫英文字母字串，長度各在 `1` 到 `10^4`。回傳 `s2` 中是否存在一段**連續且與 `s1` 等長**的子字串，其每個字母的出現次數恰好與 `s1` 相同。只回傳 boolean，不需回傳位置。

**單選｜`s1 = "ab"`、`s2 = "axxb"` 的答案是什麼？**

- [ ] A. `true`，因為 `a` 與 `b` 都出現過。
- [ ] B. `false`，因為 `a` 與 `b` 沒有出現在同一個等長連續片段。
- [ ] C. `true`，因為可以跳過中間兩個 `x`。

<details>
<summary>自己選完再看答案</summary>

**答案：B。** 這題找的是 substring，不是可以跳字的 subsequence。

</details>

### 2. Brute force → Pattern

先提出一個正確的直接解：枚舉 `s2` 中每段長度 `m = s1.length` 的片段，逐段比較 26 個字母的次數。若每段都重新計數，時間約 `O((n - m + 1) × (m + 26))`，其中 `n = s2.length`；最壞可寫成 `O(nm)`，額外空間 `O(26)`。`m > n` 時直接回傳 `false`。

再問自己：相鄰兩段只差「左邊一個字母離開、右邊一個字母進來」，能否重用上一段的計數？固定長度視窗正好符合這個變化。

**單選｜從 `"eid"` 移到 `"idb"` 時，哪種更新可保留上一段的計數？**

- [ ] A. 移除 `e` 的計數、加入 `b` 的計數，其他字母不變。
- [ ] B. 只加入 `b`，因為舊字母不影響答案。
- [ ] C. 視窗可任意伸縮，直到遇到 `b` 為止。

<details>
<summary>先說出自己的 Pattern，再看解析</summary>

**答案：A。** 此題要比對的片段長度固定為 `m`。每次右移一格，只需更新一進一出兩個字母；視窗計數始終代表目前這段連續片段。

</details>

### 3. 閉卷實作與 Edge Cases

關閉解答，從空白寫 `checkInclusion(s1, s2)`／`check_inclusion(s1, s2)`。先用第一版通過測資；若使用固定長度視窗，注意**初始視窗也要比較**，而且最後一段必須檢查。

| 類別 | `s1` | `s2` | 預期 | 檢查點 |
| --- | --- | --- | --- | --- |
| 官方成功 | `"ab"` | `"eidbaooo"` | `true` | `"ba"` 是連續排列 |
| 官方失敗 | `"ab"` | `"eidboaoo"` | `false` | 字母出現過仍可能失敗 |
| 最短輸入 | `"a"` | `"a"` | `true` | 初始視窗 |
| 模式較長 | `"abc"` | `"ab"` | `false` | 無足夠長度 |
| 重複字母 | `"aab"` | `"zzaba"` | `true` | 須比對次數 |
| 次數不符 | `"aab"` | `"zzabb"` | `false` | 同種類不等於同頻率 |
| 最後才符合 | `"abc"` | `"zzcba"` | `true` | 最後視窗不能漏掉 |
| 不連續 | `"ab"` | `"axxb"` | `false` | 不能跳字 |

**單選｜若 26 個字母的視窗計數每次都比較一次，複雜度為何？**

- [ ] A. 時間 `O(n × 26)`、額外空間 `O(26)`；因字母表固定，也可簡寫 `O(n)`、`O(1)`。
- [ ] B. 時間 `O(1)`，因為視窗長度固定。
- [ ] C. 時間 `O(n²)`，任何視窗法都要重掃整個前綴。

<details>
<summary>寫好自己的 Big-O 後再看答案</summary>

**答案：A。** 建立初始計數需 `O(m)`，其後每個視窗做常數個字母更新與 26 格比較，總時間 `O(m + 26(n - m + 1))`。因 `m <= n` 且字母表固定，可簡寫 `O(n)`；兩個長度 26 的表為 `O(1)` 額外空間。

</details>

### 今日驗收

- [ ] 沒看解答先寫出契約、暴力解與 Pattern。
- [ ] 從空白完成一種語言的程式，並保存實際執行結果。
- [ ] 上表至少 7 組通過；若失敗，記錄是哪一組和修正原因。
- [ ] 能口述「目前視窗計數等於目前長度 `m` 片段的字母計數」及 Big-O。

### Medium 加練｜LeetCode 438 Find All Anagrams in a String（另加 25 分鐘）

567 只問「是否存在一段符合的片段」；[LeetCode 438](https://leetcode.com/problems/find-all-anagrams-in-a-string/description/) 則要找出 `s` 中**所有**與 `p` 字母次數相同的連續片段，回傳每段的起始 index。長度固定為 `p.length`，答案可能重疊。這題不在今日原定 140 分鐘內；若今天時間不足，可放到週末，先把 567 做完整。

先不要打開既有 [438 題目筆記](/docs/algorithms/leetcode/f0401-0500/l0438-find-all-anagrams-in-a-string) 的解法。用前 15 分鐘獨立完成，後 10 分鐘測試、修正並寫 Big-O。

| `s` | `p` | 預期起點 | 檢查點 |
| --- | --- | --- | --- |
| `"cbaebabacd"` | `"abc"` | `[0, 6]` | 首段與中間各有一組 |
| `"abab"` | `"ab"` | `[0, 1, 2]` | 符合的片段可重疊 |
| `"baa"` | `"aa"` | `[1]` | 重複字母要比次數 |
| `"abc"` | `"abcd"` | `[]` | 模式比來源長 |
| `"aaaa"` | `"aa"` | `[0, 1, 2]` | 每次右移仍要檢查 |

動手前先回答：567 找到第一組就能回傳 `true`，438 為何不能提早結束？當右端走到 index `right`，長度為 `p.length` 的片段從哪個 index 開始？找到答案後，如何繼續檢查下一個可能重疊的片段？

<details>
<summary>獨立嘗試後，再核對移動規則</summary>

保存 `p` 的字母次數與目前等長片段的字母次數。每次右移一格，移除舊左端字母、加入新右端字母；兩份次數相同就記下目前片段起點，然後繼續移動，不能在第一個答案停下。若用固定 26 格陣列逐段比較，因字母表大小固定，時間是 `O(|s| + |p|)`、計數所需額外空間是 `O(1)`；回傳的 index 清單另需 `O(答案數量)` 空間。

</details>

**加練驗收：** 保存第一版，實際跑至少四組上表測資，能口述「567 回傳布林值、438 收集所有起點」與兩題如何處理重疊片段。

---

## Part 2｜React 主線：controlled／uncontrolled、validation、focus（50 分鐘）

情境：做一個「訂閱通知」表單，收集 email。需要在提交時檢查空值與 email 格式；若不合法，把焦點移到 email 欄位，並顯示可讀的錯誤訊息。先比較資料由誰持有，再動手做。

參考文件：[React `<input>`](https://react.dev/reference/react-dom/components/input)、[React `useRef`](https://react.dev/reference/react/useRef)、[MDN 表單驗證](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation)。

### 今日 50 分鐘執行節奏

| 分鐘 | 任務 | 產出 |
| ---: | --- | --- |
| 0–8 | 比較兩種輸入方式 | 誰持有目前值、何時讀取、何時重繪 |
| 8–18 | 實作 controlled 版 | `value`、`onChange`、即時錯誤訊息 |
| 18–28 | 實作 uncontrolled 版 | `defaultValue` 或原生欄位、提交時讀取值 |
| 28–38 | 補 validation 與 focus | 空值／格式檢查；失敗時聚焦 |
| 38–47 | 操作驗證 | 鍵盤提交、錯誤、修正、再次提交 |
| 47–50 | 寫取捨 | 兩種方式各一個適用情境 |

### 1. 先比較資料流

**一句話區分：輸入框目前的值由誰管理。** Controlled 由 React state 管理：`value={email}` 指定畫面上的值，`onChange` 在每次輸入時更新 state；因此同一份 `email` 可以直接拿來做即時預覽或欄位連動。Uncontrolled 由 DOM 輸入框管理：`defaultValue` 只給初始值，使用者輸入時 DOM 自己保存最新內容，表單提交時再用 `FormData` 或 ref 讀取。

下方範例中，Controlled 的「React state 中的值」會隨輸入改變；Uncontrolled 的 email 則到按下「訂閱」才從 `FormData` 讀出。**兩種方式都能驗證與聚焦。** `useRef` 可在兩版中呼叫 `focus()`；是否使用 ref、或是否用 state 顯示錯誤，都不決定輸入框是哪一種。判斷關鍵是目前輸入值是否由 React 的 `value`／`checked` 控制。

| 問題 | Controlled | Uncontrolled |
| --- | --- | --- |
| 目前值由誰持有？ | React state，輸入框以 `value` 讀取 | DOM 欄位持有，React 可在提交時透過 `FormData` 或 ref 讀取 |
| 初始值 | state 的初始值 | `defaultValue`（checkbox 使用 `defaultChecked`） |
| 使用者輸入後 | `onChange` 更新 state，帶來重新 render | DOM 自行更新，不因每次輸入而更新 React state |
| 適用例 | 即時預覽、跨欄位聯動、即時錯誤提示 | 主要在提交時讀值、交給原生表單處理的簡單欄位 |

**單選｜要在每次輸入時顯示 email 預覽，哪個做法最直接？**

- [ ] A. 用 `value={email}` 與 `onChange` 更新 state，預覽讀同一份 state。
- [ ] B. 用 `defaultValue={email}`，期待後續 state 改動直接控制欄位。
- [ ] C. 每次 render 修改 `ref.current.value`。

<details>
<summary>選完再看答案</summary>

**答案：A。** `value` 會讓 React state 成為顯示值的來源；`defaultValue` 只指定初始值。若用了 `value`，要配上同步更新它的 `onChange`。避免在 render 中直接操作 DOM ref。

</details>

### 2. 閉卷完成兩版表單

先自己寫；兩版都要有 `<label>`、`name="email"`、提交處理與可鍵盤操作的按鈕。驗證規則先採用原生 `required` 和 `type="email"`；提交時仍要檢查值，且伺服器端必須重新驗證，不可把瀏覽器驗證當作安全邊界。

**Controlled 版目標：**

```tsx
const [email, setEmail] = useState("");
// input 以 value={email} 和 onChange 更新；錯誤訊息由 state 顯示。
```

**Uncontrolled 版目標：**

```tsx
// input 用 defaultValue；提交時從 FormData(form).get("email") 讀值。
// 需要操作 focus 時，使用對應 DOM input 的 ref。
```

<details>
<summary>兩版都寫完後，再看參考實作</summary>

把下面整段貼到 [OneCompiler React](https://onecompiler.com/react#draft-kx8x) 的 **`App.jsx`**，取代原本的內容，再按 **Run**。這是純 JSX，既有的 `index.jsx` 不用修改；兩張表單會同時顯示，方便對照。程式只在畫面上顯示提交結果，沒有實際發送訂閱請求。

```jsx
import React, { useRef, useState } from "react";

function ControlledSubscribe() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState("");
  const emailRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    const input = emailRef.current;
    if (!input || !input.validity.valid) {
      setError("請輸入有效的 email");
      setSubmitted("");
      input?.focus();
      return;
    }
    setError("");
    setSubmitted(`已驗證：${email}（示範，未送出）`);
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <h2>Controlled</h2>
      <label htmlFor="controlled-email">Email</label>
      <input
        id="controlled-email"
        name="email"
        type="email"
        required
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setError("");
          setSubmitted("");
        }}
        ref={emailRef}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "controlled-email-error" : undefined}
      />
      <p>React state 中的值：{email || "（空白）"}</p>
      {error && <p id="controlled-email-error" role="alert">{error}</p>}
      <button type="submit">訂閱</button>
      {submitted && <p role="status">{submitted}</p>}
    </form>
  );
}

function UncontrolledSubscribe() {
  const emailRef = useRef(null);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "");
    const input = emailRef.current;
    if (!input || !input.validity.valid) {
      setError("請輸入有效的 email");
      setSubmitted("");
      input?.focus();
      return;
    }
    setError("");
    setSubmitted(`已驗證：${email}（示範，未送出）`);
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <h2>Uncontrolled</h2>
      <label htmlFor="uncontrolled-email">Email</label>
      <input
        id="uncontrolled-email"
        name="email"
        type="email"
        required
        defaultValue=""
        ref={emailRef}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "uncontrolled-email-error" : undefined}
      />
      <p>輸入值在 DOM 中，提交時才用 FormData 讀取。</p>
      {error && <p id="uncontrolled-email-error" role="alert">{error}</p>}
      <button type="submit">訂閱</button>
      {submitted && <p role="status">{submitted}</p>}
    </form>
  );
}

function App() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 640, margin: "32px auto" }}>
      <h1>React 表單比較</h1>
      <ControlledSubscribe />
      <hr />
      <UncontrolledSubscribe />
    </main>
  );
}

export default App;
```

這兩個版本使用 `noValidate` 關閉瀏覽器自動攔截提交，才能在 `onSubmit` 中自行顯示錯誤並聚焦；仍透過 `validity.valid` 使用原生約束驗證。若選擇瀏覽器原生提示，移除 `noValidate`，驗證失敗時瀏覽器可能直接阻止 `submit`，因此不要期待同一個 `onSubmit` 分支執行。這裡的 email 檢查只提供基本格式與空值檢查，不能證明信箱存在；若接上後端，伺服器端仍需驗證。

</details>

### 3. 操作驗證與取捨

- [ ] 空值按提交：顯示錯誤，焦點在 email 欄位。
- [ ] `abc` 按提交：格式錯誤，仍可用鍵盤修正。
- [ ] 輸入 `a@example.com` 再提交：錯誤清除，進入提交分支。
- [ ] Controlled 版每次輸入都能同步顯示目前值；uncontrolled 版在提交時讀到最新 DOM 值。
- [ ] 能說明 `ref` 主要用於聚焦 DOM；改 `ref.current` 不會觸發重新 render。
- [ ] 明確說出哪個版本適合「每字即時提示」，哪個版本適合「提交時才讀值」。

---

## Part 3｜收尾：卡點與週末補課（10 分鐘）

前 5 分鐘記錄真正卡住的步驟；後 5 分鐘替每個未完成項指定週末時段與可驗收結果。排入清單不等於完成。

**今天最明確的卡點（依實際情況勾選）**

- [ ] 演算法：無法說出重新計數的 brute force 成本。
- [ ] 演算法：視窗移動時漏掉離開字母、初始或最後視窗。
- [ ] React：混用 `value`／`defaultValue`，或不清楚目前值由誰持有。
- [ ] React：驗證失敗沒有錯誤訊息或沒有把焦點移到欄位。
- [ ] System Design：無法界定哪個結果必須在回應前完成。
- [ ] 今日無待補項目。

**未完成才排入週末補課（可複選）**

- [ ] 週六 30 分鐘：閉卷重寫 567，跑本頁 8 組測資並重述 invariant、Big-O。
- [ ] 若要補 438：週末另排 25 分鐘，閉卷完成 438、跑至少 4 組測資並說明重疊答案。
- [ ] 週六 30 分鐘：重做兩版 React 表單，操作空值、錯誤格式、有效 email 與焦點移動。
- [ ] 週日 20 分鐘：重畫同步／非同步邊界，補一項自己的主動產出並口述失敗處理。
- [ ] 全部完成，無需補課。

若實際週末時段不同，在自己的紀錄中改成具體日期／時間；保留「做什麼、如何驗收」兩欄。System Design 未完成只進週末補課清單，不影響下週主線。

---

## Part 4｜每日 System Design × 高併發 Combo：同步或非同步（20 分鐘）

### 今日微題：通知訂閱請求該同步做什麼？

情境：使用者提交 email 訂閱通知。系統必須防止同一 email 重複訂閱，還要寄歡迎信、更新分析事件。請判斷哪些動作必須在回應使用者前完成，哪些可以交給 Queue／Event-driven 後續處理。判準是**使用者收到成功時，哪個承諾已經成立**，以及失敗是否能安全補救。

| 分鐘 | 任務 | 產出 |
| ---: | --- | --- |
| 0–4 | 定義成功承諾 | 回應成功時，訂閱紀錄是否已持久化？ |
| 4–9 | 分類三個工作 | 唯一性與寫入、歡迎信、分析事件 |
| 9–13 | 畫回應邊界 | 哪條路徑在回應前，哪條路徑由 worker 接續 |
| 13–18 | 主動產出四選一 | 自畫圖、自算數字、自訂 failure case 或口述 |
| 18–20 | 檢查失敗與補救 | 重試、重複處理、佇列延遲 |

### 1. 先分類，再看參考判斷

| 工作 | 自己選：同步／非同步 | 判斷理由 |
| --- | --- | --- |
| 檢查 email 格式、建立唯一訂閱紀錄 | □ 同步　□ 非同步 | 成功回應承諾了什麼？ |
| 寄送歡迎信 | □ 同步　□ 非同步 | 使用者是否需要等信寄出才知道訂閱成功？ |
| 發送分析事件 | □ 同步　□ 非同步 | 分析服務暫停時，訂閱能否成功？ |

**單選｜若 API 回 `200 訂閱成功`，最合理的最低保證是什麼？**

- [ ] A. 訂閱資料已可靠寫入；信件可稍後寄出，分析事件可延後處理。
- [ ] B. 只要請求已放進記憶體佇列，就宣稱訂閱成功。
- [ ] C. 分析事件先成功，訂閱資料是否寫入不重要。

<details>
<summary>先完成自己的分類，再看參考解析</summary>

**答案：A。** 若「訂閱成功」代表記錄已建立，唯一性檢查與持久化要在回應前完成；歡迎信和分析事件可以在後續處理。唯一性應由持久層約束支撐，不能只靠先查一次再寫，否則併發請求可能同時通過。若產品把成功定義為「已受理，稍後完成」，回應文案與狀態碼要說清楚，並保證工作已可靠入列。

事件不能只在資料庫寫入後隨手發送：DB 已成功但發送失敗時，歡迎信可能永遠不寄。可用 **transactional outbox** 在同一資料庫交易中寫入訂閱與待發事件，再由 worker 投遞；worker 仍可能重試，所以寄信和分析處理要有去重／冪等策略。

</details>

### 2. 主動產出：至少完成一項

下面的參考內容只供核對；自己畫、算、寫或講並保存結果，才算完成。

#### [ ] 一張小圖

畫出 `Client → API → DB` 的同步路徑，標出成功回應位置；再接 `Outbox → Queue → Worker → Email／Analytics` 的非同步路徑。標上 DB 寫入失敗、Queue 延遲時使用者分別會看到什麼。

<details>
<summary>自己畫完再看參考小圖</summary>

```txt
Client ──提交──▶ API ──唯一約束＋交易──▶ DB: 訂閱＋outbox
                   ◀──────── 成功／失敗 ─────────┘
Client ◀──成功回應── API             │
                                    ▼
                         Outbox publisher → Queue → Worker
                                                  ├→ Email
                                                  └→ Analytics
```

DB 交易失敗不能回訂閱成功。Queue 延遲時，訂閱仍可成功，但歡迎信可能較晚到；需要監看待發事件年齡與處理失敗數。

</details>

#### [ ] 三個數字

自己假設並寫上單位：①尖峰訂閱速率（筆／秒）、②worker 處理速率（筆／秒）、③尖峰持續時間（秒）。估算這段時間新增積壓 `max(0, 輸入速率 - 處理速率) × 持續秒數`，再說明這是簡化模型，沒有計入原有積壓與失敗重試。

<details>
<summary>算完再看參考數字</summary>

假設每秒進來 **120 筆**，worker 每秒完成 **80 筆**，尖峰持續 **300 秒**，新增積壓約 `(120 - 80) × 300 = 12,000 筆`。這代表歡迎信延後，不能說 Queue 讓工作消失。若之後輸入降為每秒 40 筆，且 worker 仍每秒完成 80 筆，僅清掉這 12,000 筆理論上還要 `12,000 ÷ (80 - 40) = 300 秒`；實際需計入重試與處理時間波動。

</details>

#### [ ] 一個 Failure Case

寫出「觸發條件 → 使用者看到什麼 → 哪個指標變化 → 如何補救 → 如何確認恢復」。至少涵蓋一次 DB 成功、事件投遞失敗，或 worker 重試造成重複寄信。

<details>
<summary>自己寫完再看參考情境</summary>

DB 交易成功後，outbox publisher 暫時無法連到 Queue。API 已回訂閱成功，使用者短時間內收不到歡迎信；outbox 待發筆數與最舊事件年齡上升。publisher 恢復後重試投遞，worker 以事件 ID 去重，避免多次寄同一封信。驗證待發事件逐步歸零、寄信成功率恢復，並抽查已訂閱紀錄對應的事件是否完成。若寄信服務本身失敗，也要有重試上限與死信處理。

</details>

#### [ ] 3 分鐘口述

```txt
0:00–0:40  定義「訂閱成功」對使用者的承諾。
0:40–1:20  說明唯一寫入為何同步；寄信與分析為何可非同步。
1:20–2:10  畫出 DB＋outbox＋Queue＋worker 的回應邊界。
2:10–3:00  說出一個投遞失敗或重複處理案例與補救。
```

### 今日 System Design 驗收

- [ ] 說清楚成功回應的承諾與同步邊界。
- [ ] 對歡迎信與分析事件提出非同步理由，並考慮延遲與重試。
- [ ] 至少完成一項自己的小圖、三個數字、failure case 或 3 分鐘口述。
- [ ] 若尚未完成，已加入週末補課清單。

---

## 今日結束打卡

每題依實際證據選一個狀態；讀懂參考解析不等於已閉卷完成。

**LeetCode 567（單選）**

- [ ] 尚未開始／未完成。
- [ ] 看提示後完成，還需閉卷重做。
- [ ] 已閉卷實作、測 Edge Cases 並寫 Big-O。

**LeetCode 438 加練（單選）**

- [ ] 今天未安排加練。
- [ ] 已獨立嘗試，尚未完成測試與 Big-O，已排補練。
- [ ] 已實作並測試，能說出與 567 的差異。

**React 表單（單選）**

- [ ] 尚未開始／未完成。
- [ ] 已比較 controlled／uncontrolled，但尚未驗證 validation 與 focus。
- [ ] 已完成兩版表單並驗證空值、格式、有效輸入與焦點。

**Queue／Event-driven Combo（單選）**

- [ ] 尚未開始／未完成。
- [ ] 已分類同步／非同步，尚未完成主動產出。
- [ ] 已分類並完成至少一項自己的主動產出。

**收尾（單選）**

- [ ] 尚未記錄卡點／補課。
- [ ] 已記錄卡點，未完成項已有明確週末時段與驗收方式。
- [ ] 今日全部完成，無需補課。

下次開始前，閉卷回答：567 為何要固定視窗長度？React `value` 和 `defaultValue` 各由誰持有目前值？訂閱成功後 Queue 暫停，使用者應看到什麼？
