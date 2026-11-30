---
sidebar_position: 5
title: react-use 副作用 Hooks 原理
description: 分析非同步競態、儲存、時間控制、DOM 寫入與瀏覽器副作用。
tags: [React, Hooks, react-use, 面試]
---

# 副作用：把 React 外部系統接進生命週期

## 非同步與時間控制

- [`useAsyncFn`](https://github.com/streamich/react-use/blob/master/src/useAsyncFn.ts)：`useState` 存 `{loading,value,error}`，回傳一個執行 async 函式的 callback。每次呼叫遞增 `lastCallId`；只有「仍 mounted 且仍是最後一次呼叫」才更新 state，避免慢的舊結果覆蓋新結果。**注意：源碼的錯誤分支會把 error 當回傳值，不能直接假設 returned Promise 必然 reject。**
- [`useAsync`](https://github.com/streamich/react-use/blob/master/src/useAsync.ts)：在 `useAsyncFn` 上加 `useEffect` 自動呼叫；依賴變化時重新執行。這是組合型 hook，不是另一套請求引擎。
- [`useAsyncRetry`](https://github.com/streamich/react-use/blob/master/src/useAsyncRetry.ts)：以 `attempt` state 當額外依賴傳給 `useAsync`；`retry()` 增加 attempt，觸發重新執行。loading 期間 retry 是 no-op，沒有內建指數退避或共享 cache。
- [`useDebounce`](https://github.com/streamich/react-use/blob/master/src/useDebounce.ts)：重用 `useTimeoutFn`，依賴變動時 `reset()`：先清舊 timer，再延後執行 callback。最後一次變更後靜止 `ms` 才觸發；源碼返回 `isReady` 與 `cancel`。
- [`useThrottle`](https://github.com/streamich/react-use/blob/master/src/useThrottle.ts)：維護輸出的 state、timeout ref 和最後待處理值。第一次變動立即更新；窗口內新值只覆蓋待處理值，到窗口結束送出最新值，屬於 leading 加 trailing 的值節流。
- [`useThrottleFn`](https://github.com/streamich/react-use/blob/master/src/useThrottleFn.ts)：和 `useThrottle` 類似，但窗口內保留的是最後一組 args，到時間才呼叫函式並把結果寫入 state。它是「函式結果節流」，不是回傳任意可呼叫的 throttled callback。
- [`useRafLoop`](https://github.com/streamich/react-use/blob/master/src/useRafLoop.ts)：循環排程 RAF，保持最新 callback，並提供停止/啟動；卸載時取消 frame。

## 瀏覽器儲存與輸出

- [`useCookie`](https://github.com/streamich/react-use/blob/master/src/useCookie.ts)：用 `js-cookie` 讀初值，setter 同時寫 cookie 和更新 React state，remove 同時刪 cookie 和清 state。它沒有訂閱其他頁籤或其他程式對 cookie 的修改。
- [`useLocalStorage`](https://github.com/streamich/react-use/blob/master/src/useLocalStorage.ts)：lazy initializer 從 storage 反序列化，setter 先序列化寫入再更新 state，remove 同步刪除。可自訂 serializer/deserializer；storage 或 JSON 出錯時 catch。key 變更時用 layout effect 重讀，但它沒有監聽跨頁籤 `storage` 事件。
- [`useSessionStorage`](https://github.com/streamich/react-use/blob/master/src/useSessionStorage.ts)：初始從 sessionStorage 讀值，state 改變後 effect 寫回；提供 raw/string 與 JSON 模式。與 localStorage 版本的 API、寫入時機不同，不能把兩者當完全同一份實作。
- [`useCopyToClipboard`](https://github.com/streamich/react-use/blob/master/src/useCopyToClipboard.ts)：呼叫 `copy-to-clipboard` 套件寫入，`useSetState` 記錄 value/error/noUserInteraction，並檢查值型別與是否 mounted。複製可能受瀏覽器權限或使用者手勢限制。
- [`useFavicon`](https://github.com/streamich/react-use/blob/master/src/useFavicon.ts)：effect 找出或建立 `<link rel="icon">`，設定 href 並放進 head。這是 DOM 寫入型副作用；源碼沒有在卸載時還原 favicon。
- [`useTitle`](https://github.com/streamich/react-use/blob/master/src/useTitle.ts)：保存先前 title，設定 `document.title`，可選擇卸載時還原。值得注意的是源碼在 render 階段就直接寫 `document.title`；面試時可指出現代 React 通常會偏好在 effect 裡做 DOM 副作用。
- [`useLockBodyScroll`](https://github.com/streamich/react-use/blob/master/src/useLockBodyScroll.ts)：找到對應 body，把 overflow 設為 hidden，卸載時還原；以模組層級 Map 記引用計數，讓多個 modal 同時上鎖時不會提早解鎖。iOS 另用 touchmove 防捲動。
- [`useBeforeUnload`](https://github.com/streamich/react-use/blob/master/src/useBeforeUnload.ts)：條件啟用 `beforeunload` listener，事件中 `preventDefault` / 設 `returnValue`；cleanup 移除。現代瀏覽器通常不允許任意自訂離站提示文案。
- [`useError`](https://github.com/streamich/react-use/blob/master/src/useError.ts)：回傳 `dispatchError`，先把 error 寫 state，再在 effect 裡 throw，將事件處理或 async 路徑的錯誤交給上層錯誤處理機制。錯誤邊界如何捕捉仍取決於 React 與錯誤發生位置。

## 面試：`useAsyncFn` 的競態時間線

```text
發出 A（id=1）─────── A 很慢 ────────── 回來
發出 B（id=2）── B 先回來 → 更新 UI
A 回來：1 !== lastCallId.current(2) → 不更新 UI
```

這是「忽略舊結果」，**不是** AbortController 取消請求。若任務要節省流量或停止 server 工作，還需要可取消的 API。
