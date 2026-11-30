---
sidebar_position: 2
title: react-use 感測器 Hooks 原理
description: 逐一理解 react-use 的裝置、位置、鍵盤、滑鼠、視窗與元素感測 hooks。
tags: [React, Hooks, react-use, 面試]
---

# 感測器：把瀏覽器事件轉成 React 快照

共同骨架是「取得初值 → 訂閱 DOM / browser API → 事件更新 state → cleanup」。差別在於訂閱來源、是否要節流，以及沒有 browser API 時怎麼處理。以下每個名稱都連到上游原始碼。

## 裝置與環境

- [`useBattery`](https://github.com/streamich/react-use/blob/master/src/useBattery.ts)：先偵測 `navigator.getBattery`；非同步取得 BatteryManager 後，監聽 charging、level 等變動並整理成 state，cleanup 移除監聽。面試要提「API 可能不存在，回傳有 `isSupported` 的分支」，而且取得結果前也有 loading 狀態。
- [`useGeolocation`](https://github.com/streamich/react-use/blob/master/src/useGeolocation.ts)：`getCurrentPosition` 取首筆，`watchPosition` 持續推新位置；成功/錯誤 callback 更新 state，cleanup 用 `clearWatch`。定位需要權限，不能假設立即取得座標。
- [`useMedia`](https://github.com/streamich/react-use/blob/master/src/useMedia.ts)：`matchMedia(query)` 建立 MediaQueryList，讀 `matches` 作初值，監聽 `change` 後更新布林 state。SSR 時可傳 `defaultState` 降低 hydration 不一致風險，query 改變就重訂閱。
- [`useMediaDevices`](https://github.com/streamich/react-use/blob/master/src/useMediaDevices.ts)：從 `navigator.mediaDevices.enumerateDevices()` 取得裝置清單，監聽 `devicechange` 再重讀。要想到權限與瀏覽器支援會影響可見裝置。
- [`useIdle`](https://github.com/streamich/react-use/blob/master/src/useIdle.ts)：監聽滑鼠、鍵盤、觸控等活動；有活動時清掉 idle 狀態並重設 timeout，超過指定時間無活動才設為 idle。事件 handler 本身經過 throttle，cleanup 解除事件並停止後續更新。
- [`useMotion`](https://github.com/streamich/react-use/blob/master/src/useMotion.ts)：監聽 `devicemotion`，把加速度與旋轉資料存入 state。這是外部事件快照；高頻事件可能造成大量 render，也要處理行動裝置權限。
- [`useNetworkState`](https://github.com/streamich/react-use/blob/master/src/useNetworkState.ts)：讀 `navigator.onLine` 與 connection 資訊，聽 `online`、`offline`、connection `change` 後重建快照。`onLine` 只反映瀏覽器估計，不保證後端可達。
- [`useOrientation`](https://github.com/streamich/react-use/blob/master/src/useOrientation.ts)：讀畫面方向資訊，監聽方向變更後更新 state。瀏覽器 API 有不同支援度，面試時說明 fallback。
- [`usePermission`](https://github.com/streamich/react-use/blob/master/src/usePermission.ts)：透過 Permissions API `query` 取得 PermissionStatus，再監聽其 `change`。初始查詢是非同步的，必須考慮 API 缺失與查詢失敗。

## URL 與頁面

- [`useHash`](https://github.com/streamich/react-use/blob/master/src/useHash.ts)：state 先讀 `window.location.hash`，監聽 `hashchange` 同步；setter 寫回 `location.hash`。清理監聽是必要的，SSR 直接使用 `window` 要特別小心。
- [`useLocation`](https://github.com/streamich/react-use/blob/master/src/useLocation.ts)：監聽 `popstate`，並在模組載入時 patch `history.pushState` / `replaceState` 讓程式內導頁也發出自訂事件；每次事件重讀 location/history。面試可指出這種全域 monkey patch 的整合風險。
- [`useSearchParam`](https://github.com/streamich/react-use/blob/master/src/useSearchParam.ts)：以 `useLocation` 取得最新 `search`，再用 `URLSearchParams` 擷取指定 key。它是讀取 URL 的衍生值，不是完整 router。
- [`usePageLeave`](https://github.com/streamich/react-use/blob/master/src/usePageLeave.ts)：監聽滑鼠離開 document 邊界並觸發 callback；典型外部事件封裝，需 cleanup。

## 鍵盤與互動

- [`useKey`](https://github.com/streamich/react-use/blob/master/src/useKey.ts)：在目標上監聽鍵盤事件，用字串、正則或 predicate 篩選按鍵，再執行 handler。事件型別、target 與 handler 是影響訂閱的關鍵。
- [`useKeyPress`](https://github.com/streamich/react-use/blob/master/src/useKeyPress.ts)：組合兩個 `useKey`：`keydown` 設為按住，`keyup` 設為放開，並記住最後事件。面試要說明失焦時可能需要額外處理狀態重置。
- [`useKeyPressEvent`](https://github.com/streamich/react-use/blob/master/src/useKeyPressEvent.ts)：組合 `useKey`，讓 `keydown` / `keyup` 各呼叫使用者提供的 callback；自己不維護按住狀態。
- [`useKeyboardJs`](https://github.com/streamich/react-use/blob/master/src/useKeyboardJs.ts)：借助 `keyboardjs` 註冊組合鍵的 down/up callback，cleanup 解除綁定。它有額外 peer dependency，主入口未直接匯出。
- [`useStartTyping`](https://github.com/streamich/react-use/blob/master/src/useStartTyping.ts)：監聽全域鍵盤輸入，排除已在 input、textarea 或可編輯內容中的事件後才呼叫 callback。重點是不能攔截使用者正在打字的欄位。
- [`useLongPress`](https://github.com/streamich/react-use/blob/master/src/useLongPress.ts)：pointer/touch/mouse down 啟動 timeout，到時間觸發長按；放開或離開時清 timer，也要處理一般 click 和長按的區別。
- [`useHover`](https://github.com/streamich/react-use/blob/master/src/useHover.ts)：給指定元素包 `onMouseEnter` / `onMouseLeave` 並以 state 回報 hover。它偏 React element 事件包裝；與直接監聽 DOM 的 `useHoverDirty` 不同。
- [`useHoverDirty`](https://github.com/streamich/react-use/blob/master/src/useHoverDirty.ts)：接收 DOM ref，在 effect 裡對實際元素註冊 mouseover/mouseout 並於 cleanup 移除。ref 在初次 render 尚未指向元素時，要等 commit 後才有節點。

## 滑鼠、捲動與尺寸

- [`useMouse`](https://github.com/streamich/react-use/blob/master/src/useMouse.ts)：追蹤元素上的 mousemove，計算頁面、客戶區和元素相對座標，事件更新 state。座標系要說清楚，否則面試容易答錯。
- [`useMouseHovered`](https://github.com/streamich/react-use/blob/master/src/useMouseHovered.ts)：在 `useMouse` 的位置資料上再判斷游標是否位於指定元素內；屬於組合 hook。
- [`useMouseWheel`](https://github.com/streamich/react-use/blob/master/src/useMouseWheel.ts)：監聽 wheel，把 `deltaY` 存入 state；如要累計捲動距離，需另行累加。
- [`useScroll`](https://github.com/streamich/react-use/blob/master/src/useScroll.ts)：監聽元素的 `scroll`，讀 `scrollLeft` / `scrollTop`，經 `useRafState` 在 RAF 更新 state；事件移除需對準相同元素。
- [`useScratch`](https://github.com/streamich/react-use/blob/master/src/useScratch.ts)：把滑鼠/觸控的按下、移動與放開串成拖曳（scratch）狀態，包含位置與是否正在操作；開始後需持續監聽移動與結束事件，放開/卸載清理。
- [`useScrolling`](https://github.com/streamich/react-use/blob/master/src/useScrolling.ts)：捲動時設為 `true`，用短 timeout 在事件停止一段時間後設為 `false`；本質是 idle/debounce 判斷。
- [`useWindowScroll`](https://github.com/streamich/react-use/blob/master/src/useWindowScroll.ts)：監聽 window scroll，讀頁面水平/垂直位置並更新 state；與 `useScroll` 的元素目標不同。
- [`useWindowSize`](https://github.com/streamich/react-use/blob/master/src/useWindowSize.ts)：監聽 `resize`，讀 `innerWidth` / `innerHeight`；state setter 來自 `useRafState`，因此同一畫面影格的連續更新可合併。SSR 可提供初始寬高。
- [`useMeasure`](https://github.com/streamich/react-use/blob/master/src/useMeasure.ts)：callback ref 收集元素，`ResizeObserver` 觀察它，把 `contentRect` 寫入 state；換元素或卸載時 disconnect。無 `ResizeObserver` 時回傳預設尺寸。
- [`useSize`](https://github.com/streamich/react-use/blob/master/src/useSize.tsx)：**舊式 iframe resize sensor**：clone 傳入元素，在其中放滿版透明 iframe，聽 iframe 內視窗的 `resize` 來讀外層元素 `offsetWidth` / `offsetHeight`。這和使用 `ResizeObserver` 的 `useMeasure` 是不同實作，面試很適合比較瀏覽器 API 演進與 DOM 成本。
- [`createBreakpoint`](https://github.com/streamich/react-use/blob/master/src/factory/createBreakpoint.ts)：**工廠函式**，先接收斷點表，產生 hook；產生的 hook 依視窗寬度映射到 breakpoint 名稱。面試可用來說明「設定和實際訂閱」分層。
- [`useScrollbarWidth`](https://github.com/streamich/react-use/blob/master/src/useScrollbarWidth.ts)：量測瀏覽器 scrollbar 寬度並快取結果；通常建立測量用 DOM 元素、比對內外寬，再移除暫用元素。SSR 沒有 DOM 時需 fallback。
- [`usePinchZoom`](https://github.com/streamich/react-use/blob/master/src/usePinchZoom.ts)：追蹤多個 pointer 的位置，比較兩點距離變化來判斷縮放方向；手勢結束時需清掉已離開的 pointer。實際事件型別與門檻以連結原始碼為準。

## 可拿來練習的問答

**Q：為什麼 `useWindowSize` 用 RAF？** 連續 `resize` 事件可能比畫面刷新更密；RAF 讓更新靠近下一次繪製，取消舊影格避免重複排程。

**Q：`useMeasure` 和 `useWindowSize` 有何不同？** 前者觀察單一元素自身尺寸，後者讀整個 viewport；視窗沒變時，元素仍可能因內容或版面改變而縮放。
