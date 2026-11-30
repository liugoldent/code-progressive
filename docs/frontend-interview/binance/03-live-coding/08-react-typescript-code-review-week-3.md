---
sidebar_position: 8
sidebar_label: "第 3 週：型別與渲染"
slug: "/frontend-interview/binance/react-typescript-code-review-week-3"
title: "第 3 週：React / TypeScript 型別與渲染判讀"
description: "七道進階程式碼判讀題，練習 reducer、memo、Context、外部 store、Transition、deferred value 與 ref。"
tags: [React, TypeScript, Interview, Debugging]
---

# 第 3 週：型別與渲染判讀

[系列總覽](/docs/frontend-interview/binance/react-live-interview-series) · [第 1 週：基礎除錯](/docs/frontend-interview/binance/react-typescript-code-review-week) · [第 2 週：資料流與 Effect](/docs/frontend-interview/binance/react-typescript-code-review-week-2) · **第 3 週：型別與渲染** · [第 4 週：交易情境整合](/docs/frontend-interview/binance/react-typescript-code-review-week-4)

每天先預測畫面或 render 行為，再區分 correctness 與效能問題。以下假設 React 18、TypeScript strict mode；題目是自編練習，不代表特定公司的正式面試題。

| 天數 | 主題 | 要抓的問題 |
| --- | --- | --- |
| Day 15 | Reducer action union | action payload 沒有型別關聯 |
| Day 16 | `React.memo` | 新物件 prop 使 memo 失效 |
| Day 17 | `useCallback` | 穩定函式卻讀取過期 state |
| Day 18 | Context | 高頻資料拖動所有 consumer |
| Day 19 | `useSyncExternalStore` | snapshot 每次都是新參照 |
| Day 20 | `startTransition` | 重計算仍阻塞輸入事件 |
| Day 21 | `useRef` | mutable ref 更新不會觸發 render |

## Day 15：Reducer 收到錯誤 payload

```ts
type State = { quantity: number; symbol: string };
type Action = { type: "setQuantity" | "setSymbol"; value: number | string };

function reducer(state: State, action: Action): State {
  if (action.type === "setQuantity") {
    return { ...state, quantity: action.value as number };
  }
  return { ...state, symbol: action.value as string };
}

reducer({ quantity: 1, symbol: "BTC" }, { type: "setQuantity", value: "lots" });
```

為何 TypeScript 沒擋下最後一行？寫出不需要 `as` 的 action 型別，並考慮新增 action 時如何發現未處理分支。

<details>
<summary>展開 Day 15 解析</summary>

原型別只說 `type` 和 `value` 各自可能有哪些值，沒有約束兩者的配對；`as number` 也不會轉換執行時的 `"lots"`。改成 discriminated union：

```ts
type Action =
  | { type: "setQuantity"; value: number }
  | { type: "setSymbol"; value: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "setQuantity": return { ...state, quantity: action.value };
    case "setSymbol": return { ...state, symbol: action.value };
    default: {
      const unreachable: never = action;
      return unreachable;
    }
  }
}
```

錯誤配對會在編譯期被拒絕；將來增加 action，`never` 檢查會提示 reducer 尚未處理。若 action 由外部 JSON 建立，仍要先做 runtime 驗證。

</details>

## Day 16：加了 memo，列表還是全部重新渲染

```tsx
import { memo, useState } from "react";

const Price = memo(function Price({ quote }: { quote: { value: number } }) {
  return <span>{quote.value}</span>;
});

export function Board() {
  const [count, setCount] = useState(0);
  return <>
    <button onClick={() => setCount((n) => n + 1)}>{count}</button>
    <Price quote={{ value: 100 }} />
  </>;
}
```

點按計數按鈕時 `Price` 為何仍會 render？請給出最簡單的修改，並說明什麼情況下不值得加 `memo`。

<details>
<summary>展開 Day 16 解析</summary>

`Board` 每次 render 都建立新的 `{ value: 100 }` 物件。`memo` 預設淺比較 prop，兩次 `quote` 參照不同，因此不會跳過子元件 render。最簡單是傳 primitive：`<Price value={100} />`，子元件收 `value: number`。若真正資料是物件，維持穩定參照也要以正確的資料生命週期為前提。小元件 render 成本低時，先量測再決定是否需要 `memo`；它不能修正錯誤的資料流。驗證父層只改 `count`，以及報價真的改變時。

</details>

## Day 17：穩定 callback 反而永遠加不到二

```tsx
import { useCallback, useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);
  const increment = useCallback(() => setCount(count + 1), []);
  return <button onClick={increment}>{count}</button>;
}
```

連點三次會顯示什麼？若 callback 需要保持穩定，如何修正而不依賴 `count`？

<details>
<summary>展開 Day 17 解析</summary>

空 dependency 陣列讓函式一直保留初次 render 的 `count=0`。每次點擊都要求設成 `1`，因此顯示停在 1。這是 correctness 問題，不是 memo 效能問題。用 updater 可移除對 `count` 的讀取：`const increment = useCallback(() => setCount((n) => n + 1), []);`。若不需要穩定函式參照，直接寫事件處理函式更簡單。驗證三次點擊依序 1、2、3。

