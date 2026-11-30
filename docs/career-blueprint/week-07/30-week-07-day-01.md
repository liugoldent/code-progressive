---
sidebar_position: 1
sidebar_label: "Day 1"
slug: "/career-blueprint/week-07-day-01"
title: "第 7 週 Day 1：Evaluate Reverse Polish Notation、React 元件組合與一致性"
description: "140 分鐘日課：閉卷完成 LeetCode 150，整理 props、children、compound component 與 control inversion，並比較 strong 與 eventual consistency。"
tags: [Career, Interview, NeetCode 150, React, System Design]
keywords: ["Evaluate Reverse Polish Notation", "LeetCode 150", "Stack", "props", "children", "compound component", "control inversion", "strong consistency", "eventual consistency"]
---

# 第 7 週 Day 1：RPN、React 元件組合與 Consistency

> 安排日期：2026-10-19；實際練習以當日為準  
> 今日總時數：140 分鐘  
> 本週 NC150 分類：Stack  
> 本週 System Design 主題：Consistency

接續 [第 6 週 Day 3](/docs/career-blueprint/week-06-day-03)。先留下自己的推導、程式與設計，再展開參考解析。知識題先單選；進度題依實際結果勾選。Markdown 勾選清單不會在網站自動保存，請另外保存程式與練習證據。

## 今日完成定義

- [ ] **NeetCode 150｜60 分鐘**：指定 Evaluate Reverse Polish Notation；先讀題與 constraints，說出 brute force／Pattern，再閉卷實作、測 Edge Cases、寫 Big-O。
- [ ] **React 主線｜50 分鐘**：整理 props、children、compound component、control inversion，完成一個可操作的元件組合例子。
- [ ] **收尾｜10 分鐘**：記錄具體卡點，將未完成內容改寫成有時段和驗收方式的週末補課項目。
- [ ] **每日 System Design × 高併發 Combo｜20 分鐘**：比較 strong／eventual consistency，自己完成一張小圖／三個數字／一個 failure case／3 分鐘口述中的至少一項。

題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)。System Design 若未完成，加入週末補課清單；不影響下週主線。

| 時間 | 任務 | 必須留下的證據 |
| --- | --- | --- |
| 20:30–21:30 | Evaluate Reverse Polish Notation | 題意與限制、brute force／Pattern、閉卷程式、測資、Big-O |
| 21:30–22:20 | React 元件組合 | 四個概念的關係、可操作範例與取捨 |
| 22:20–22:30 | 收尾 | 卡點、週末補課時段與驗收方式 |
| 22:30–22:50 | Consistency Combo | strong／eventual 的選擇及至少一項主動產出 |

---

## Part 1｜NeetCode 150：Evaluate Reverse Polish Notation（60 分鐘）

