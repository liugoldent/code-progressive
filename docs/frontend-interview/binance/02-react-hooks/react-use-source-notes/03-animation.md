---
sidebar_position: 4
title: react-use 動畫與排程 Hooks 原理
description: 理解 RAF、interval、timeout、tween 與 spring 的時序設計。
tags: [React, Hooks, react-use, 面試]
---

# 動畫與排程：決定「何時」更新

| Hook | 如何做到 | 面試要補上的邊界 |
| --- | --- | --- |
| [`useRaf`](https://github.com/streamich/react-use/blob/master/src/useRaf.ts) | 從起始時間算經過比例，每個 `requestAnimationFrame` 更新 state，達到指定時間後停止。 | RAF 跟螢幕繪製同步；背景分頁可能暫停或降頻。 |
| [`useRafLoop`](https://github.com/streamich/react-use/blob/master/src/useRafLoop.ts) | callback 執行完再排下一個 RAF，提供 start/stop 控制；callback 通常透過 ref 保持最新。 | cleanup 要取消未執行的 frame；每個 frame 做重計算仍可能掉幀。 |
| [`useInterval`](https://github.com/streamich/react-use/blob/master/src/useInterval.ts) | effect 建立 `setInterval`，固定間隔呼叫 callback；callback 存 ref 以避免閉包過期，delay 改變或卸載時清掉。 | `null` delay 可暫停；interval 不是精準時鐘。 |
| [`useHarmonicIntervalFn`](https://github.com/streamich/react-use/blob/master/src/useHarmonicIntervalFn.ts) | 以 `set-harmonic-interval` 套件建立/清除排程；ref 保存最新 callback，delay 改變時重新建立。 | 排程策略由外部套件提供；hook 這層主要負責 React 生命週期與最新 callback。 |
| [`useTimeout`](https://github.com/streamich/react-use/blob/master/src/useTimeout.ts) | 在 `useTimeoutFn` 外包一層 state，時間到設為 ready，回傳 ready 與取消/重設能力。 | timeout 到期前、到期後、重設後的狀態要分清楚。 |
| [`useTimeoutFn`](https://github.com/streamich/react-use/blob/master/src/useTimeoutFn.ts) | ref 保存 callback 與 timer id；`setTimeout` 到時呼叫最新 callback，提供 `isReady`、cancel、reset，cleanup 清 timer。 | callback 改變不應意外讓舊 timer 呼叫舊閉包。 |
| [`useTween`](https://github.com/streamich/react-use/blob/master/src/useTween.ts) | 用 RAF 計算 0→1 的時間進度，再通過 easing 函式轉換，state 驅動 render。 | tween 是按時間插值；不像 spring 依速度和阻尼演化。 |
| [`useSpring`](https://github.com/streamich/react-use/blob/master/src/useSpring.ts) | 以彈簧參數逐 frame 推進當前值，直到靠近目標值；源碼依賴額外套件。 | 主入口未直接匯出；先確認 peer dependency 與匯入路徑。 |
| [`useUpdate`](https://github.com/streamich/react-use/blob/master/src/useUpdate.ts) | 返回一個穩定函式；呼叫時改變內部 state，強制 component 再 render。 | 只重新 render，不會自動讓外部 mutable 資料變成可靠訂閱。 |

## 三個常被混淆的時鐘

```text
setTimeout       到某個時間點執行一次
setInterval      以指定間隔重複排程，可能漂移
requestAnimationFrame  下一次瀏覽器繪製前執行，適合視覺更新
```

回答面試題時，除了「會排程」，還要講 **取消、callback 更新、背景分頁、Strict Mode 的 setup/cleanup**。
