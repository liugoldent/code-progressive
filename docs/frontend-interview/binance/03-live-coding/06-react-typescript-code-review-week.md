---
sidebar_position: 6
sidebar_label: "第 1 週：React / TS 判讀"
slug: "/frontend-interview/binance/react-typescript-code-review-week"
title: "第 1 週：React / TypeScript 程式碼判讀面試練習"
description: "每天一題，練習閱讀 React 與 TypeScript 程式碼、預測錯誤、定位根因與提出最小修正。"
tags:
  - React
  - TypeScript
  - Interview
  - Debugging
---

# 第 1 週：React / TypeScript 程式碼判讀面試練習

[系列總覽](/docs/frontend-interview/binance/react-live-interview-series) · **第 1 週：基礎除錯** · [第 2 週：資料流與 Effect](/docs/frontend-interview/binance/react-typescript-code-review-week-2) · [第 3 週：型別與渲染](/docs/frontend-interview/binance/react-typescript-code-review-week-3) · [第 4 週：交易情境整合](/docs/frontend-interview/binance/react-typescript-code-review-week-4)

這組練習依「面試可能更重視讀 code 找問題」的準備方向設計，**不是 Binance 官方題目，也不代表已確認的面試形式**。每天一題，先看程式碼口述診斷，再展開題目下方的解析。題目都假設 React function component、TypeScript strict mode；沒有特別說明時，以 React 18 的一般瀏覽器環境推導。

## 作答方式

每天花 15～20 分鐘，先閉卷回答三件事：

1. **症狀**：在什麼操作或資料順序下出錯？先舉一個具體例子。
2. **根因**：指出有問題的行或資料流，區分型別錯誤與執行時錯誤。
3. **修正**：說出最小可行改法，再補一個驗證情境。

建議把答案寫在自己的筆記中，完成七題後再重做一次，只用 60 秒口述每題。

| 天數 | 主題 | 主要要找的問題 |
| --- | --- | --- |
| Day 1 | React state snapshot | 連續更新計數遺失 |
| Day 2 | Effect + async | 舊請求覆蓋新交易對 |
| Day 3 | List identity | 排序後列內狀態錯位 |
| Day 4 | TypeScript API 邊界 | `as` 掩蓋不可信資料 |
| Day 5 | `useMemo` dependencies | 畫面顯示過期計算結果 |
| Day 6 | Discriminated union | 錯誤狀態被當成成功資料 |
| Day 7 | React + TypeScript 即時資料 | 訂閱生命週期與序號缺口 |

## 每日題目與摺疊解析

### Day 1：快速連按為什麼只加一？

```tsx
import { useState } from "react";

export function QuantityButton() {
  const [quantity, setQuantity] = useState(0);

  function addTwo() {
    setQuantity(quantity + 1);
    setQuantity(quantity + 1);
  }

  return <button onClick={addTwo}>數量：{quantity}</button>;
}
```

產品希望每次點擊增加 2。預測按一次後的數字，指出兩次 setter 讀到的值，以及最小修正。

<details>
<summary>展開 Day 1 解析</summary>

**先推執行順序。** 初次 render 的 `quantity` 是 `0`。按鈕事件執行時，`addTwo` 讀到的是這次 render 的 snapshot；呼叫第一個 setter 不會立刻把函式裡的 `quantity` 變成 `1`。因此兩行算出的都是 `0 + 1`，相當於依序要求 React 把狀態設為 `1`、再設為 `1`，最後畫面是 `1`。下一次點擊會從新的 snapshot `1` 出發，結果變成 `2`，仍然每次只加一。

**根因與修正。** 當新值依賴前一個值時，應把「怎麼更新」交給 setter 的 updater function。React 處理更新佇列時，第二個 updater 會接到第一個 updater 算出的值：

```tsx
function addTwo() {
  setQuantity((current) => current + 1);
  setQuantity((current) => current + 1);
}
```

這不是 setter 少執行一次，也不需要靠 `await` 等待 render。驗證時從 `0` 開始連點兩次，畫面應依序顯示 `2`、`4`；若需求只是固定加二，寫一個 `setQuantity((current) => current + 2)` 也可以。

</details>

### Day 2：切換交易對後顯示了上一個價格

```tsx
import { useEffect, useState } from "react";

type Ticker = { symbol: string; price: string };

export function TickerPanel({ symbol }: { symbol: string }) {
  const [ticker, setTicker] = useState<Ticker | null>(null);

  useEffect(() => {
    fetch(`/api/ticker?symbol=${encodeURIComponent(symbol)}`)
      .then((response) => response.json() as Promise<Ticker>)
      .then(setTicker);
  }, [symbol]);

  return <p>{symbol}：{ticker?.price ?? "載入中"}</p>;
}
```

