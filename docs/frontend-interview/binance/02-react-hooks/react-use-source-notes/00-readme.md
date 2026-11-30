---
sidebar_position: 1
title: react-use 原始碼導讀：先懂設計模式，再看每個 Hook
description: 依 react-use README 清單整理感測器、UI、動畫、副作用、生命週期與狀態 hooks 的實作原理與面試重點。
tags: [React, Hooks, react-use, 面試]
---

# react-use 原始碼導讀

這份筆記按 [react-use README](https://github.com/streamich/react-use) 的分類整理。每個條目會回答「資料從哪裡來／誰負責更新 React／何時清理」，並附上原始碼入口。原始碼連結指向 `master`，日後上游修改時，以當下檔案為準。README 也列有工廠函式（`create*`）和非 Hook helper，會明確標記。

## 建議閱讀路線

1. 先看本頁的七種模式，再讀 [狀態與工廠](./06-state-factory.md) 的 `useLatest`、`usePrevious`、`useSetState`。
2. 接著看 [生命週期](./05-lifecycle.md) 的 `useEvent`、`useMountedState`、`useCustomCompareEffect`。
3. 再看 [副作用](./04-side-effects.md) 的 `useAsyncFn`、`useDebounce`、`useLocalStorage`。
4. 最後按產品情境看 [感測器](./01-sensors.md)、[UI](./02-ui.md)、[動畫與排程](./03-animation.md)。
5. 讀完分類後，用 [五個 Hook 深讀與面試答法](./07-deep-dive.md) 練習自己口述原理。

## 七種反覆出現的設計模式

| 模式 | 做法 | 常見 Hook | 面試關鍵 |
| --- | --- | --- | --- |
| 外部訂閱 | effect 裡註冊事件或 observer，cleanup 解除 | `useEvent`、`useMedia`、`useIntersection` | handler、target、options 變化時如何重新訂閱 |
| ref 保存可變值 | 用 ref 保存 timer id、最新 callback、前一次值，避免每次 render 重建 | `useLatest`、`usePrevious`、`useTimeoutFn` | ref 改變不觸發 render；需要顯示時才用 state |
| state 當畫面快照 | 外部事件到來時 `setState` | `useScroll`、`useBattery` | 原始資料和 React state 可能有短暫時間差 |
| 時間控制 | timeout、interval、RAF 控制更新頻率 | `useDebounce`、`useThrottle`、`useRafState` | debounce、throttle、RAF 的觸發時機不同 |
| 非同步競態 | 請求編號、mounted 檢查，避免過期結果更新 UI | `useAsyncFn`、`useAsyncRetry` | 防止過期結果，不等於取消網路請求 |
| 狀態操作器 | 在 `useState` 外包具名 actions | `useList`、`useMap`、`useCounter` | functional update 如何避免讀到舊 state |
| 環境與降級 | SSR、缺少 browser API 時給預設值或 no-op | `useMedia`、`useMeasure`、`useBattery` | 首屏 hydration、權限、瀏覽器支援 |

### 一個 hook 的實作骨架

```tsx
function useWindowEvent<T>(name: string, read: () => T, initial: T): T {
  const [value, setValue] = React.useState(initial);
  React.useEffect(() => {
    const update = () => setValue(read());
    window.addEventListener(name, update);
    update();
    return () => window.removeEventListener(name, update);
  }, [name, read]);
  return value;
}
```

這是教學用骨架，並非 react-use 的逐字原始碼。讀真正實作時，先圈出 **state、ref、effect、cleanup、依賴陣列**；然後問 `read` 每次 render 變動是否導致重訂閱。若外部資料必須在 concurrent rendering 下嚴格保持一致，也要能討論 `useSyncExternalStore`，不能以舊套件實作當成所有新專案的標準答案。

## 面試時用 30 秒怎麼答

> 我會先辨識這個 hook 包裝的來源是 React state、DOM 事件、browser API，還是 timer。需要讓畫面更新的資料放 state；timer id 和最新 callback 放 ref。外部訂閱在 effect 裡建立並於 cleanup 解開。非同步工作會處理過期結果與卸載；SSR 則提供穩定初值。最後我會講出該實作的一個邊界，例如 debounce 與 throttle 的差別，或 mounted 檢查不能真的取消請求。

## 版本與使用提醒

- 本筆記是**原理導讀**，不是建議把 README 所有 hook 都用進產品。README 中 `useKeyboardJs`、`useSpring` 等有 peer dependency 或未在主入口直接匯出；`useUpsert` 在 README 已劃掉，但目前 `src/index.ts` 仍可見匯出。匯入方式以安裝版本為準。
- `useEffectOnce` 的「once」指一次 mount；React Strict Mode 開發環境可能額外執行 setup/cleanup，不能拿它保證全應用程式只發一次請求。
- 不要把 `useAsyncFn` 當成 TanStack Query：它處理單個 component 的 loading/result 競態，沒有共享 cache、去重、失效與伺服器狀態治理。
- 學習時先看 [README 清單](https://github.com/streamich/react-use#readme) 與各條目的 `src` 連結，確認版本；這份筆記用繁體中文改寫原理，沒有複製上游整段程式。
