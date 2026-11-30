---
sidebar_position: 9
sidebar_label: "第 4 週：交易情境整合"
slug: "/frontend-interview/binance/react-typescript-code-review-week-4"
title: "第 4 週：React / TypeScript 交易情境整合判讀"
description: "七道交易產品情境題，練習 WebSocket 生命週期、增量資料、快取 identity、樂觀更新、金額精度與重複送單。"
tags: [React, TypeScript, Interview, Debugging]
---

# 第 4 週：交易情境整合判讀

[系列總覽](/docs/frontend-interview/binance/react-live-interview-series) · [第 1 週：基礎除錯](/docs/frontend-interview/binance/react-typescript-code-review-week) · [第 2 週：資料流與 Effect](/docs/frontend-interview/binance/react-typescript-code-review-week-2) · [第 3 週：型別與渲染](/docs/frontend-interview/binance/react-typescript-code-review-week-3) · **第 4 週：交易情境整合**

最後一週把前面觀念放進較接近產品的程式碼。每天先舉出一條可重現的事件時間線，說明資料合約，再提出最小修正和驗證方法。題目假設 React 18、TypeScript strict mode；API 與 WebSocket 協定都是簡化示例，並非 Binance 官方題目或真實交易介面。

| 天數 | 主題 | 要抓的問題 |
| --- | --- | --- |
| Day 22 | WebSocket 重連 | 舊 timer 使切換後又連回舊交易對 |
| Day 23 | Order book delta | 序號較新但中間增量遺失 |
| Day 24 | 查詢快取 identity | 不同交易對共用同一個 cache key |
| Day 25 | 樂觀更新 | 失敗 rollback 蓋掉後續成功操作 |
| Day 26 | 金額精度 | `number` 讓交易金額比較失準 |
| Day 27 | 重複送單 | state guard 與 HTTP 重試不足以去重 |
| Day 28 | 整合題 | 舊交易對資料、過期請求與 UI 狀態 |

## Day 22：切到 ETH，BTC 的 socket 又連回來

```tsx
import { useEffect, useState } from "react";

export function PriceSocket({ symbol }: { symbol: string }) {
  const [price, setPrice] = useState("-");

  useEffect(() => {
    const socket = new WebSocket(`/ws?symbol=${symbol}`);
    socket.onmessage = (event) => setPrice(event.data);
    socket.onclose = () => setTimeout(() => {
      new WebSocket(`/ws?symbol=${symbol}`);
    }, 1000);
    return () => socket.close();
  }, [symbol]);

  return <output>{symbol}：{price}</output>;
}
```

切換交易對或卸載時，`close()` 可能觸發什麼？重連後的新 socket 又缺少什麼？

<details>
<summary>展開 Day 22 解析</summary>

cleanup 呼叫 `socket.close()`，也可能觸發 `onclose`，進而安排舊 `symbol` 的重連 timer。timer 沒有被清理，切到 ETH 後仍可能建立 BTC socket。重連產生的新 socket 也沒有註冊訊息、錯誤與關閉處理，亦無對應 cleanup。重連邏輯應放在同一個 Effect 生命週期內，保存目前 socket 與 timer，cleanup 時先標記已停止、取消 timer、解除或保護 handler，再關閉 socket：

```tsx
useEffect(() => {
  let stopped = false;
  let socket: WebSocket | null = null;
  let retry: ReturnType<typeof setTimeout> | null = null;

  function connect() {
    if (stopped) return;
    const current = new WebSocket(`/ws?symbol=${encodeURIComponent(symbol)}`);
    socket = current;
    current.onmessage = (event) => {
      if (!stopped && socket === current) setPrice(event.data);
    };
    current.onclose = () => {
      if (!stopped && socket === current) retry = setTimeout(connect, 1000);
    };
  }

  connect();
  return () => {
    stopped = true;
    if (retry !== null) clearTimeout(retry);
    socket?.close();
  };
}, [symbol]);
```

正式產品還需要連線狀態、退避策略與訊息格式驗證。畫面也應把價格與交易對綁定，避免 ETH 連線尚未收到資料時顯示 BTC 價格。驗證斷線後切換、卸載與開發環境 Strict Mode。

</details>

## Day 23：較新的 order book delta 仍可能是錯的

