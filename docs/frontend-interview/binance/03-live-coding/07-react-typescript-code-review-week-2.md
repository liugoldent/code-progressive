---
sidebar_position: 7
sidebar_label: "第 2 週：資料流與 Effect"
slug: "/frontend-interview/binance/react-typescript-code-review-week-2"
title: "第 2 週：React / TypeScript 資料流與 Effect 判讀"
description: "七道 React 與 TypeScript 程式碼判讀題，練習表單 draft、不可變更新、Effect 清理、非同步狀態與型別邊界。"
tags: [React, TypeScript, Interview, Debugging]
---

# 第 2 週：資料流與 Effect 判讀

[系列總覽](/docs/frontend-interview/binance/react-live-interview-series) · [第 1 週：基礎除錯](/docs/frontend-interview/binance/react-typescript-code-review-week) · **第 2 週：資料流與 Effect** · [第 3 週：型別與渲染](/docs/frontend-interview/binance/react-typescript-code-review-week-3) · [第 4 週：交易情境整合](/docs/frontend-interview/binance/react-typescript-code-review-week-4)

延續第一週的作答方式：每天先花 15～20 分鐘閉卷預測症狀、指出根因，再提出最小修正與驗證案例。題目假設 React 18、TypeScript strict mode；API 與事件來源均為練習用的簡化介面。這些是自編練習題，並非 Binance 官方題目。

| 天數 | 主題 | 要抓的問題 |
| --- | --- | --- |
| Day 8 | Prop 初始化 state | 切換資料後表單仍是舊草稿 |
| Day 9 | 不可變更新 | 改了陣列內容卻沒有重新渲染 |
| Day 10 | Effect 事件監聽 | 監聽器洩漏與舊 closure |
| Day 11 | 非同步狀態歸屬 | 舊請求關掉新請求的 loading |
| Day 12 | TypeScript DOM 事件 | `target` 不保證是監聽的節點 |
| Day 13 | 表單狀態 union | loading、成功與失敗互相矛盾 |
| Day 14 | Hook 呼叫順序 | 提早 return 導致 Hook 順序改變 |

## Day 8：切換訂單後仍編輯上一筆備註

```tsx
import { useState } from "react";

type Order = { id: string; note: string };

export function NoteEditor({ order }: { order: Order }) {
  const [draft, setDraft] = useState(order.note);
  return <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />;
}
```

父元件從訂單 A 切成 B，但沿用同一個 `NoteEditor`。畫面顯示什麼？若使用者正在編輯 A 時，A 的伺服器資料背景更新，草稿又應如何處理？

<details>
<summary>展開 Day 8 解析</summary>

`useState(order.note)` 只在這個元件 instance 初次掛載時採用初始值；後續 prop 改變不會重設 `draft`。因此 B 可能顯示 A 的草稿。先決定產品規則：若切換訂單就應放棄舊草稿，在父層用 `<NoteEditor key={order.id} order={order} />`，讓不同訂單擁有不同 instance。若每筆草稿要切回來仍保留，應由父層以 `order.id` 儲存草稿。背景更新同一筆 A 時，不能單憑 prop 改變就覆蓋使用者輸入；要明定衝突處理方式。驗證 A → B → A，以及編輯中收到 A 新資料。

</details>

## Day 9：改了價格，總額卻沒刷新

```tsx
import { useState } from "react";

type Item = { id: string; price: number };

export function Cart() {
  const [items, setItems] = useState<Item[]>([{ id: "a", price: 100 }]);

  function discount() {
    items[0].price = 80;
    setItems(items);
  }

  return <button onClick={discount}>總額：{items.reduce((sum, item) => sum + item.price, 0)}</button>;
}
```

點擊後 state 內部與畫面各可能如何？為什麼 `setItems(items)` 不等於通知 React「內容變了」？

<details>
<summary>展開 Day 9 解析</summary>

程式直接改了原陣列裡的物件，接著把**同一個陣列參照**交回 setter。React 可用 `Object.is` 判斷 state 值沒有變，因而跳過這次更新；畫面可能仍顯示 100，之後其他原因觸發 render 又突然顯示 80。更糟的是，舊 snapshot 也被改動，讓除錯困難。最小修正是同時建立新陣列與新物件：

```tsx
setItems((current) => current.map((item) =>
  item.id === "a" ? { ...item, price: 80 } : item
));
```

驗證點擊後立即顯示 80，且未修改其他項目。真實交易金額的精度需另行處理。

</details>

## Day 10：快捷鍵越按越多次

```tsx
import { useEffect, useState } from "react";

export function ShortcutCounter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    window.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp") setCount(count + 1);
    });
  }, [count]);

  return <output>{count}</output>;
}
```

連按上鍵時會留下多少監聽器？為什麼這題同時有 cleanup 與 closure 問題？

<details>
<summary>展開 Day 10 解析</summary>

每次 `count` 變化，Effect 重新執行並新增監聽器，卻從未移除前一次的監聽器。各監聽器還會讀取建立時的 `count` snapshot；它們可能依序要求設成不同的舊值。使用 functional updater 後，Effect 不必讀 `count`，因此可只註冊一次，並用**同一個函式參照**清理：