</details>

## Day 18：只看主題的元件跟著行情一直更新

```tsx
import { createContext, useContext } from "react";

const AppContext = createContext({ theme: "dark", price: 0 });

function ThemeLabel() {
  const { theme } = useContext(AppContext);
  return <span>{theme}</span>;
}

function Screen({ price }: { price: number }) {
  return <AppContext.Provider value={{ theme: "dark", price }}><ThemeLabel /></AppContext.Provider>;
}
```

`price` 每秒更新多次，`ThemeLabel` 會如何？`React.memo(ThemeLabel)` 是否足夠？

<details>
<summary>展開 Day 18 解析</summary>

Provider 的 `value` 隨 `price` 更新而改變，所有使用這個 Context 的 consumer 都會收到更新，即使 `ThemeLabel` 只讀 `theme`。`memo` 不能阻止由 Context 變化觸發的 render。可依更新頻率與責任拆成 `ThemeContext` 與 `PriceContext`，讓只讀主題的元件不訂閱行情；但在這個範例中 `Screen` 仍會隨 `price` render，其子元件也可能跟著 render，因此還要把主題子樹移出高頻更新的父層，或在拆分 Context 後對純展示子元件使用 `memo`。若把兩者硬塞在同一 Context 後只對整個 value 做 `useMemo`，`price` 一變仍會產生新值。用 Profiler 或 render 計數驗證拆分前後，再判斷是否值得優化。

</details>

## Day 19：外部 store 的 snapshot 一直是新物件

```tsx
import { useSyncExternalStore } from "react";

const store = {
  price: 100,
  subscribe(listener: () => void) {
    window.addEventListener("price-change", listener);
    return () => window.removeEventListener("price-change", listener);
  },
};

function Price() {
  const quote = useSyncExternalStore(store.subscribe, () => ({ price: store.price }));
  return <output>{quote.price}</output>;
}
```

即使 `store.price` 沒變，`getSnapshot` 的回傳值有何問題？如何以最小改動讓 snapshot 穩定？

<details>
<summary>展開 Day 19 解析</summary>

`getSnapshot` 每次都建立新物件。React 用 `Object.is` 比較 snapshot，會以為外部資料一直變，可能持續重新 render，並出現快取 snapshot 的警告。此例只需要數值，直接回傳 `store.price`：

```tsx
const price = useSyncExternalStore(store.subscribe, () => store.price);
return <output>{price}</output>;
```

若需要物件，store 應在資料真正改變時才更新不可變 snapshot，平時回傳同一參照。瀏覽器以外的 SSR 場景還需要合適的 `getServerSnapshot`。驗證無資料變動時不反覆 render、觸發 `price-change` 後有更新。

</details>

## Day 20：用了 Transition，輸入仍然卡住

```tsx
import { startTransition, useState } from "react";

export function Search({ rows }: { rows: string[] }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<string[]>([]);

  function onChange(value: string) {
    setQuery(value);
    const next = rows.filter((row) => expensiveMatch(row, value));
    startTransition(() => setResult(next));
  }

  return <><input value={query} onChange={(e) => onChange(e.target.value)} />{result.length}</>;
}

declare function expensiveMatch(row: string, query: string): boolean;
```

真正耗時的工作在哪裡執行？為何包住 `setResult` 無法讓這段同步篩選不阻塞事件？

<details>
<summary>展開 Day 20 解析</summary>

`rows.filter(...)` 在事件處理函式中同步跑完，之後才呼叫 `startTransition`；Transition 只標記其中的 state 更新優先級，不會把前面的計算移到背景執行。可讓查詢文字保持即時，將衍生結果放在 render 中配合 `useDeferredValue(query)`，使較重的結果 render 能讓位；資料量非常大時，仍可能需要索引、分頁或 Web Worker 才能避免主執行緒工作過重。不要用 Transition 控制受控輸入框本身的更新。驗證長列表下輸入延遲，並量測篩選與 render 各花多少時間。

</details>

## Day 21：ref 裡的數字變了，畫面沒變

```tsx
import { useRef } from "react";

export function Clicks() {
  const clicks = useRef(0);
  return <button onClick={() => { clicks.current += 1; }}>{clicks.current}</button>;
}
```

點按後 `clicks.current` 與畫面分別如何？什麼資料適合放 ref？

<details>
<summary>展開 Day 21 解析</summary>

點擊會改變 `clicks.current`，但 ref 變動不會安排重新 render，畫面通常仍是初始的 0；下一次因其他原因 render 才可能顯示新值。畫面要追蹤的數字應用 `useState` 和 functional updater。ref 適合保存 timer id、DOM 節點或不需直接顯示的可變值。驗證每次點擊畫面應即時加一；若改用 state，`setClicks((n) => n + 1)` 即可。

</details>
