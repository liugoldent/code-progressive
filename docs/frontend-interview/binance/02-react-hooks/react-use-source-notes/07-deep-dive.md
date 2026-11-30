---
sidebar_position: 8
title: react-use 五個 Hook 深讀與面試答法
description: 透過 usePrevious、useEvent、useDebounce、useAsyncFn、useLocalStorage 練習讀原始碼與解釋取捨。
tags: [React, Hooks, react-use, 面試]
---

# 五個 Hook 深讀：從原始碼推回設計

以下程式是**教學用簡化版**，不是上游原始碼逐字複製。每節都附真正的 source，適合邊讀邊比對。

## 1. `usePrevious`：為什麼用 ref + effect？

[看原始碼](https://github.com/streamich/react-use/blob/master/src/usePrevious.ts)

```tsx
function usePrevious<T>(value: T): T | undefined {
  const previous = React.useRef<T>();
  React.useEffect(() => {
    previous.current = value;
  });
  return previous.current;
}
```

**走一次時間線：** 第 1 次 render 讀到 `undefined`；commit 後 effect 存入 A；第 2 次 render 若 value 是 B，函式先讀到 A，commit 後才把 B 寫進 ref。寫 ref 不需要再 render，因為 B 是留給下一次 render 讀的。

**面試一句話：**「ref 保存跨 render 的前值，effect 在本次畫面提交後更新 ref，避免把當前值誤當前一次值。」延伸追問是 Strict Mode、首次值與 render 中修改 ref 的差別。

## 2. `useEvent`：訂閱必須對稱

[看原始碼](https://github.com/streamich/react-use/blob/master/src/useEvent.ts)

```tsx
React.useEffect(() => {
  if (!target || !handler) return;
  target.addEventListener(name, handler);
  return () => target.removeEventListener(name, handler);
}, [target, name, handler]);
```

**走一次時間線：** mount 後訂閱；`handler` 參考改變時，先移除舊 handler，再註冊新的；unmount 時移除。原始碼還支援 emitter 的 `on/off`，以及 options。若每次 render 都建立新的 handler，會反覆訂閱，所以外層可能用 `useCallback`，或在自己的封裝中以 ref 保存最新 callback。

**面試一句話：**「effect 管訂閱生命週期，cleanup 保證沒有重複 listener；依賴改變時用相同 handler 身份解除舊訂閱。」

## 3. `useDebounce`：不是值的 throttle

[看原始碼](https://github.com/streamich/react-use/blob/master/src/useDebounce.ts) · [底層 `useTimeoutFn`](https://github.com/streamich/react-use/blob/master/src/useTimeoutFn.ts)

```tsx
function useDebouncedEffect(callback: () => void, delay: number, deps: unknown[]) {
  const callbackRef = React.useRef(callback);
  React.useEffect(() => { callbackRef.current = callback; }, [callback]);
  React.useEffect(() => {
    const timer = setTimeout(() => callbackRef.current(), delay);
    return () => clearTimeout(timer);
  }, [...deps, delay]);
}
```

上游做法是 `useTimeoutFn` 管 timer、ready/cancel/reset，`useDebounce` 在 deps 改變時呼叫 reset。若輸入事件持續發生，每次都重新計時，只有安靜超過 delay 才執行。`useThrottle` 則在時間窗口內限制輸出頻率，並可能保留最後一次待處理值。

**面試一句話：**「debounce 等停止變動一段時間才做；throttle 在持續變動時仍定期輸出。」交易畫面的搜尋建議可 debounce；視窗拖曳中的位置更新可 throttle/RAF。

## 4. `useAsyncFn`：防止過期結果蓋掉新結果

[看原始碼](https://github.com/streamich/react-use/blob/master/src/useAsyncFn.ts)

```tsx
const lastCallId = React.useRef(0);
const run = async () => {
  const id = ++lastCallId.current;
  setState({ loading: true });
  try {
    const value = await load();
    if (mounted() && id === lastCallId.current) {
      setState({ loading: false, value });
    }
  } catch (error) {
    if (mounted() && id === lastCallId.current) {
      setState({ loading: false, error });
    }
  }
};
```

假設選擇 BTC 發出 A，隨即切到 ETH 發出 B。若 B 先完成、A 後完成，沒有 call id 的程式會把畫面退回 BTC。上游用遞增 id 和 mounted 判斷擋掉 A 的 state 更新。這並未中止 A 的 HTTP；若要取消，須另外使用 AbortController 等機制。**教學碼的 `catch` 與上游 Promise 回傳行為不完全相同，請以原始碼為準。**

**面試一句話：**「我會區分 UI 的過期結果保護和底層請求取消；兩者解決不同問題。」

## 5. `useLocalStorage`：持久化不等於跨頁籤同步

[看原始碼](https://github.com/streamich/react-use/blob/master/src/useLocalStorage.ts)

它的資料流是：初次 render 的 lazy initializer 讀 storage → 反序列化為 state → setter 序列化並寫 storage → 更新本 component state。讀寫包 `try/catch`，因為 private mode、權限或 JSON 都可能出錯。key 變化時重新讀取。它沒有監聽 `storage` event，另一個分頁改同一 key 時，本頁的 state 不會自動跟著更新。

**面試一句話：**「storage 是持久化介面；若題目要跨頁籤或多 component 即時一致，我會再加訂閱機制，必要時採用 `useSyncExternalStore` 包外部 store。」

## 練習方式

每讀一個 hook，先遮住筆記、自己回答：

1. 真實資料來源是誰？React state、DOM、browser API、還是 module/global 變數？
2. 什麼事件會更新？資料如何進入 state？
3. 哪些東西要放 ref？哪些改變必須觸發 render？
4. 何時 cleanup？依賴變了會怎樣？
5. SSR、權限、Strict Mode、競態或 stale closure 哪個是主要風險？
