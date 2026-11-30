---
sidebar_position: 3
sidebar_label: "Day 3"
slug: "/career-blueprint/week-06-day-03"
title: "第 6 週 Day 3：Permutation 閉卷重寫、React 非同步表單與 Queue 重試"
description: "140 分鐘複習日：閉卷重寫 Permutation in String、追蹤 Minimum Window 視窗狀態，完成多欄位 React 表單與非同步驗證，練習 Queue 的 retry、idempotency 與 DLQ。"
tags: [Career, Interview, NeetCode 150, React, System Design]
keywords: ["Permutation in String", "Minimum Window Substring", "Sliding Window", "React form", "async validation", "focus", "retry", "idempotency", "DLQ", "Queue", "Event-driven"]
---

# 第 6 週 Day 3：視窗閉卷重現、非同步表單與可靠事件處理

> 安排日期：2026-10-14；實際練習以當日為準  
> 今日總時數：140 分鐘  
> 練習重點：閉卷重現、畫狀態、可驗證的 React 實作  
> 本週 NC150 分類：Sliding Window  
> 本週 System Design 主題：Queue／Event-driven

接續 [第 6 週 Day 2](/docs/career-blueprint/week-06-day-02)。今天是複習日：**Permutation in String 從空白重寫；Minimum Window Substring 只追窗口狀態，不要求重寫完整解法。** 先在紙上完成自己的版本，再展開參考內容。勾選依實際操作，網站上的 Markdown 勾選不會自動保存；程式、測試輸出、圖或錄音請另存。

## 今日完成定義

- [ ] **NeetCode 150｜45 分鐘**：閉卷重寫 Permutation in String，並畫出 Minimum Window 的右擴、有效、左縮、失效狀態；不追新題數。
- [ ] **React 實戰｜60 分鐘**：完成多欄位表單、async validation 與第一個錯誤欄位 focus，留下可執行程式、測試、Profiler 或 Debug 證據至少一種。
- [ ] **收尾｜15 分鐘**：用自己的話寫 5 句技術筆記，標記未完成項和下一個最小動作。
- [ ] **每日 System Design × 高併發 Combo｜20 分鐘**：設計 retry、idempotency、DLQ；自己完成一張小圖／三個數字／一個 failure case／3 分鐘口述至少一項。

題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)。System Design 若未完成，加入週末補課清單；不影響下週主線。

| 時間 | 任務 | 必須留下的證據 |
| --- | --- | --- |
| 20:30–21:15 | Permutation 重寫＋Minimum Window 畫圖 | 第一版程式、測試結果、視窗狀態圖 |
| 21:15–22:15 | React 多欄位表單 | 可執行程式／測試／Profiler／Debug 證據至少一項 |
| 22:15–22:30 | 5 句技術筆記 | 自己的五句話與未完成項 |
| 22:30–22:50 | Queue／Event-driven Combo | retry、去重與 DLQ 設計；四種主動產出至少一項 |

---

## Part 1｜NeetCode 150 閉卷重現（45 分鐘）

先關掉 [LeetCode 567｜Permutation in String](/docs/algorithms/leetcode/f0501-0600/l0567-permutation-in-string) 與 [LeetCode 76｜Minimum Window Substring](/docs/algorithms/leetcode/f0001-0100/l0076-minimum-window-substring) 的題解。今天測的是能否自己重建狀態和移動規則；參考解答只在練完後核對。

### 今日 45 分鐘節奏

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–5 | 重述兩題契約並手算預期 | 固定長度／最短有效視窗的差別 |
| 5–25 | 閉卷重寫 567 | TypeScript 或 Python 第一版，不開提示 |
| 25–32 | 跑測資並記錄錯誤 | 預期／實際、修正理由、Big-O |
| 32–42 | 只畫 76 的視窗狀態 | 右擴、首次有效、左縮、失效與答案更新 |
| 42–45 | 口述兩題差異 | 一句話說明各自何時移動左界 |

### 1. 先回想契約，不看答案

| 題目 | 今天必須講清楚的問題 |
| --- | --- |
| 567 Permutation in String | `s2` 中是否有長度等於 `s1` 的連續片段，其每個字元次數與 `s1` 相同？回傳布林值。 |
| 76 Minimum Window Substring | `s` 中最短的連續片段是否覆蓋 `t` 每個字元所需次數？找不到回傳空字串。 |