```tsx
useEffect(() => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowUp") setCount((current) => current + 1);
  };
  window.addEventListener("keydown", onKeyDown);
  return () => window.removeEventListener("keydown", onKeyDown);
}, []);
```

驗證連按、卸載後再按，以及開發環境 Strict Mode 的額外 setup/cleanup。

</details>

## Day 11：新請求還在跑，載入提示卻消失了

```tsx
import { useEffect, useState } from "react";

declare function loadTrades(symbol: string): Promise<string[]>;

export function Trades({ symbol }: { symbol: string }) {
  const [trades, setTrades] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    loadTrades(symbol)
      .then(setTrades)
      .finally(() => setLoading(false));
  }, [symbol]);

  return <p>{loading ? "載入中" : trades.join(", ")}</p>;
}
```

A 請求開始後切到 B；A 先結束，B 還沒結束。預測畫面，並處理 Promise 失敗。

<details>
<summary>展開 Day 11 解析</summary>

A 的 `finally` 會把共用 `loading` 設為 `false`，雖然 B 仍在執行；A 的 `then` 也可能把 A 資料寫進 B 畫面。每次 Effect 的結果只能更新自己所屬的請求版本。可用 `ignore` flag 清理，並加上錯誤狀態；不可取消的 Promise 仍會執行，但不再採用過期結果：

```tsx
useEffect(() => {
  let ignore = false;
  setLoading(true);
  setTrades([]);
  loadTrades(symbol).then(
    (next) => { if (!ignore) setTrades(next); },
    () => { if (!ignore) setTrades([]); /* 同時呈現錯誤訊息 */ },
  ).finally(() => { if (!ignore) setLoading(false); });
  return () => { ignore = true; };
}, [symbol]);
```

正式實作可用單一 `{ symbol, status, data, error }` 狀態，讓畫面檢查資料歸屬。驗證 A 慢 B 快、A 快 B 慢、B 失敗與卸載。

</details>

## Day 12：點到子元素，型別斷言就失效

```tsx
function CopyButton() {
  function copy(event: React.MouseEvent<HTMLButtonElement>) {
    const button = event.target as HTMLButtonElement;
    button.disabled = true;
  }

  return <button onClick={copy}><span>複製</span></button>;
}
```

點擊文字時 `event.target` 可能是什麼？如何取得真正掛監聽器的按鈕？若複製動作是非同步的，還應考慮什麼？

<details>
<summary>展開 Day 12 解析</summary>

`target` 是事件起源節點，可能是 `span`；`as HTMLButtonElement` 不做執行期檢查，直接寫 `disabled` 可能只是在錯誤元素上設屬性。`event.currentTarget` 才是目前處理此事件的按鈕，可寫 `const button = event.currentTarget`。若要在 `await` 之後操作按鈕，先保存這個節點參照；但通常更適合用 React 的 `pending` state 控制 `disabled`，並在成功與失敗時恢復。驗證點按文字與按鈕空白處，以及複製失敗。

</details>

## Day 13：失敗訊息和成功資料同時存在

```ts
type SaveState = {
  loading: boolean;
  data?: { id: string };
  error?: string;
};

const state: SaveState = {
  loading: true,
  data: { id: "42" },
  error: "儲存失敗",
};
```

這個物件可以通過型別檢查，但 UI 應顯示哪一種狀態？重寫型別，讓每個分支只保留合法欄位。

<details>
<summary>展開 Day 13 解析</summary>

三個彼此獨立的欄位允許矛盾組合。用判別式 union 表示狀態機，再依 `status` 渲染：

```ts
type SaveState =
  | { status: "idle" }
  | { status: "pending" }
  | { status: "success"; data: { id: string } }
  | { status: "error"; message: string };
```

這讓 `pending` 同時帶成功資料與錯誤訊息的物件在編譯期被拒絕。非同步回應仍須處理競態；union 只約束單一狀態的形狀。驗證四種狀態的渲染與過期請求回來的情境。

</details>

## Day 14：有資料時才呼叫 Hook

```tsx
import { useEffect, useState } from "react";

export function Detail({ id }: { id: string | null }) {
  if (id === null) return <p>請選擇訂單</p>;

  const [detail, setDetail] = useState<string | null>(null);
  useEffect(() => {
    setDetail(id);
  }, [id]);

  return <p>{detail ?? "載入中"}</p>;
}
```

當 `id` 從有值變成 `null`，再變回有值，這段程式違反哪條 Hook 規則？給出兩種修正方向。

<details>
<summary>展開 Day 14 解析</summary>

同一個元件有時在第一個 Hook 前 return，有時呼叫兩個 Hook，破壞每次 render 的 Hook 順序；React 可能報「Rendered fewer/more hooks than expected」。一種修正是所有 Hook 都放在條件 return 前，並在 Effect 內判斷 `id`；另一種是拆子元件，父層條件渲染 `<SelectedDetail key={id} id={id} />`，讓子元件每次掛載都有完整 Hook 順序。此題的 `detail` 只是 `id` 的副本，實際上可直接顯示 `id`，省去 state 和 Effect。驗證有值 → 無值 → 有值，並確認沒有舊資料閃現。

</details>