```ts
type Book = { sequence: number; bids: Map<string, string> };
type Delta = { sequence: number; price: string; quantity: string };

function applyDelta(book: Book, delta: Delta): Book {
  if (delta.sequence <= book.sequence) return book;
  const bids = new Map(book.bids);
  bids.set(delta.price, delta.quantity);
  return { sequence: delta.sequence, bids };
}
```

目前是序號 10，收到 12，漏了 11。為何不能直接套用？`quantity="0"` 應如何處理，還需要向資料提供者確認什麼？

<details>
<summary>展開 Day 23 解析</summary>

若 delta 是逐筆變更，11 的價格層更新可能缺失；12 再新也無法補出 11 的資訊。應依**實際協定**檢查連續性，例如簡化版要求 `delta.sequence === book.sequence + 1`，不連續時停止展示為可信快照並重新取得 snapshot，再按協定接回 buffered delta。此範例的 `"0"` 通常代表刪除價位，但必須以實際資料合約為準，不能一律保留字串零。還要釐清序號是否每則加一、是否有範圍、snapshot 與 delta 如何銜接，以及重複/倒序訊息如何處理。驗證 10→11、10→12、重複 10 與零數量。

</details>

## Day 24：切到 ETH，快取先顯示 BTC

```tsx
type Ticker = { symbol: string; price: string };
declare function useQuery<T>(options: {
  queryKey: readonly unknown[];
  queryFn: () => Promise<T>;
}): { data?: T };
declare function fetchTicker(symbol: string): Promise<Ticker>;

function TickerView({ symbol }: { symbol: string }) {
  const { data } = useQuery({
    queryKey: ["ticker"],
    queryFn: () => fetchTicker(symbol),
  });
  return <output>{symbol}：{data?.price ?? "載入中"}</output>;
}
```

查詢函式用了 `symbol`，快取 key 卻沒用。可能出現什麼錯誤？更正後還要防止哪一種「刻意保留舊資料」的顯示錯配？

<details>
<summary>展開 Day 24 解析</summary>

`["ticker"]` 把 BTC 與 ETH 當成同一筆查詢 identity，切換交易對時可能沿用 BTC 資料，也可能無法依預期重新查詢。把所有影響查詢結果的參數放進 key：`queryKey: ["ticker", symbol]`。具體快取行為依所用函式庫設定而異；即使 key 正確，若另外啟用保留前筆資料的功能，UI 也須檢查 `data.symbol === symbol` 或明確標示「上一筆資料」，不可把 BTC 價格標成 ETH。驗證 BTC → ETH → BTC，及兩筆請求亂序完成。

</details>

## Day 25：第一筆失敗，回滾掉第二筆成功的收藏

```tsx
import type { Dispatch, SetStateAction } from "react";

type Favorite = { id: string; active: boolean };
declare function saveFavorite(id: string, active: boolean): Promise<void>;

async function toggle(
  id: string,
  favorites: Favorite[],
  setFavorites: Dispatch<SetStateAction<Favorite[]>>,
) {
  const previous = favorites;
  const next = favorites.map((item) =>
    item.id === id ? { ...item, active: !item.active } : item
  );
  setFavorites(next);
  try {
    await saveFavorite(id, !favorites.find((item) => item.id === id)?.active);
  } catch {
    setFavorites(previous);
  }
}
```

先切換 A，再切換 B；B 成功、A 失敗。最後畫面可能怎樣？至少說出兩種不會覆蓋 B 的修正策略。

<details>
<summary>展開 Day 25 解析</summary>

A 呼叫時捕獲的 `previous` 是整張列表。A 失敗後 `setFavorites(previous)` 會把 B 的成功變更一起回滾。兩次快速切換同一項時，舊 Promise 的結果也可能覆蓋新操作。可按項目記錄 mutation 版本，只在回應仍屬於該項目前操作時回滾**該項**；或對同一項序列化操作，等待前一次結束再允許下一次。若使用查詢快取函式庫，可使用其 mutation context 與 invalidation 機制，但仍須定義併發規則。最終可重新抓伺服器狀態做校正。驗證不同項交錯、同項連點與請求亂序。

</details>

## Day 26：餘額剛好足夠，卻被判定不足

```ts
const unitPrice = 0.1;
const quantity = 3;
const balance = 0.3;

const total = unitPrice * quantity;
const canBuy = balance >= total;
```

`total` 和 `canBuy` 可能是什麼？若價格、數量與餘額都來自十進位字串，提出一個能保留精度的設計。

