---
sidebar_position: 7
title: react-use 狀態與工廠 Hooks 原理
description: 逐一解析 state 操作器、歷史、驗證、Context 與共享狀態工廠。
tags: [React, Hooks, react-use, 面試]
---

# 狀態與工廠：把「怎麼改資料」做成 API

## 基本值與前一次值

- [`useDefault`](https://github.com/streamich/react-use/blob/master/src/useDefault.ts)：底層仍是 `useState`；只有 state 為 `null` 或 `undefined` 時，對外返回 defaultValue。預設值是讀取時的 fallback，不會自動覆寫內部 state。
- [`useLatest`](https://github.com/streamich/react-use/blob/master/src/useLatest.ts)：`useRef(value)` 後每次 render 令 `ref.current = value`；timer 或事件 callback 讀 ref 就能拿到最新值。改 ref 不會重 render。
- [`usePrevious`](https://github.com/streamich/react-use/blob/master/src/usePrevious.ts)：render 時返回 ref 的舊值，effect 在 commit 後把本次值寫入 ref，所以下次 render 得到「上一次」。首次是 `undefined`。
- [`usePreviousDistinct`](https://github.com/streamich/react-use/blob/master/src/usePreviousDistinct.ts)：用兩個 ref 記目前值與上個不同值，只有自訂 compare 判斷「變了」才推進；適合忽略連續重複值。
- [`useGetSet`](https://github.com/streamich/react-use/blob/master/src/useGetSet.ts)：ref 保存當前值，回傳穩定的 `get()` / `set()`；set 寫 ref 後呼叫 `useUpdate` 讓畫面刷新。`get()` 可在事件 callback 中即時取值，不受閉包舊值限制。
- [`useGetSetState`](https://github.com/streamich/react-use/blob/master/src/useGetSetState.ts)：把物件存在 ref，setter 用 `Object.assign` 合併 patch 並強制 render，getter 讀最新 ref。與 `useSetState` 會建立新物件的方式不同；若外部依賴物件 identity，需特別注意。
- [`useSetState`](https://github.com/streamich/react-use/blob/master/src/useSetState.ts)：包 `useState`；setter 使用 functional update，把 patch 與前 state 做淺合併，模仿 class component 的 `setState`。巢狀物件不會深合併。
- [`useToggle`](https://github.com/streamich/react-use/blob/master/src/useToggle.ts)：`useReducer` 的 reducer 若收到布林參數就設定該值，否則反轉目前值。用 reducer 保證連續 toggle 依序套用最新 state。
- [`useBoolean`](https://github.com/streamich/react-use/blob/master/src/useBoolean.ts)：直接 re-export `useToggle`，是別名而非另一種布林演算法。
- [`useCounter`](https://github.com/streamich/react-use/blob/master/src/useCounter.ts)：建立在 `useGetSet` 上，提供 inc、dec、set、reset、get，並用 min/max 截斷範圍。action 內透過 getter 取最新值，避免連續點擊讀到舊閉包。
- [`useNumber`](https://github.com/streamich/react-use/blob/master/src/useNumber.ts)：直接 re-export `useCounter`，是別名。
- [`useRafState`](https://github.com/streamich/react-use/blob/master/src/useRafState.ts)：setter 先取消前一個 RAF，再安排下一影格 `setState`，卸載時取消。適合 scroll/resize 這種高頻視覺資料；多次 setter 只保留最後排程。
- [`useFirstMountState`](https://github.com/streamich/react-use/blob/master/src/useFirstMountState.ts)：ref 初值為 true，第一次 render 立刻改為 false 並回傳 true，之後都 false。它判斷的是 render 次數，不是 effect 是否完成。
- [`useRendersCount`](https://github.com/streamich/react-use/blob/master/src/useRendersCount.ts)：ref 計數每次 render，回傳目前次數；主要用於偵錯，Strict Mode 開發版次數可能不同。

## 集合與流程

- [`useList`](https://github.com/streamich/react-use/blob/master/src/useList.ts)：ref 放陣列，提供 push、updateAt、insertAt、filter、removeAt、sort、reset 等 actions；每次用新陣列替換 ref 再 `useUpdate`。`upsert` 是 action 之一。
- [`useUpsert`](https://github.com/streamich/react-use/blob/master/src/useUpsert.ts)：在 `useList` 的 upsert 上再包一層便捷 API；README 已把它劃掉，主入口目前仍可見匯出，使用前要檢查安裝版本。
- [`useMap`](https://github.com/streamich/react-use/blob/master/src/useMap.ts)：這裡的 map 是**普通物件**，不是 JS `Map`；`set` 用展開語法建立新物件，`remove` 用解構排除 key，另有 setAll/reset/get。
- [`useSet`](https://github.com/streamich/react-use/blob/master/src/useSet.ts)：state 保存 JS `Set`；add/remove/toggle 都建立新 `Set` 才能讓 React 看見 identity 改變。不要原地 `.add()` 後期待 render。
- [`useQueue`](https://github.com/streamich/react-use/blob/master/src/useQueue.ts)：state 保存陣列，add 在尾端加入，remove 取頭並回傳，first/last/size 是當次 render 的 getter。適合解釋 FIFO；複雜並發佇列需另設計。
- [`useStateList`](https://github.com/streamich/react-use/blob/master/src/useStateList.ts)：ref 保存目前索引，next/prev/setStateAt 依陣列長度做環繞，`useUpdate` 觸發 render；清單縮短時把索引調整回合法範圍。
- [`useStateWithHistory`](https://github.com/streamich/react-use/blob/master/src/useStateWithHistory.ts)：state 是目前值；ref 存歷史陣列與位置。新 set 會截去游標右邊的未來紀錄、append 新值並受 capacity 限制；back/forward/go 移動游標後更新 state。這就是簡化版 undo/redo。
- [`useObservable`](https://github.com/streamich/react-use/blob/master/src/useObservable.ts)：用 layout effect 訂閱 `observable$.subscribe`，收到值就 setState，cleanup `unsubscribe()`；讓推播型資料成為 React 快照。高頻資料要考慮批次與一致性。

## 驗證、轉換與 reducer

- [`useStateValidator`](https://github.com/streamich/react-use/blob/master/src/useStateValidator.ts)：ref 保存最新 state/validator；state 改變後 effect 執行驗證。validator 可直接回傳 validity，也可透過 dispatch 非同步設定，回傳 `[validity, validate]`。
- [`useMultiStateValidator`](https://github.com/streamich/react-use/blob/master/src/useMultiStateValidator.ts)：同樣的驗證設計，但接收多個 state 組成的陣列/物件，使用其值作 effect 依賴。欄位很多時要留意物件 key 與依賴序列穩定性。
- [`useMediatedState`](https://github.com/streamich/react-use/blob/master/src/useMediatedState.ts)：setter 不直接寫入，而先經過 mediator；mediator 可同步轉換值，或拿 dispatch 自行決定何時更新。適合正規化/限制輸入，但額外規則會讓狀態流更難追。
- [`useMethods`](https://github.com/streamich/react-use/blob/master/src/useMethods.ts)：用 `useReducer` 作核心，`createMethods(state)` 返回可依 action 名稱計算下一 state 的函式，再把它們包成可直接呼叫的 methods。面試可說它是「以方法名取代手寫 action.type switch」。

## 工廠函式與 Context

- [`createMemo`](https://github.com/streamich/react-use/blob/master/src/factory/createMemo.ts)：**工廠函式**，先固定計算函式，再產生使用 `useMemo` 的 hook；把重複的 memo 邏輯包成可重用入口。
- [`createReducer`](https://github.com/streamich/react-use/blob/master/src/factory/createReducer.ts)：**工廠函式**，用 middleware 包裝 reducer/dispatch，回傳使用 `useReducer` 的 hook。與 Redux store 不同，它仍是 component 層級的 reducer。
- [`createReducerContext`](https://github.com/streamich/react-use/blob/master/src/factory/createReducerContext.ts)：**工廠函式**，建立 Context + Provider + 消費 hook，把 reducer state/dispatch 分享給 Provider 子樹。
- [`createStateContext`](https://github.com/streamich/react-use/blob/master/src/factory/createStateContext.ts)：**工廠函式**，把 `useState` 放入 Provider，消費 hook 從 Context 讀值與 setter；Provider 範圍決定共享範圍。
- [`createGlobalState`](https://github.com/streamich/react-use/blob/master/src/factory/createGlobalState.ts)：**工廠函式**，在模組層保存共享值與訂閱者，產生多個 component 可讀寫的 hook。面試要提多個 React root、SSR 請求隔離與外部 store 一致性問題。

## 其他 helper

- [`useEnsuredForwardedRef`](https://github.com/streamich/react-use/blob/master/src/useEnsuredForwardedRef.ts)：把傳進來可能是 callback ref、object ref 或缺省的 forwarded ref 統一成可讀的 object ref，並同步外部 ref。
- [`ensuredForwardRef`](https://github.com/streamich/react-use/blob/master/src/useEnsuredForwardedRef.ts)：**helper，不是 `use*` hook**；包裝 `forwardRef` 的 ref 處理，目標是讓內外都能安全使用同一節點。

## 面試題：`usePrevious` 為什麼不是 `useState`？

前一次值只要在下一次 render 被讀到，不需要在「寫入前值」當下再觸發一次 render；ref 正好可跨 render 保存資料而不通知 React。`usePrevious` 在 effect 裡更新 ref，讓本次 render 讀到的仍是上一輪已提交的值。