**單選｜`s1 = "aab"`、`s2 = "xxaba"`，567 應回傳什麼？**

- [ ] A. `true`，因為 `"aba"` 的 `a` 有兩個、`b` 有一個。
- [ ] B. `false`，因為 `"aba"` 的順序不同。
- [ ] C. `false`，因為 `s2` 還有多餘的 `x`。

<details>
<summary>先手算後再看</summary>

**答案：A。** 檢查的是 `s2` 內一段固定長度的連續片段，不要求整個 `s2` 都吻合，也不要求字元順序和 `s1` 相同。

</details>

### 2. Permutation in String：從空白重寫

先在紙上寫四句計畫，再開編輯器：

```txt
需要記住哪些字元次數：＿＿＿＿＿＿
右端加入時更新什麼：＿＿＿＿＿＿
何時移除左端：＿＿＿＿＿＿
何時能確認答案：＿＿＿＿＿＿
```

今天選一種語言閉卷寫出 `checkInclusion(s1, s2)`／`check_inclusion(s1, s2)`。保留第一版；若中途看提示，記下看的時點和真正卡住的狀態。另一種語言可在週末補練，不擠掉今天的測試與畫圖。

| `s1` | `s2` | 預期 | 檢查點 |
| --- | --- | --- | --- |
| `"ab"` | `"eidbaooo"` | `true` | 中間找到重排片段 |
| `"ab"` | `"eidboaoo"` | `false` | 字元都有，但沒有相鄰片段 |
| `"aab"` | `"xxaba"` | `true` | 重複字元要比次數 |
| `"abc"` | `"ab"` | `false` | 目標長度大於來源 |
| `"a"` | `"a"` | `true` | 第一個視窗即符合 |
| `"ab"` | `"aa"` | `false` | 長度相同仍可能次數不同 |

這些是今天的練習測資；空字串等超出官方限制的輸入，可另列為擴充契約，別和官方保證混在一起。

**單選｜固定長度窗口每次往右移一格，哪個更新順序能避免舊資料留在窗口？**

- [ ] A. 加入右端字元；若長度超過 `s1.length`，移除左端字元；只在長度剛好時比較。
- [ ] B. 只加入右端字元；因為之後總會找到答案。
- [ ] C. 每一步先清空整個窗口，卻不重新加入目前片段。

<details>
<summary>寫完自己的第一版再看</summary>

**答案：A。** 每輪比較之前，窗口正好代表 `s2` 中一段長度等於 `s1.length` 的連續片段。若使用 26 個計數格，每輪逐格比較仍是 `O(26n) = O(n)`；若以「符合的字母種類數」追蹤，可避免每輪重比，但更新邊界更容易寫錯。

</details>

### 3. Minimum Window：只追窗口狀態

在 `s = "ADOBECODEBANC"`、`t = "ABC"` 上畫至少一次「加入右端 → 首次有效 → 更新答案 → 移除左端 → 失效」。`need` 記錄 `t` 的需求次數；自己的 `have`／`window` 記錄目前窗口次數。畫圖時不要只寫 `valid = true`，還要標示**哪個必要字元達到需求、哪個字元移出後失效**。

| 動作 | 左界 | 右界 | 視窗／必要字元狀態 | 是否有效 | 最短答案 |
| --- | --- | --- | --- | --- | --- |
| 初始 | 0 | 尚未加入 | 空 | 否 | 無 |
| 右擴到首次有效 | ＿＿ | ＿＿ | ＿＿ | 是 | ＿＿ |
| 左縮一次 | ＿＿ | ＿＿ | ＿＿ | ＿＿ | ＿＿ |
| 左縮到剛失效 | ＿＿ | ＿＿ | ＿＿ | 否 | ＿＿ |
| 繼續右擴後再次有效 | ＿＿ | ＿＿ | ＿＿ | 是 | ＿＿ |

<details>
<summary>自己畫完後核對關鍵節點</summary>