使用者從 BTC 切到 ETH，BTC 請求比較晚回來。說明畫面可能出現什麼、卸載時還有什麼問題，以及怎樣只接受目前交易對的資料。這題先假設 API 正常回應；Day 4 再處理資料驗證。

<details>
<summary>展開 Day 2 解析</summary>

**先排時間線。** `symbol=BTC` 時啟動請求 A；切成 ETH 後啟動請求 B。假設 B 先完成，`setTicker` 顯示 ETH 價格。接著 A 才完成，又呼叫 `setTicker`，畫面標題使用目前的 `symbol=ETH`，價格卻來自 BTC。甚至在 B 還沒完成前，元件已可能暫時顯示 `ETH：BTC 價格`，因為舊 `ticker` state 沒有清掉。

**根因。** Effect 每次因 `symbol` 改變而重新執行，但前一次工作的結果仍有權寫入同一份 state。卸載後也沒有取消請求；這通常不再造成可見畫面更新，卻仍耗用網路與處理時間。要同時處理請求生命週期及畫面上的資料歸屬。

```tsx
useEffect(() => {
  const controller = new AbortController();

  async function load() {
    try {
      const response = await fetch(
        `/api/ticker?symbol=${encodeURIComponent(symbol)}`,
        { signal: controller.signal },
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const next = (await response.json()) as Ticker;
      if (!controller.signal.aborted) setTicker(next);
    } catch (error) {
      if (!controller.signal.aborted) {
        // 依產品需求顯示錯誤狀態，不能讓 Promise rejection 消失。
      }
    }
  }

  void load();
  return () => controller.abort();
}, [symbol]);

const visibleTicker = ticker?.symbol === symbol ? ticker : null;
return <p>{symbol}：{visibleTicker?.price ?? "載入中"}</p>;
```

這裡的 `AbortController` 使舊 effect 清理時不再採用其結果；`visibleTicker` 則避免新請求等待期間顯示舊交易對價格。若使用的非同步 API 無法取消，改用 effect 內的 `ignore` flag 或 request id 判斷結果是否仍屬於目前版本。驗證 BTC 慢、ETH 快，以及 BTC → ETH → BTC 的連續切換。此範例沿用題目對 JSON 型別的假設；實際 API 邊界驗證見 Day 4。

</details>

### Day 3：排序後輸入框跑到別筆訂單

```tsx
import { useState } from "react";

type Order = { id: string; symbol: string };

function OrderRow({ order }: { order: Order }) {
  const [note, setNote] = useState("");
  return <label>{order.symbol}<input value={note} onChange={(e) => setNote(e.target.value)} /></label>;
}

export function OrderList({ orders }: { orders: Order[] }) {
  return <div>{orders.map((order, index) => <OrderRow key={index} order={order} />)}</div>;
}
```

先在第一列輸入備註，再依價格重新排序 `orders`。指出錯位原因。若訂單允許插入、刪除、排序，`key` 該用什麼？

<details>
<summary>展開 Day 3 解析</summary>

**具體例子。** 畫面原本是 A、B，A 位於索引 `0`；使用者在 A 的 `OrderRow` 輸入「追蹤」。排序後變成 B、A，索引 `0` 現在是 B。React 看到索引 `0` 的 `key` 仍是 `0`，便沿用原本那個 row component 的 local state，於是「追蹤」出現在 B 的輸入框。

**為什麼改 `key` 有效。** `key` 是同一個父層下，React 用來判斷列表項目 identity 的線索；它應代表資料本身，而非當前位置。改成下面這樣後，A 的 row identity 會隨 A 移動，備註也跟著 A：

```tsx
return <div>{orders.map((order) => <OrderRow key={order.id} order={order} />)}</div>;
```

`order.id` 必須在同層列表中唯一且穩定。驗證 A、B 交換順序、在最前面插入 C、刪除 B 三種操作，確認各筆備註仍跟正確訂單綁定。如果備註要跨元件卸載或頁面重載保存，還要另外把它放在適當的 state owner 或持久儲存；穩定 `key` 只解決 React 的對應問題。

</details>

### Day 4：TypeScript 通過了，價格型別就可信嗎？

```ts
type Ticker = { symbol: string; price: number };

async function loadTicker(symbol: string): Promise<Ticker> {
  const response = await fetch(`/api/ticker?symbol=${encodeURIComponent(symbol)}`);
  const data = (await response.json()) as Ticker;
  return data;
}

async function showPrice() {
  const ticker = await loadTicker("BTCUSDT");
  return ticker.price * 2;
}
```