<details>
<summary>展開 Day 26 解析</summary>

JavaScript 二進位浮點可能算出 `0.30000000000000004`，於是 `0.3 >= total` 是 `false`。交易金額不能靠任意四捨五入比較。先確認產品的價格精度、數量步進、手續費與捨入規則，再於資料邊界驗證十進位字串，使用十進位運算函式庫或明定 scale 的整數單位做乘法、比較與格式化。若 scale 不同，先依規則對齊；不能假設所有交易對都只有兩位小數。驗證邊界值、極小數量、手續費與超出允許精度的輸入。

</details>

## Day 27：連點或重試造成兩筆訂單

```tsx
import { useState } from "react";

declare function submitOrder(): Promise<{ orderId: string }>;

function Submit() {
  const [pending, setPending] = useState(false);

  async function onSubmit() {
    if (pending) return;
    setPending(true);
    try { await submitOrder(); }
    finally { setPending(false); }
  }

  return <button onClick={onSubmit} disabled={pending}>送出訂單</button>;
}
```

這段能否保證只送出一次？考慮同一 render 內的重複呼叫、網路逾時後重試，以及 API 已受理但回應遺失。

<details>
<summary>展開 Day 27 解析</summary>

`pending` 是這次 render 的 snapshot；同一 render 內兩次呼叫 `onSubmit` 都可能看到 `false`。按鈕 disabled 能減少一般使用者連點，但不能作為最終去重保證。前端可用同步更新的 ref 充當本元件 instance 內的即時鎖，完成或失敗時釋放，並清楚顯示未知結果狀態；但頁面重載、網路重試與多裝置仍無法靠前端保證。下單 API 應提供伺服器端的 idempotency key 或 client order id，讓同一意圖的重試得到同一結果；回應遺失時應先查詢狀態，再決定能否重送。驗證雙擊、逾時、受理後斷線與重試。

</details>

## Day 28：切換交易對後出現上一筆資料與錯誤

```tsx
import { useEffect, useState } from "react";

type Summary = { symbol: string; price: string };
declare function loadSummary(symbol: string): Promise<Summary>;

function SummaryCard({ symbol }: { symbol: string }) {
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSummary(symbol).then(setData).catch(() => setError("載入失敗"));
  }, [symbol]);

  if (error) return <p>{symbol}：{error}</p>;
  return <p>{symbol}：{data?.price ?? "載入中"}</p>;
}
```

依序操作：BTC 請求尚未完成 → 切 ETH → ETH 成功 → BTC 舊請求失敗。另外考慮上一輪已有 BTC 資料，以及 ETH 失敗後再切回 BTC。列出至少三種狀態歸屬問題，設計資料型別與 Effect 生命週期，讓畫面只呈現目前 `symbol` 的結果。

<details>
<summary>展開 Day 28 解析</summary>

切到 ETH 時，`data` 仍可能是 BTC，於是暫時顯示 `ETH：BTC 價格`。舊請求的成功或失敗可在新請求後回來，分別覆蓋新資料或留下不屬於目前交易對的錯誤。`error` 也沒有在新請求開始時清除；一次失敗後，即使新請求成功，仍會優先顯示錯誤。可用帶 `symbol` 的判別式狀態表示 `pending/success/error`，並讓每次 Effect 的 cleanup 使舊結果失效：

```tsx
type ViewState =
  | { status: "pending"; symbol: string }
  | { status: "success"; symbol: string; data: Summary }
  | { status: "error"; symbol: string; message: string };

const [view, setView] = useState<ViewState>({ status: "pending", symbol });

useEffect(() => {
  let ignore = false;
  setView({ status: "pending", symbol });
  loadSummary(symbol).then(
    (data) => { if (!ignore) setView({ status: "success", symbol, data }); },
    () => { if (!ignore) setView({ status: "error", symbol, message: "載入失敗" }); },
  );
  return () => { ignore = true; };
}, [symbol]);

const current = view.symbol === symbol ? view : { status: "pending" as const, symbol };
```

渲染時依 `current.status` 分支顯示，成功分支還應確認外部資料的 `data.symbol` 與請求一致；若 `loadSummary` 可取消，再用 `AbortController` 減少無用工作。驗證 BTC 慢 ETH 快、ETH 失敗後切回 BTC、舊失敗晚到與卸載。這題把第一週的 request race、第二週的狀態歸屬和第三週的 union 合在一起。

</details>