在 `ADOBEC` 時，索引 `0..5` 首次滿足 `A`、`B`、`C`，先保存長度 6 的答案；移走索引 0 的 `A` 後失效。之後往右找到新的 `A`，可以再次縮小；最終答案為 `BANC`。注意 `t` 若有重複字元，只有該字元的目前次數達到需求數量時，才算滿足那一項需求。

</details>

### 4. 兩題差異與今日驗收

567 的窗口長度**始終等於目標長度才比較**；76 的窗口先右擴到覆蓋需求，**有效時反覆左縮並更新最短答案**。兩題都重用窗口內的字元次數，不用每次重新掃描整段。

- [ ] 567 從空白完成第一版，保存測試結果與修正紀錄。
- [ ] 能說明固定窗口每次加入與移出各是哪個字元，並推導時間／空間成本。
- [ ] 76 已畫出一輪有效 → 縮小 → 失效，沒有把今天的畫圖練習勾成完整閉卷解題。
- [ ] 能說出兩題左界移動條件的不同。

---

## Part 2｜React 實戰：多欄位表單＋async validation＋錯誤 focus（60 分鐘）

情境：建立通知訂閱帳號。表單包含姓名、email、帳號代稱；同步檢查必填與 email 格式，送出前再非同步查代稱是否可用。驗證失敗時顯示欄位錯誤，將焦點移到**表單順序中第一個錯誤欄位**。非同步請求失敗要能辨認為「暫時無法驗證」，不能當成代稱可用。

### 今日 60 分鐘節奏

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–10 | 定義欄位、同步規則與錯誤順序 | 資料型別、第一錯誤欄位規則 |
| 10–30 | 寫 controlled form 與同步驗證 | 三欄值、顯示錯誤、送出阻擋 |
| 30–45 | 加入 async validation | 等待／失敗／重複提交處理 |
| 45–55 | 做 focus 與操作驗證 | 第一個錯誤自動 focus；鍵盤可見 |
| 55–60 | 保存一種證據 | 程式、測試、Profiler 或 Debug 紀錄 |

### 1. 先畫狀態流

```txt
輸入三個欄位
  → 送出時同步驗證
  → 有錯：顯示錯誤並 focus 第一欄錯誤
  → 無錯：查詢代稱是否可用
       → 已占用：顯示代稱錯誤並 focus 代稱
       → 查詢失敗：顯示可重試錯誤並 focus 代稱
       → 可用：完成提交／顯示成功
```

**單選｜非同步驗證尚未結束，使用者又連按兩次送出，今天的最小實作應怎麼處理？**

- [ ] A. 允許每次都發請求，並讓最慢回來的結果覆蓋畫面。
- [ ] B. 提交期間鎖住表單與按鈕；完成後依同一份輸入快照更新結果。
- [ ] C. 直接顯示成功，稍後再決定是否可用。

<details>
<summary>先決定自己的狀態流，再看</summary>

**答案：B。** 這個練習採送出時驗證，因此用 pending 鎖住輸入與重複提交最直接。若改成「輸入時即時查詢」，就需處理舊請求比新請求晚回來的競態，可用取消請求或版本序號只接納最新結果。

</details>

### 2. 閉卷實作契約

先自己寫。最小可驗收版本應滿足：

- `name`、`email`、`handle` 都是 controlled input；文字欄位的 `value` 不在生命週期中從 `undefined` 變成字串。
- 同步驗證先檢查必填與 email 格式；代稱可用性透過 Promise 模擬或真實 API 查詢。
- 送出期間有 `pending` 狀態，不能重複提交；等待時暫時鎖住輸入，回應對應同一份表單值。
- 錯誤文字與欄位透過 `aria-describedby`、`aria-invalid` 關聯；有可見的狀態訊息。
- 驗證失敗後焦點移到第一個錯誤欄位；成功時不要殘留舊錯誤。

<details>
<summary>完成第一版後再看可執行的 React TSX 參考實作</summary>

將下列程式存成 React 專案的 `src/App.tsx` 即可執行。`checkHandle` 用延遲 Promise 模擬 API；`taken` 代表已占用，`network-error` 代表查詢失敗。實際 API 還需要伺服器端再次驗證與唯一性約束，前端結果不能保證最終寫入成功。