假設 API 回傳 `{ "symbol": "BTCUSDT", "price": "67000.50" }`，再考慮 `price` 是 `"invalid"` 的情況。指出編譯期與執行期各會發生什麼；若 API 合約規定 `price` 是十進位字串，如何修正邊界型別與驗證？

<details>
<summary>展開 Day 4 解析</summary>

**先分清編譯期與執行期。** `as Ticker` 只讓 TypeScript 相信 `data.price` 是 `number`，不會在執行時轉換 JSON。編譯可以通過，但真實值仍是字串。JavaScript 對乘法會做數值轉換，所以 `"67000.50" * 2` 得到 `134001`；若值是 `"invalid"`，結果才是 `NaN`。第一種情況看似正常，反而容易把錯誤合約藏起來。

**修正資料邊界。** 若 API 規定價格是十進位字串，型別就應如實表示，再在外部資料進入程式時驗證。`unknown` 迫使程式在取欄位前檢查，而 `as Ticker` 會跳過這一步：

```ts
type ApiTicker = { symbol: string; price: string };

function parseTicker(value: unknown): ApiTicker {
  if (typeof value !== "object" || value === null) throw new Error("無效行情");
  const record = value as Record<string, unknown>;
  if (typeof record.symbol !== "string" ||
      typeof record.price !== "string" ||
      !/^\d+(\.\d+)?$/.test(record.price)) {
    throw new Error("行情欄位格式錯誤");
  }
  return { symbol: record.symbol, price: record.price };
}

async function loadTicker(symbol: string): Promise<ApiTicker> {
  const response = await fetch(`/api/ticker?symbol=${encodeURIComponent(symbol)}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const body: unknown = await response.json();
  return parseTicker(body);
}
```

`Record<string, unknown>` 的斷言只用來讀取未知物件的欄位，欄位仍逐一驗證。這個正規式只是練習用的非負十進位格式；正式產品應照 API 規格處理符號、精度及範圍。交易金額還要選用符合精度需求的十進位運算方案，避免把浮點 `number` 當精確金額。驗證合法價格、`"invalid"`、缺少 `price`、HTTP 失敗四種情境。

</details>

### Day 5：手續費改了，總額沒有更新

```tsx
import { useMemo, useState } from "react";

export function OrderTotal({ price, feeRate }: { price: number; feeRate: number }) {
  const [quantity, setQuantity] = useState(1);
  const total = useMemo(() => price * quantity * (1 + feeRate), [price, quantity]);

  return <>
    <input type="number" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
    <output>{total}</output>
  </>;
}
```

父元件只更新 `feeRate`，畫面會如何？找出根因、最小修正，並說明這種廉價計算是否需要 `useMemo`。

<details>
<summary>展開 Day 5 解析</summary>

**預測症狀。** 假設 `price=100`、`quantity=1`、`feeRate=0.01`，畫面總額是 `101`。父元件把費率改為 `0.02`，`OrderTotal` 會重新 render，但 `useMemo` 看到 dependency 陣列中的 `price` 和 `quantity` 都沒變，便回傳上次的 `101`；正確結果應是 `102`。之後數量改變才會重新計算，看起來像費率更新延遲生效。

**根因與修正。** callback 用到了 `feeRate`，dependency 卻沒有列它；memo cache 的有效條件因此寫錯。最小修正是 `[price, quantity, feeRate]`。不過這只是幾次乘法，通常直接在 render 計算更清楚：

```tsx
const total = price * quantity * (1 + feeRate);
```

`useMemo` 是效能工具，不是讓計算結果正確的必要工具；若沒有量測到昂貴計算或需要穩定引用，這裡不必加它。驗證固定價格與數量，只改費率時畫面立刻更新。這題先聚焦 dependency；真實交易金額的數值精度需另外處理。

</details>

### Day 6：伺服器拒絕下單卻顯示成功

```ts
type SubmitResult = {
  ok: boolean;
  orderId?: string;
  message?: string;
};

function formatResult(result: SubmitResult): string {
  if (result.orderId) return `下單成功：${result.orderId}`;
  return "下單成功，等待訂單編號";
}