完整的 TypeScript＋Python 三階段題解放在 [LeetCode 150｜Evaluate Reverse Polish Notation](/docs/algorithms/leetcode/f0101-0200/l0150-evaluate-reverse-polish-notation)。先做該頁 Stage A；留下第一次實作後，才看 Stage B。題目原文與限制見 [LeetCode 150](https://leetcode.com/problems/evaluate-reverse-polish-notation/description/)。

### 今日 60 分鐘執行節奏

| 分鐘 | 任務 | 產出 |
| ---: | --- | --- |
| 0–8 | 讀題與 constraints | 重述輸入、輸出、合法性與除法規則 |
| 8–16 | 手算官方範例和自訂測資 | 先寫預期值，不執行程式 |
| 16–24 | 說出 brute force | 描述反覆把 `數字 數字 運算子` 換成結果的做法與成本 |
| 24–32 | 從重複工作推導 Pattern | 說出為何只需保存尚未被使用的值 |
| 32–47 | 閉卷實作 | 任選 TypeScript 或 Python，保留第一版 |
| 47–56 | 測 Edge Cases | 跑下表至少 7 組並記錄修正 |
| 56–60 | 寫 Big-O 與口述 | 說出每輪狀態、運算元順序與除法語意 |

### 1. 先確認題目契約

輸入是反向波蘭表示法的字串陣列 `tokens`。每個 token 是 `+`、`-`、`*`、`/` 之一，或 `-200` 到 `200` 的整數字串。陣列長度為 `1` 到 `10^4`；整個運算式有效，不會除以零，答案與中間結果可用 32-bit 整數表示。除法 **朝零截斷**，例如 `-7 / 2` 是 `-3`，不是 `-4`。回傳一個整數；無須改動輸入。

**單選｜`["4", "13", "5", "/", "+"]` 的值是什麼？**

- [ ] A. `6`，因為先算 `13 / 5`，再加 `4`。
- [ ] B. `3`，因為先算 `4 + 13`。
- [ ] C. `5`，因為整數除法一律向下取整。

<details>
<summary>先手算，再看答案</summary>

**答案：A。** `13 / 5` 朝零截斷為 `2`，最後 `4 + 2 = 6`。運算子在兩個運算元之後。

</details>

### 2. Brute force → Pattern

最直接的做法是反覆掃描 token 陣列，找出相鄰的「兩個數字、後面一個運算子」，算完後用結果取代這三個 token；直到只剩答案。每次掃描／重建最多處理 `n` 個 token，最多進行 `O(n)` 次運算，簡單實作可能花 `O(n²)` 時間，另需 `O(n)` 工作空間。

接著問：掃到運算子時，它需要的只是 **最近還沒被消耗的兩個結果**，不需要每次重新搜尋和搬動整個陣列。先寫自己的 Pattern 名稱與理由，再展開提示。

<details>
<summary>寫下自己的 Pattern 後再看提示</summary>

把尚未被消耗的數字／部分結果放在 stack。數字進來就放上去；運算子進來就取出最近兩個，先取到的是右運算元，後取到的是左運算元。算完把結果放回去。這是從「最近待使用的結果」推導出的後進先出需求。

</details>

### 3. 閉卷實作與 Edge Cases

關閉題解，從空白寫 `evalRPN(tokens)`／`eval_rpn(tokens)`。先保留第一版與花費時間，再跑測資。

| 類別 | `tokens` | 預期 | 檢查點 |
| --- | --- | ---: | --- |
| 官方範例 1 | `["2","1","+","3","*"]` | `9` | 部分結果再參與運算 |
| 官方範例 2 | `["4","13","5","/","+"]` | `6` | 整數除法 |
| 官方範例 3 | `["10","6","9","3","+","-11","*","/","*","17","+","5","+"]` | `22` | 多層計算與負數 |
| 最短輸入 | `["-11"]` | `-11` | 單一數字 |
| 減法順序 | `["5","2","-"]` | `3` | 左右運算元不可交換 |
| 負數除法 | `["-7","2","/"]` | `-3` | 朝零截斷 |
| 除數為負 | `["7","-2","/"]` | `-3` | 朝零截斷 |
| 零結果 | `["0","5","*"]` | `0` | 不要把 `0` 當成空值 |
| 重複運算 | `["3","4","+","2","/"]` | `3` | 前一步結果可再用 |

**單選｜若每個 token 只處理一次，且每次放入／取出都為 `O(1)`，成本為何？**

- [ ] A. 時間 `O(n)`，最壞額外空間 `O(n)`。
- [ ] B. 時間 `O(1)`，因為一次只看一個 token。
- [ ] C. 時間 `O(n²)`，因為任何運算都必須重掃輸入。

<details>
<summary>先寫自己的 Big-O，再看答案</summary>

**答案：A。** `n` 個 token 各處理一次；最多可能先看到約一半的數字 token，所以 stack 最壞保存 `O(n)` 個值。若採用陣列 `push`／`pop`，每次操作為攤銷 `O(1)`。

</details>

### 今日驗收

- [ ] 沒看解答先寫題目契約、brute force 與 Pattern 理由。
- [ ] 閉卷完成一種語言的第一版，保存實際執行結果。
- [ ] 上表至少 7 組通過；失敗時記下是哪個 case 與修正原因。
- [ ] 能說出減法／除法的左右順序，以及負數除法為何要朝零截斷。
- [ ] 寫出時間 `O(n)`、額外空間 `O(n)`，並解釋各項來源。

---

## Part 2｜React 主線：props、children、compound component、control inversion（50 分鐘）

今天做一個「可展開的說明區」。先用 props 與 children 組成基本元件，再讓呼叫端自行決定觸發按鈕和內容，最後比較由元件自己保存開關狀態與由父層控制狀態。參考：[React Passing Props](https://react.dev/learn/passing-props-to-a-component)、[Sharing State](https://react.dev/learn/sharing-state-between-components)、[Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)。

### 今日 50 分鐘執行節奏

| 分鐘 | 任務 | 產出 |
| ---: | --- | --- |
| 0–10 | 畫資料流 | 哪個元件擁有 `open`？哪些資料經 props 傳入？ |
| 10–20 | 完成 props／children 版 | 標題由 prop 傳入，內容由 children 傳入 |
| 20–38 | 完成 compound component 版 | `Disclosure.Trigger` 與 `Disclosure.Content` 可由呼叫端排列 |
| 38–45 | 比較 control inversion | 說出何時把狀態與布局決策交給呼叫端 |
| 45–50 | 操作驗證與口述 | 鍵盤、顯示切換、兩組獨立實例 |

### 1. 四個概念怎麼連在一起？

| 概念 | 白話意思 | 這次例子 |
| --- | --- | --- |
| `props` | 父元件傳給子元件的具名資料與 callback；子元件不可直接改 props | `<Disclosure label="詳情">` 的 `label` |
| `children` | 放在元件標籤之間的 JSX，是一個特殊 prop | `<Disclosure>這段說明</Disclosure>` |
| compound component | 多個子元件共同組成一個功能，通常分享同一份狀態 | `<Disclosure.Trigger />` 與 `<Disclosure.Content />` |
| control inversion | 元件只提供能力，把內容、位置或部分行為決策交給使用它的程式 | 呼叫端決定 Trigger 和 Content 之間放什麼 |

`children` 不等於「子元件可以修改父元件狀態」。它只是父層交給元件的 JSX。若兩個部件要讀同一份 `open`，可以由共同 owner 透過 props 或 Context 傳遞。Context 是傳遞途徑，不會自動替你決定狀態的 owner。

**單選｜想讓父層決定 `<Card>` 裡面顯示什麼，最簡單的介面是？**

- [ ] A. `<Card>{內容}</Card>`，讓 Card 渲染 `children`。
- [ ] B. Card 在內部寫死所有內容，父層無法改。
- [ ] C. Card 直接修改父層傳來的 props。

<details>
<summary>先選，再看答案</summary>

**答案：A。** `children` 適合由呼叫端提供可變的 JSX 內容。需要固定欄位時，具名 props 可能更清楚。

</details>

### 2. 先寫一個最小組合版

閉卷先做：`InfoCard` 收 `title` 與 `children`；父層可用同一個元件渲染兩張不同內容的卡片。

<details>
<summary>自己寫完，再核對參考版</summary>

```tsx
import type { ReactNode } from 'react';

function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

function Example() {
  return (
    <>
      <InfoCard title="費用">可在結帳前確認總額。</InfoCard>
      <InfoCard title="配送"><strong>假日</strong>可能延後。</InfoCard>
    </>
  );
}
```

</details>

### 3. Compound component：共用狀態，但開放排列

練習契約：`Disclosure` 保存 `open`；`Disclosure.Trigger` 切換狀態；`Disclosure.Content` 依狀態顯示。Context 可以讓兩個部件讀到同一個 owner，不需逐層轉交 props。先自己寫，再看參考。

<details>
<summary>完成第一版後，再看可執行參考</summary>

```tsx
import { createContext, useContext, useId, useState } from 'react';
import type { ReactNode } from 'react';

type DisclosureState = {
  open: boolean;
  toggle: () => void;
  contentId: string;
};

const DisclosureContext = createContext<DisclosureState | null>(null);

function useDisclosure() {
  const value = useContext(DisclosureContext);
  if (!value) throw new Error('Disclosure parts must be inside Disclosure');
  return value;
}

function Disclosure({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  return (
    <DisclosureContext.Provider value={{ open, toggle: () => setOpen(value => !value), contentId }}>
      {children}
    </DisclosureContext.Provider>
  );
}

Disclosure.Trigger = function Trigger({ children }: { children: ReactNode }) {
  const { open, toggle, contentId } = useDisclosure();
  return <button type="button" aria-expanded={open} aria-controls={contentId} onClick={toggle}>{children}</button>;
};

Disclosure.Content = function Content({ children }: { children: ReactNode }) {
  const { open, contentId } = useDisclosure();
  return <div id={contentId} hidden={!open}>{children}</div>;
};

function Example() {
  return (
    <Disclosure>
      <Disclosure.Trigger>查看配送說明</Disclosure.Trigger>
      <p>下單前請確認地址。</p>
      <Disclosure.Content>假日配送可能延後。</Disclosure.Content>
    </Disclosure>
  );
}
```

呼叫端能安排觸發器、說明文字與內容的位置；狀態仍由 `Disclosure` 持有。`hidden` 會保留內容元件的掛載狀態；若關閉時必須卸載內容，應改成條件渲染並確認焦點／狀態需求。

</details>

### 4. Control inversion 的界線

上面的例子把 **內容與排列** 交給呼叫端，但 `open` 仍由 `Disclosure` 保存。若父層要在路由切換時關閉所有說明區，或一次只允許一個展開，便要把 `open` 與 `onOpenChange` 作為 props，讓父層成為狀態 owner。這是另一層控制權轉移；不要把「用了 children」誤認為父層已控制全部行為。

**單選｜父層要控制兩個 Disclosure 只能開一個，哪個設計較合適？**

- [ ] A. 每個 Disclosure 各自保存 `open`，父層直接修改其內部 state。
- [ ] B. 父層保存目前開啟的 ID，以 `open` 和 `onOpenChange` 傳給各組元件。
- [ ] C. 把 `children` 改成字串，狀態就會自動同步。

<details>
<summary>先選，再看答案與取捨</summary>

**答案：B。** 需要跨組協調時，將狀態提升到共同 owner。代價是呼叫端需管理狀態與 callback；若各組完全獨立，內部 state 版較簡單。

</details>

### React 今日驗收

- [ ] 能說明 props 與 children 的關係，且沒有修改 props。
- [ ] 兩張 `InfoCard` 可顯示不同內容。
- [ ] `Disclosure.Trigger` 可用滑鼠與鍵盤切換；`aria-expanded` 與內容可見性一致。
- [ ] 兩個 Disclosure 實例的狀態互不干擾。
- [ ] 能說出何時選簡單 props／children，何時才值得用 compound component 或提升狀態。

---

## Part 3｜收尾：卡點與週末補課（10 分鐘）

前 5 分鐘標出具體卡點；後 5 分鐘為未完成項指定時段和驗收方式。排入清單不等於完成。

**今天卡在哪一步？（依實際情況勾選）**

- [ ] 演算法：無法解釋每次重掃／重建陣列的成本。
- [ ] 演算法：減法／除法的左右順序或負數截斷錯誤。
- [ ] React：不清楚 `children`、Context 與 state owner 各負責什麼。
- [ ] React：Trigger／Content 不能同步切換，或鍵盤操作失敗。
- [ ] System Design：無法指出哪種讀取可以接受舊值。
- [ ] 今日沒有待補項目。

**未完成才加入週末補課（可複選）**

- [ ] 週六 30 分鐘：閉卷重寫 LeetCode 150，跑本頁至少 7 組測資，口述左右運算元與 Big-O。
- [ ] 週六 25 分鐘：重做 InfoCard 與 Disclosure，操作兩個獨立實例，說出哪一層擁有 `open`。
- [ ] 週日 20 分鐘：用自己的案例重做 strong／eventual 比較，完成一項主動產出並錄 3 分鐘口述或留下圖／數字／failure case。
- [ ] 全部完成，無需補課。

若實際週末時段不同，在自己的紀錄中改成確定的日期／時間；保留「做什麼、如何驗收」。System Design 未完成只進週末補課清單，不影響下週主線。

---

## Part 4｜每日 System Design × 高併發 Combo：Consistency（20 分鐘）

### 今日微題：比較 strong／eventual consistency

情境：使用者更新商品庫存後，有人立刻讀取庫存。**Strong consistency** 在本題指：成功寫入後，後續符合該讀取保證的請求會看到最新已完成的寫入；**eventual consistency** 指：複本可能短暫回舊值，在沒有持續新寫入且同步正常時，最後會收斂到新值。比較時要說明讀哪個資料來源、成功回應的時點，以及使用者可否容忍舊值；不能只貼兩個名詞。

| 分鐘 | 任務 | 產出 |
| ---: | --- | --- |
| 0–4 | 定義讀寫契約 | 哪個資料是權威？寫入何時算成功？ |
| 4–9 | 比較兩種一致性 | 同一筆寫入後立刻讀，可能看到什麼？ |
| 9–13 | 選業務情境 | 庫存扣減、商品瀏覽數各需要什麼？ |
| 13–18 | 主動產出四選一 | 自畫圖、自算數字、自訂 failure case 或口述 |
| 18–20 | 核對失敗與代價 | 延遲、容量、舊資料、恢復條件 |

### 1. 先選，再看參考判斷

| 讀取情境 | 自己選：strong／eventual | 必須說明的原因 |
| --- | --- | --- |
| 結帳前判斷最後一件商品是否還能售出 | □ strong　□ eventual | 舊值會不會造成超賣？真正防線在哪裡？ |
| 商品頁顯示「已有多少人瀏覽」 | □ strong　□ eventual | 數秒舊值是否影響交易正確性？ |
| 使用者剛更新自己的地址，立刻回到設定頁 | □ strong　□ eventual | 產品是否承諾 read-your-writes？ |

**單選｜主資料庫已成功扣掉最後一件庫存，舊複本仍顯示 1 件，哪個說法最準確？**

- [ ] A. 複本可能短暫回舊值；結帳仍須由權威寫入與原子條件檢查保護。
- [ ] B. eventual consistency 代表複本永遠不會更新。
- [ ] C. 商品頁顯示 1 件，就保證結帳一定成功。

<details>
<summary>先完成自己的判斷，再看答案</summary>

**答案：A。** eventual 允許讀到短暫舊值；顯示層的讀取保證不能取代扣減庫存時的原子條件。對不能容忍舊資料的流程，選擇支援所需保證的權威讀取與寫入機制。

</details>

比較時可用一個具體服務作例子：[DynamoDB 讀取一致性文件](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html)說明，同區域 table／local secondary index 可選 strongly consistent read；global secondary index 與 stream 只支援 eventual read。這是該服務的能力範圍，不能推論所有跨服務快取或複本都能用一個讀取選項變成 strong。

### 2. 主動產出：至少完成一項

以下是提示與核對材料。要自己畫、算、寫或講並保存結果，才算完成。

#### [ ] 一張小圖

畫出 `Client → Primary → Replica → Client`，標記寫入成功、複本同步、兩次讀取的位置，以及哪次可能看到舊值。

<details>
<summary>自己畫完，再看參考圖</summary>

```txt
時間 t0                 t1                      t2
Client ──寫庫存 1→0──▶ Primary ──成功回應
                            └─複製中──▶ Replica（仍是 1）
Client ──立即讀 Replica ───────────────────────▶ 可能讀到 1
                               Replica 更新為 0 後再讀 → 0
```

圖只是「非同步複製」的練習模型，實際產品要查其讀取保證與複製路徑。

</details>

#### [ ] 三個數字

自己假設並寫單位：①每秒讀取量、②其中可接受 eventual 的比例、③每筆強一致讀取的相對容量成本。計算把可容忍舊值的讀取改走 eventual 後，理論上節省多少容量；明說這是練習假設，不能當成實際成本。

<details>
<summary>自己算完，再看參考數字</summary>

以 DynamoDB **不超過 4 KB 的 table item** 為例，假設每秒 1,000 次讀取，其中 80% 可接受 eventual：strong 每次 1 read unit，eventual 每次 0.5 read unit。全用 strong 約 `1,000 × 1 = 1,000 units/s`；混合後約 `200 × 1 + 800 × 0.5 = 600 units/s`，差 `400 units/s`。這是依該服務容量單位作的簡化估算，未計入項目大小、查詢方式、定價模式或快取。詳見 [DynamoDB read units 文件](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/read-write-operations.html)。

</details>

#### [ ] 一個 Failure Case

寫出「觸發 → 觀察到的舊值 → 對使用者的影響 → 防護 → 恢復驗證」。至少說明為何不能讓顯示的庫存值直接決定交易結果。

<details>
<summary>自己寫完，再看參考情境</summary>

Primary 庫存已從 1 扣到 0，Replica 尚未同步，商品頁仍顯示「剩 1 件」。第二位使用者按結帳；後端以權威資料的原子條件扣減檢查拒絕這次購買，回明確的缺貨訊息。監看複製延遲與「顯示有貨但結帳缺貨」比率；Replica 追上後確認讀值為 0。若產品不接受這個體驗，商品頁也需改用符合新鮮度要求的讀取路徑，並評估成本與可用性。

</details>

#### [ ] 3 分鐘口述

```txt
0:00–0:40  定義寫入成功、權威資料與讀取來源。
0:40–1:20  用 1→0 的庫存例子說明 strong／eventual 立刻讀的差異。
1:20–2:10  判斷結帳與瀏覽數的需求，說出原子扣減防線。
2:10–3:00  說一個複製延遲 failure case、成本與恢復驗證。
```

### 今日 System Design 驗收

- [ ] 能說出 strong／eventual 對「成功寫入後立刻讀」的不同承諾。
- [ ] 能分開商品頁顯示與結帳扣減的正確性要求。
- [ ] 至少完成一項自己的小圖、三個數字、failure case 或 3 分鐘口述。
- [ ] 未完成項已加入週末補課清單，不延後下週主線。

---

## 今日結束打卡

每題依實際證據選一個狀態；看懂參考解析不等於已閉卷完成。

**LeetCode 150（單選）**

- [ ] 尚未開始／未完成。
- [ ] 看提示後完成，還需閉卷重做。
- [ ] 已閉卷實作、測 Edge Cases 並寫 Big-O。

**React 元件組合（單選）**

- [ ] 尚未開始／未完成。
- [ ] 已整理概念，但尚未操作驗證。
- [ ] 已完成 InfoCard／Disclosure，並能說明狀態 owner 與控制權。

**Consistency Combo（單選）**

- [ ] 尚未開始／未完成，已加入週末補課。
- [ ] 已比較概念，但尚未留下主動產出，已加入週末補課。
- [ ] 已完成比較與至少一項主動產出。

**本次學習時間（單選）**

- [ ] 少於 140 分鐘。
- [ ] 約 140 分鐘。
- [ ] 超過 140 分鐘。
- [ ] 未計時。

明天開始前，閉卷回答：減法為何先取出的值是右運算元？`children` 和 Context 各負責什麼？哪種讀取可以容忍複本短暫舊值？