```tsx
import { useEffect, useRef, useState, type FormEvent } from "react";

type Field = "name" | "email" | "handle";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const order: Field[] = ["name", "email", "handle"];

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "請輸入姓名";
  if (!values.email.trim()) errors.email = "請輸入 email";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "email 格式不正確";
  }
  if (!values.handle.trim()) errors.handle = "請輸入代稱";
  return errors;
}

async function checkHandle(handle: string): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 350));
  if (handle === "network-error") throw new Error("查詢失敗");
  return handle !== "taken";
}

export default function App() {
  const [values, setValues] = useState<Values>({ name: "", email: "", handle: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [focusTarget, setFocusTarget] = useState<{ field: Field } | null>(null);
  const inFlight = useRef(false);
  const inputs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});

  useEffect(() => {
    if (!pending && focusTarget) inputs.current[focusTarget.field]?.focus();
  }, [pending, focusTarget]);

  function focusFirst(errorsToShow: Errors) {
    const first = order.find((field) => errorsToShow[field]);
    if (first) setFocusTarget({ field: first });
  }

  function change(field: Field, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setMessage("");
    setFocusTarget(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;

    const snapshot = { ...values };
    const nextErrors = validate(snapshot);
    setFocusTarget(null);
    setErrors(nextErrors);
    setMessage("");
    if (order.some((field) => nextErrors[field])) {
      focusFirst(nextErrors);
      return;
    }

    inFlight.current = true;
    setPending(true);
    try {
      const available = await checkHandle(snapshot.handle.trim());
      if (!available) {
        const unavailable = { handle: "此代稱已有人使用" };
        setErrors(unavailable);
        focusFirst(unavailable);
        return;
      }
      setErrors({});
      setMessage(`已驗證 ${snapshot.name.trim()} 的資料，可進入正式提交。`);
    } catch {
      const failed = { handle: "暫時無法驗證代稱，請稍後再試" };
      setErrors(failed);
      focusFirst(failed);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      {order.map((field) => (
        <div key={field}>
          <label htmlFor={field}>{field === "name" ? "姓名" : field === "email" ? "Email" : "代稱"}</label>
          <input
            id={field}
            name={field}
            type={field === "email" ? "email" : "text"}
            ref={(node) => { inputs.current[field] = node; }}
            value={values[field]}
            onChange={(event) => change(field, event.target.value)}
            aria-invalid={Boolean(errors[field])}
            aria-describedby={errors[field] ? `${field}-error` : undefined}
            disabled={pending}
          />
          {errors[field] && <p id={`${field}-error`}>{errors[field]}</p>}
        </div>
      ))}
      <button type="submit" disabled={pending}>{pending ? "驗證中…" : "送出"}</button>
      <p role="status">{message}</p>
    </form>
  );
}
```

這份範例只完成「送出前驗證」的練習，不假裝已呼叫正式提交 API。當查詢結果為「可用」與真正建立帳號之間有時間差，正式寫入仍須由後端驗證唯一性，並明確處理衝突回應。

</details>

### 3. 操作測試與證據

| 操作 | 預期 | 實際結果／證據位置 |
| --- | --- | --- |
| 空白送出 | 三欄顯示錯誤，focus 姓名 | ＿＿＿＿＿＿ |
| 姓名有值、email 錯誤 | focus email，不發非同步請求 | ＿＿＿＿＿＿ |
| 其餘有效、代稱 `taken` | 等待後顯示占用，focus 代稱 | ＿＿＿＿＿＿ |
| 代稱 `network-error` | 顯示可重試錯誤，不當成成功 | ＿＿＿＿＿＿ |
| 代稱可用 | 顯示已驗證訊息，清除舊錯誤 | ＿＿＿＿＿＿ |
| 等待時連按送出 | 只進行一次驗證，按鈕與欄位暫時停用 | ＿＿＿＿＿＿ |

**證據四選一（做過才勾）**

- [ ] 可執行程式：檔案路徑／執行指令／成功畫面：＿＿＿＿＿＿
- [ ] 自動化或手動測試：命令／測試案例／結果：＿＿＿＿＿＿
- [ ] React Profiler：錄製情境、commit 次數與觀察：＿＿＿＿＿＿
- [ ] Debug：中斷點或 log 的狀態轉移、截圖／紀錄：＿＿＿＿＿＿