const rejected: SubmitResult = { ok: false, message: "餘額不足" };
formatResult(rejected);
```

預測輸出。這個型別允許哪些互相矛盾的組合？改成能用 `ok` 縮小型別的成功／失敗 union，並說明失敗時該顯示什麼。

<details>
<summary>展開 Day 6 解析</summary>

**先看現有邏輯。** `rejected` 沒有 `orderId`，所以走第二個 `return`，得到「下單成功，等待訂單編號」。程式完全沒讀 `ok: false` 和「餘額不足」。錯誤不只是顯示文案；若使用者以為委託已送出，可能重複下單。

**型別為何沒擋住。** `ok: boolean` 與兩個 optional 欄位彼此沒有關聯，因此 `{ ok: false, orderId: "123" }`、`{ ok: true, message: "餘額不足" }`，甚至 `{ ok: true }` 都符合原型別。改用固定的 `true`／`false` 作為判別欄位，讓每一種狀態有自己必備的資料：

```ts
type SubmitResult =
  | { ok: true; orderId: string }
  | { ok: false; message: string };

function formatResult(result: SubmitResult): string {
  if (result.ok) return `下單成功：${result.orderId}`;
  return `下單失敗：${result.message}`;
}
```

在 `if (result.ok)` 分支，TypeScript 能推知 `orderId` 存在；另一分支則能推知 `message` 存在。用成功、餘額不足、缺少成功訂單編號三個案例驗證；最後一個應在編譯期被拒絕。若結果來自外部 API，仍要先做 runtime 驗證，靜態 union 不會自動檢查 JSON。

</details>

### Day 7：切換交易對後舊行情還在更新

```tsx
import { useEffect, useState } from "react";

type Quote = { symbol: string; sequence: number; price: string };
declare function subscribe(symbol: string, onMessage: (quote: Quote) => void): () => void;

export function LivePrice({ symbol }: { symbol: string }) {
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    subscribe(symbol, (next) => {
      if (!quote || next.sequence > quote.sequence) setQuote(next);
    });
  }, [symbol]);

  return <output>{quote?.price ?? "等待行情"}</output>;
}
```

這裡 `subscribe` 回傳取消訂閱函式，序號只保證在**同一交易對**內遞增。找出至少三個 correctness 問題。若同一交易對收到序號 10、12，中間的 11 遺失了，為什麼「12 比 10 大」仍不足以保證畫面正確？

<details>
<summary>展開 Day 7 解析</summary>

**先看切換時會發生什麼。** 初次訂閱 BTC 後，effect 沒有回傳 `subscribe` 給的取消函式。切到 ETH 時又建立一條訂閱，BTC 的 callback 仍在；兩條都能呼叫 `setQuote`。而畫面只顯示 `quote.price`，沒有確認它屬於目前的 `symbol`，所以可能顯示錯交易對。開發環境 Strict Mode 會額外執行 effect setup/cleanup 來檢查清理，這段沒有 cleanup 時也可能暴露重複訂閱。

**再看比較條件。** callback 裡的 `quote` 來自建立這次 effect 時的 render；因為 dependency 只有 `symbol`，收到新訊息不會讓舊 callback 自動讀到新的 `quote`。若建立訂閱時 `quote=null`，`!quote` 永遠為真，連較舊的序號也可能覆蓋較新的資料。若切到 ETH 時 closure 持有 BTC 序號 `100`，ETH 從 `1` 起跳，就可能因 `1 > 100` 為假而被丟掉。序號只能在同一交易對內比較。

**最小修正方向。** 要取消舊訂閱、檢查訊息的交易對，並使用 updater 取得前一筆 state；畫面也要確認資料屬於目前交易對：

```tsx
useEffect(() => {
  const unsubscribe = subscribe(symbol, (next) => {
    if (next.symbol !== symbol) return;
    setQuote((previous) => {
      if (previous?.symbol !== symbol) return next;
      return next.sequence > previous.sequence ? next : previous;
    });
  });
  return unsubscribe;
}, [symbol]);

const visibleQuote = quote?.symbol === symbol ? quote : null;
return <output>{visibleQuote?.price ?? "等待行情"}</output>;
```

這段修正了訂閱與基本的舊訊息覆蓋問題，**還沒有處理增量資料缺口**。若訊息是需要逐筆套用的 delta，已有序號 `10` 卻收到 `12`，中間 `11` 的變更沒有套用；`12 > 10` 只能證明它較新，不能證明狀態連續。應偵測 `next.sequence !== previous.sequence + 1`，標記畫面資料失效、暫停套用增量，重新取得 snapshot 並依協定銜接。若每則訊息都是完整價格快照，跳號能否接受則取決於資料合約。驗證切換交易對、卸載後無訊息、重複／倒序序號，以及 `10 → 12` 四種情境。

</details>
