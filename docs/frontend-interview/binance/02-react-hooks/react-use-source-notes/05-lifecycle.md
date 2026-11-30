---
sidebar_position: 6
title: react-use 生命週期 Hooks 原理
description: 分析 effect、訂閱、mounted 旗標、Promise 保護與依賴比較。
tags: [React, Hooks, react-use, 面試]
---

# 生命週期：何時建立、何時清掉

- [`useEffectOnce`](https://github.com/streamich/react-use/blob/master/src/useEffectOnce.ts)：相當於 `useEffect(effect, [])` 的薄包裝。一次是每次 mount 的語義；開發版 Strict Mode 會測試 setup/cleanup，不能用它保證網路副作用絕對只發生一次。
- [`useEvent`](https://github.com/streamich/react-use/blob/master/src/useEvent.ts)：effect 對 DOM EventTarget 用 `addEventListener`，對 emitter 用 `on`；cleanup 對稱呼叫 `removeEventListener` / `off`。`name`、handler、target、options 變化會重新訂閱，源碼用 `JSON.stringify(options)` 放在依賴列。
- [`useLifecycles`](https://github.com/streamich/react-use/blob/master/src/useLifecycles.ts)：用空依賴 effect 執行 mount callback，並回傳 unmount callback；是 `useMount` / `useUnmount` 的共同抽象。
- [`useMount`](https://github.com/streamich/react-use/blob/master/src/useMount.ts)：effect 在 mount 後呼叫 callback；若 callback 讀 props/state，要留意空依賴造成的閉包語義。
- [`useUnmount`](https://github.com/streamich/react-use/blob/master/src/useUnmount.ts)：把最新 callback 放 ref，effect 的 cleanup 於 unmount 呼叫它；避免 cleanup 捕捉到初次 render 的舊 callback。
- [`useMountedState`](https://github.com/streamich/react-use/blob/master/src/useMountedState.ts)：ref 在 mount effect 設 `true`、cleanup 設 `false`，回傳函式供 async 完成時查詢。它只阻止卸載後的 `setState`，不會取消請求。
- [`useUnmountPromise`](https://github.com/streamich/react-use/blob/master/src/useUnmountPromise.ts)：包住 Promise，使 component 卸載後不再把結果交給已失效的 component callback；與 `useMountedState` 一樣，是結果保護，不是 transport cancel。
- [`usePromise`](https://github.com/streamich/react-use/blob/master/src/usePromise.ts)：利用 mounted 狀態包裝 Promise，在仍 mounted 時才處理 resolve/reject。面試可比較與 `useAsyncFn` 的差異：後者額外處理「先後多次呼叫」競態。
- [`useLogger`](https://github.com/streamich/react-use/blob/master/src/useLogger.ts)：在 mount、update、unmount 階段輸出 log；學習上可用來觀察 effect 時機，不要把 log 次數直接等同 production render 次數。
- [`useUpdateEffect`](https://github.com/streamich/react-use/blob/master/src/useUpdateEffect.ts)：ref 記錄是否已經完成首次 render/effect，之後才執行傳入 effect。適合「依賴更新後才做」；但若首次同步工作真的必要，應用普通 effect。
- [`useIsomorphicLayoutEffect`](https://github.com/streamich/react-use/blob/master/src/useIsomorphicLayoutEffect.ts)：browser 選 `useLayoutEffect`，server 選 `useEffect`，避免 SSR 執行 layout effect 警告；它無法讓 server 量測 DOM。
- [`useCustomCompareEffect`](https://github.com/streamich/react-use/blob/master/src/useCustomCompareEffect.ts)：ref 保存前一組 deps，依自訂比較函式決定是否保留舊陣列參考，再交給 `useEffect`。用「參考是否改變」控制 effect 觸發，純 primitive deps 通常不值得多包一層。
- [`useDeepCompareEffect`](https://github.com/streamich/react-use/blob/master/src/useDeepCompareEffect.ts)：在 `useCustomCompareEffect` 上套深比較；內容相同的物件 deps 不重跑 effect。深比較有成本，也可能掩蓋資料建模問題。
- [`useShallowCompareEffect`](https://github.com/streamich/react-use/blob/master/src/useShallowCompareEffect.ts)：同樣委託自訂比較 effect，但只比較第一層；巢狀物件內部改變可能不被視為變動。

## 面試：為什麼 effect cleanup 不能省？

每次依賴改變，React 先清前一次 effect 再建新 effect；卸載也會 cleanup。少了它，事件監聽與 timer 會累積，舊 handler 還可能持有過期資料。回答時要分清楚 **effect 執行一次**、**render 一次**、**全應用只執行一次** 是三個不同主張。