**React 今日驗收**

- [ ] 三欄值、同步錯誤、async 驗證結果與 pending 狀態可實際操作。
- [ ] 錯誤 focus 與畫面顯示一致；鍵盤操作能看到焦點。
- [ ] 至少一種證據已真正留下；只閱讀參考程式不算完成。
- [ ] 能解釋為何前端查詢「可用」不能取代後端唯一性驗證。

---

## Part 3｜收尾：用自己的話寫 5 句（15 分鐘）

關掉前面解析，用自己的話寫**恰好五句**。每句講一個可驗證的技術判斷，不抄定義，也不以「今天學到很多」充數。建議用以下五個提示；若某項還不會，就誠實寫出卡點。

1. Permutation 固定長度窗口，每次移動必須更新什麼？＿＿＿＿＿＿
2. Minimum Window 何時算有效，何時可縮左界？＿＿＿＿＿＿
3. 表單的同步驗證、非同步驗證和 focus 順序如何銜接？＿＿＿＿＿＿
4. 非同步驗證的競態或重複提交，今天如何處理？＿＿＿＿＿＿
5. Queue 訊息重送時，怎樣避免重複副作用，何時進 DLQ？＿＿＿＿＿＿

寫完再核對：每句都能用今天的程式、測資、狀態圖或 failure case 指到證據；若沒有，改成待補問題，不冒充完成。

### 未完成項與下一個最小動作

| 項目 | 目前狀態／證據 | 下次 20 分鐘內可完成的動作 |
| --- | --- | --- |
| 567 閉卷重寫與測試 | ＿＿＿＿＿＿ | 從空白重寫並跑失敗測資 |
| 76 視窗狀態圖 | ＿＿＿＿＿＿ | 只畫一次有效 → 縮小 → 失效 |
| React 程式或證據 | ＿＿＿＿＿＿ | 跑通一個錯誤 focus 情境並保存結果 |
| System Design 主動產出 | ＿＿＿＿＿＿ | 畫 retry → DLQ 流程或口述一個故障 |

- [ ] 五句都是自己的話；不確定處已標「待驗證」。
- [ ] 未完成項已有具體下一步與證據位置。

---

## Part 4｜每日 System Design × 高併發 Combo：retry、idempotency、DLQ（20 分鐘）

### 今日微題：通知事件處理失敗，該怎麼重試而不重複寄信？

沿用 Day 1 的訂閱情境：API 已接受訂閱，發出 `SubscriptionCreated` 事件；consumer 收到後寄歡迎信。訊息可能在 consumer 寄出信後、回報處理成功前中斷，因此 broker 可能再次交付同一事件。今天要定義**重試哪些失敗、以什麼 key 去重、何時轉入 DLQ，以及如何人工處理**。

### 1. 先辨認三個角色

| 機制 | 白話意思 | 今天要寫出的規則 |
| --- | --- | --- |
| Retry | 暫時失敗時再試一次 | 只重試可能恢復的錯誤；退避加少量隨機延遲，設次數上限 |
| Idempotency | 同一事件再來，不重複造成副作用 | 用穩定 `eventId` 去重；記錄處理狀態，寄信服務若支援也傳相同 key |
| DLQ | 多次失敗後留待檢查的隊列 | 保存原事件、錯誤、次數與時間；告警、分類、修正後有控制地重送 |

**單選｜歡迎信已寄出，但 consumer 尚未 ack 就當機。重開後 broker 再送同一事件，哪個設計較安全？**

- [ ] A. 看到重送就直接再寄一次，因為 broker 不會重複交付。
- [ ] B. 以穩定的事件 ID 記錄處理狀態，外部寄信呼叫也使用可重用的 idempotency key；若外部服務不支援，明確承認仍可能重複並設補救。
- [ ] C. 對所有失敗無限重試，總有一天會成功。

<details>
<summary>自己判斷後再看</summary>

**答案：B。** 只在本地資料庫寫入「已完成」與呼叫外部寄信之間，仍可能發生部分成功；不能僅靠本地去重表就宣稱外部副作用恰好一次。使用供應商支援的 key、可靠狀態查詢或可補償流程，並把剩餘風險說清楚。永久性資料錯誤不該無限重試。

</details>

### 2. 最小設計與失敗路徑

```txt
Producer → Broker → Consumer → 寄信服務
             │          │
             │          ├─ 暫時錯誤 → 延遲重試（有上限、退避與 jitter）
             │          ├─ 已處理 eventId → 不重複執行，直接 ack
             │          └─ 永久錯誤／超過上限 → DLQ → 告警 → 修正 → 受控重送
             └─ ack 只代表該次訊息處理完成；不是寄信服務的跨系統交易保證
```

決策要按錯誤類型分：暫時性逾時、服務短暫不可用可以重試；錯誤 email 地址、無法解析的 schema 應記錄並轉 DLQ 或交由修正流程。DLQ 不是垃圾桶：要能查原始事件、失敗原因、重試次數，並且決定重送前是否已產生副作用。

### 3. 主動產出：至少完成一項

以下是提示，不是已完成的證據。四選一即可；在自己的檔案、紙本或錄音保存結果。

#### [ ] 一張小圖

自行畫 Producer → Broker → Consumer → 寄信服務，標出 `eventId` 檢查、ack、延遲重試、DLQ 與重送入口。

#### [ ] 三個數字

自行訂明假設，例如「每秒 100 筆事件、2% 首次暫時失敗、每筆最多重試 3 次」：先算每秒約多少筆會首次進入重試（`100 × 2% = 2`），再說明若失敗率在每次嘗試間不同或相關，不能直接從這三個數字推出 DLQ 量。記錄你的三個數字、單位與假設。

#### [ ] 一個 Failure Case

寫出「寄信成功但 ack 前 consumer 當機」：觸發條件、使用者可見後果、重送時的去重判斷、如何確認外部寄信結果、何時告警與人工處理。

#### [ ] 3 分鐘口述

```txt
0:00–0:30  事件從哪裡來、成功時承諾什麼
0:30–1:15  哪些錯誤可重試，重試次數與退避怎麼定
1:15–2:00  eventId 如何去重；寄信成功但 ack 失敗怎麼辦
2:00–2:40  何時進 DLQ，誰告警與重送
2:40–3:00  剩餘風險與一個要量測的指標
```

### 今日 System Design 驗收

- [ ] 能區分暫時錯誤與永久錯誤，說出重試上限與退避。
- [ ] 去重 key 穩定；沒有把本地去重誤說成跨系統的 exactly once。
- [ ] DLQ 有告警、檢查與受控重送方式。
- [ ] 已留下四種主動產出至少一項；未完成則加入週末補課清單，不影響下週主線。

---

## 今日結束打卡與週末補課

每列依真實進度勾選；讀過解析、看到程式碼或看懂小圖，不等於自己完成練習。

**NeetCode 150（單選）**

- [ ] 尚未開始／未完成。
- [ ] 567 看提示後完成，76 畫圖仍待補。
- [ ] 567 已閉卷重寫並測試，76 已獨立畫出狀態。

**React 實戰（單選）**

- [ ] 尚未開始／未完成。
- [ ] 表單可操作，但 async validation／focus／證據尚有缺口。
- [ ] 多欄位、async validation、錯誤 focus 都已驗證，且留下一種證據。

**5 句技術筆記（單選）**

- [ ] 未完成。
- [ ] 已寫五句，但至少一句仍待驗證。
- [ ] 已用自己的話寫五句，且標記未完成項。

**System Design 主動產出（單選）**

- [ ] 未完成，已列入週末補課。
- [ ] 已完成小圖／三個數字／failure case／3 分鐘口述至少一項。

### 未完成才加入的週末補課清單

- [ ] 週末 20 分鐘：重寫 567 的失敗測資，補第一版與測試輸出。
- [ ] 週末 15 分鐘：重畫 76 的有效 → 縮小 → 失效狀態。
- [ ] 週末 30 分鐘：補 React 一個缺失路徑並保存程式或驗證證據。
- [ ] 週末 20 分鐘：完成 retry／idempotency／DLQ 小圖或 failure case。
- [ ] 無需補課；以上項目均已完成並留下證據。

明天進入下一個原定主題前，只回看今天標出的卡點；今天 System Design 若未完成，按週末清單補，不更動下週主線。
