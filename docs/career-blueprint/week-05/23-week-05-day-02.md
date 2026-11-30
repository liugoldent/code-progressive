---
sidebar_position: 2
sidebar_label: "Day 2"
slug: "/career-blueprint/week-05-day-02"
title: "第 5 週 Day 2：Longest Substring、Python 型別工具與 SQL／NoSQL 選型"
description: "140 分鐘日課：Longest Substring 前 30 分鐘獨立嘗試；練習 dataclass、Enum、TypedDict、Protocol；閉卷回想 React Hook 契約；比較 SQL／NoSQL 的選型與取捨。"
tags: [Career, Interview, NeetCode 150, Python, React, System Design]
keywords: ["Longest Substring Without Repeating Characters", "Sliding Window", "dataclass", "Enum", "TypedDict", "Protocol", "React Hook", "SQL", "NoSQL", "Database Scaling"]
---

# 第 5 週 Day 2：Longest Substring、Python 型別工具與 SQL／NoSQL 選型

> 安排日期：2026-10-06；完成狀態依實際練習記錄  
> 今日總時數：140 分鐘  
> 本週 NC150 分類：Sliding Window  
> 本週 System Design 主題：Database Scaling

接續[第 5 週 Day 1](/docs/career-blueprint/week-05-day-01)。今天先獨立找出「無重複字元子字串」的視窗規則，再練 Python 的資料模型與型別契約。最後回想昨天的 Hook，並用昨天的 users／orders 情境討論資料庫選型。網站上的勾選清單不會自動保存作答，請另存自己的程式、測試、口述或圖。

## 今日完成定義

- [ ] **NeetCode 150｜60 分鐘**：指定 Longest Substring Without Repeating Characters；前 30 分鐘獨立嘗試，其餘時間按需看提示、修正、測試與寫 Big-O。看過答案不算完成。
- [ ] **Python 次主線｜45 分鐘**：理解並練習 `dataclass`、`Enum`、`TypedDict`、`Protocol`，能說出各自解決的問題。
- [ ] **React 回想｜15 分鐘**：不看稿講出昨天 `useDebouncedValue` 的心智模型與一個 trade-off。
- [ ] **每日 System Design × 高併發 Combo｜20 分鐘**：比較 SQL／NoSQL 選型與 trade-off；自己完成一張小圖／三個數字／一個 failure case／3 分鐘口述中的至少一項。

題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)。提示後修好可標「提示後完成」；若要標「獨立完成」，需關掉參考，從空白重寫並實測。System Design 未完成則加入週末補課清單，不影響下週主線。

| 時間 | 任務 | 必須留下的證據 |
| --- | --- | --- |
| 20:30–21:30 | Longest Substring | 30 分鐘第一版、提示紀錄、測資與 Big-O |
| 21:30–22:15 | Python 次主線 | 四種工具的用途、一段可執行練習與測試輸出 |
| 22:15–22:30 | React 回想 | 閉卷口述 Hook 契約與一個取捨 |
| 22:30–22:50 | Database Scaling Combo | SQL／NoSQL 決策依據與至少一項主動產出 |

---

## Part 1｜NeetCode 150：Longest Substring Without Repeating Characters（60 分鐘）

完整三階段題解見 [LeetCode 3｜Longest Substring Without Repeating Characters](/docs/algorithms/leetcode/f0001-0100/l0003-longest-substring-without-repeating-characters)。前 30 分鐘只看題意、限制和測資，不展開提示或解法。**子字串必須連續**；輸出是最大長度，不是子字串內容。先保留自己的第一版，即使尚未通過也不要用參考程式覆蓋。

| 分鐘 | 動作 | 留下什麼 |
| ---: | --- | --- |
| 0–5 | 讀題並釐清 substring 與 subsequence | 輸入、輸出與連續性的定義 |
| 5–10 | 手算基本及邊界測資 | 每例預期值與理由 |
| 10–30 | 獨立推導、實作、試跑 | 第一版、卡點；不看提示或答案 |
| 30–40 | 按需逐層開提示，修正視窗更新 | 看了哪層、改了什麼及原因 |
| 40–52 | 跑測資，檢查重複字元再出現 | 實際輸出、失敗案例與修正 |
| 52–60 | 寫 Big-O 並閉卷口述 | 視窗不變量、時間與空間成本 |

### 先手算，再寫不變量

先以 `"abba"` 畫出每一步的左右邊界：讀到第二個 `b` 時，左邊界要移到哪裡？之後讀到 `a`，是否可以把左邊界往回拉？在實作前，自己填完這句話：**每次處理完右邊字元，視窗 `[left, right]` 必須＿＿＿＿；答案紀錄＿＿＿＿。**

| 輸入 | 預期長度 | 驗證點 |
| --- | ---: | --- |
| `"abcabcbb"` | 3 | 官方例，視窗多次滑動 |
| `"bbbbb"` | 1 | 全相同 |
| `"pwwkew"` | 3 | `"wke"` 可行，跳字元組合不算 |
| `""` | 0 | 空字串 |
| `"abba"` | 2 | 左邊界不可後退 |
| `"dvdf"` | 3 | 重複後仍可擴張為 `"vdf"` |
| `"tmmzuxt"` | 5 | 舊出現位置可能已在視窗左側 |

第 30 分鐘先保存第一版。若卡住，依序只看一個提示，回到自己的程式修正：①需要追蹤目前視窗的什麼條件？②重複字元在視窗內時，`left` 應如何前進？③若記錄「上次出現位置」，它在視窗外時能否改動 `left`？

<details>
<summary>完成第一次實作與 Big-O 後再核對</summary>

視窗內始終沒有重複字元。用集合維護視窗時，右端加入新字元前，若集合中已有它，就持續從左端移除，直到可加入；左右指標各最多向右走 `n` 步，時間 `O(n)`，集合最壞 `O(min(n, |Σ|))` 額外空間，其中 `Σ` 是字元集合。若使用「字元 → 上次索引」映射，看到重複字元時用 `left = max(left, last_seen[ch] + 1)`，再更新該字元的位置；`max` 防止 `"abba"` 中左邊界後退。映射版本同樣是 `O(n)` 時間、`O(min(n, |Σ|))` 額外空間。`n` 指字串長度；具體「字元」單位要和使用的語言／題目契約一致。

</details>

**驗收：**

- [ ] 保留前 30 分鐘的第一版、卡點與使用過的提示層級。
- [ ] 實際測完上表案例，特別檢查 `"abba"` 與 `"tmmzuxt"`。
- [ ] 不看稿說明視窗不變量，以及 `left` 為什麼只能向右。
- [ ] 自己寫出時間與額外空間的 Big-O，說明集合或映射儲存什麼。

---

## Part 2｜Python 次主線：`dataclass`、`Enum`、`TypedDict`、`Protocol`（45 分鐘）

以「讀取訂單摘要」串起四個工具。`dataclass` 產生資料類別的常用方法；`Enum` 把一組命名常數收束在一起；`TypedDict` 描述字典的鍵與值型別；`Protocol` 描述物件必須提供的操作。`TypedDict` 和 `Protocol` 主要服務靜態型別檢查，**不會自動驗證 API 輸入**。參考 [Python dataclasses](https://docs.python.org/3/library/dataclasses.html)、[enum](https://docs.python.org/3/library/enum.html) 與 [typing](https://docs.python.org/3/library/typing.html)。

| 分鐘 | 練習 | 證據 |
| ---: | --- | --- |
| 0–8 | 各用一句話說四種工具的用途 | 角色對照表 |
| 8–20 | 定義訂單狀態與訂單資料 | `Enum`、`dataclass` 的建構與輸出 |
| 20–32 | 定義輸入字典與讀取介面 | `TypedDict`、`Protocol` 的標註 |
| 32–40 | 關掉參考，從空白重寫關鍵部分 | 自己的可執行程式 |
| 40–45 | 跑成功與找不到兩種情境 | 測試結果與一個型別限制 |

### 練習契約

先自己寫出：`OrderStatus` 有 `PAID`、`CANCELLED`；`Order` 有 `id`、`status`、`total_cents`；外部資料用 `OrderPayload` 描述 `id`、`status`、`total_cents` 三個鍵；任何提供 `get(order_id)` 方法的物件都能當 `OrderReader`。最後寫 `summarize(reader, order_id)`，成功時回傳文字，找不到時回傳 `"missing"`。

**單選｜哪一種工具最適合標註 JSON 解析後的固定鍵字典？**

- [ ] A. `TypedDict`：描述鍵與型別，但仍須另做執行期輸入驗證。
- [ ] B. `Enum`：替每個鍵自動建立資料庫欄位。
- [ ] C. `Protocol`：在執行期拒絕所有未知鍵。

<details>
<summary>自己寫完並測試後再看最小參考實作</summary>

**答案：A。** `TypedDict` 讓型別檢查工具理解字典形狀；從外部收到的資料仍需自行驗證。

```python
from dataclasses import dataclass
from enum import Enum
from typing import Protocol, TypedDict


class OrderStatus(Enum):
    PAID = "paid"
    CANCELLED = "cancelled"


@dataclass(frozen=True)
class Order:
    id: int
    status: OrderStatus
    total_cents: int


class OrderPayload(TypedDict):
    id: int
    status: str
    total_cents: int


class OrderReader(Protocol):
    def get(self, order_id: int) -> Order | None: ...


class MemoryOrders:
    def __init__(self, orders: dict[int, Order]) -> None:
        self.orders = orders

    def get(self, order_id: int) -> Order | None:
        return self.orders.get(order_id)


def to_order(payload: OrderPayload) -> Order:
    if payload["total_cents"] < 0:
        raise ValueError("total_cents must be non-negative")
    return Order(
        id=payload["id"],
        status=OrderStatus(payload["status"]),
        total_cents=payload["total_cents"],
    )


def summarize(reader: OrderReader, order_id: int) -> str:
    order = reader.get(order_id)
    if order is None:
        return "missing"
    return f"{order.id}: {order.status.value} / {order.total_cents} cents"


if __name__ == "__main__":
    payload: OrderPayload = {"id": 1, "status": "paid", "total_cents": 990}
    order = to_order(payload)
    reader = MemoryOrders({order.id: order})
    assert summarize(reader, 1) == "1: paid / 990 cents"
    assert summarize(reader, 2) == "missing"
    print("success and missing paths passed")
```

`MemoryOrders` 沒有繼承 `OrderReader`，但只要方法形狀符合，靜態型別檢查工具便可視為符合 `Protocol`。`OrderStatus(payload["status"])` 會在不認識的值上拋 `ValueError`；`frozen=True` 防止一般的欄位重新指派，卻不等於深層不可變。若預設值是可變集合，用 `field(default_factory=...)` 建立每個實例各自的值。執行期仍要驗證外部字典缺鍵、型別與業務限制。

</details>

**閉卷口述：** 為何 `Order` 用 `dataclass`，狀態用 `Enum`，外部字典用 `TypedDict`，而 `summarize` 接受 `OrderReader`？說出一個限制：例如靜態型別標註不能替代執行期資料驗證。

- [ ] 自己寫出四個工具的用途，而非只背名稱。
- [ ] 實際跑成功與找不到訂單的兩條路徑。
- [ ] 能解釋 `Protocol` 的結構型別與 `TypedDict` 的執行期限制。

---

## Part 3｜React 回想：`useDebouncedValue` Hook 契約（15 分鐘）

回想[昨天的 Hook 契約練習](/docs/career-blueprint/week-05-day-01)。今天不看稿，也不開新 React 主題。想像搜尋框快速輸入 `a → ab → abc`，每次間隔短於 delay；再想像 delay 變動和元件卸載。

| 分鐘 | 閉卷動作 |
| ---: | --- |
| 0–5 | 口述 Hook 的 input、output、dependency、contract |
| 5–10 | 畫出快速輸入時 timer 建立、取消、更新值的時間線 |
| 10–13 | 說一個 trade-off：debounce 值與 debounce API 請求的責任如何分配 |
| 13–15 | 核對昨天的契約，只補最不確定的一點 |

**閉卷口述題：** 初始畫面應顯示什麼？`value` 或 `delay` 改變時哪個 timer 要取消？unmount 後能否讓舊 timer 繼續更新 state？在這個搜尋框裡，把 debounce 放在值層的收益和代價各是什麼？

<details>
<summary>完成口述後再核對</summary>

Hook 接受目前值與延遲時間，回傳延遲後才更新的值；初始輸出通常直接等於初始輸入，避免一開始顯示無意義的空值。Effect 依賴 `value`、`delay`：任一改變時清除舊 timer，再建立新 timer；cleanup 也在卸載時執行。取捨是 debounce 值可讓多個下游邏輯共用穩定輸入，但呼叫端仍須決定何時發請求、如何取消舊請求及處理回應競態；若只想限制一個 API 動作，直接在請求層處理可能更貼近需求。參考 [React `useEffect` 文件](https://react.dev/reference/react/useEffect)。

</details>

- [ ] 不看稿說出四欄契約、依賴與 cleanup 時機。
- [ ] 說出一個具體收益和成本，並以搜尋框情境解釋。

---

## Part 4｜每日 System Design × 高併發 Combo：SQL／NoSQL 選型（20 分鐘）

### 今日微題：比較 SQL／NoSQL 選型與 trade-off

沿用昨天的 users／orders。需求 A：付款成功要建立訂單並更新帳務狀態，要求明確的一致性與交易邊界；客服偶爾會臨時跨使用者、狀態與日期查詢。需求 B：每位使用者快速讀取自己的最近 20 筆訂單，查詢形狀固定，尖峰讀流量高。先寫出**查詢、更新、一致性、流量和故障要求**，再討論儲存方案。SQL 與 NoSQL 是資料模型的大類，不是性能等級；具體能力取決於產品與配置。選型可參考 [AWS Well-Architected 的存取模式指引](https://docs.aws.amazon.com/wellarchitected/latest/framework/perf_right_database_solution_access_patterns.html) 與 [DynamoDB 資料建模文件](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-modeling-nosql.html)。

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–4 | 列出 A、B 的讀寫與一致性需求 | 哪些操作不可接受舊資料 |
| 4–9 | 比較關聯式 SQL 與一種具體 NoSQL 模型 | 查詢彈性、交易、索引、資料複製 |
| 9–14 | 對 A、B 各做一個有前提的選擇 | 選擇理由和待驗證假設 |
| 14–18 | 四種主動產出選一項 | 小圖／三個數字／failure case／3 分鐘口述 |
| 18–20 | 寫一個反例或轉向條件 | 何時要重新評估選型 |

### 先分清兩種資料模型

**初步選型口訣：關聯多、查詢多變、需要一起更新 → 先評估 SQL；查詢形狀固定、能按明確的鍵取得資料 → 再評估 NoSQL。** 最後仍要用一致性要求和實際流量驗證選擇。「有關聯」是判斷起點，還要看實際會如何查詢與更新，不能只憑資料之間有連結就決定資料庫。

這裡的 **SQL** 指以 PostgreSQL 這類關聯式資料庫為例：資料分成 `users`、`orders`、`payments` 等表，以主鍵和外鍵表示關係；查詢時能依條件篩選、排序、彙總或 `JOIN`，多筆相關更新可放進交易。**NoSQL** 範圍很廣；以下只用 DynamoDB 這類**鍵值／文件資料庫**作具體比較。它通常先列出要回答的查詢，再為那些查詢設計鍵、項目與索引；不是把 SQL 換個語法，也不能代表所有 NoSQL 產品。參考 [PostgreSQL JOIN](https://www.postgresql.org/docs/current/tutorial-join.html)、[交易](https://www.postgresql.org/docs/current/tutorial-transactions.html) 與 [DynamoDB 的存取模式建模](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-modeling-nosql.html)。

| 問題 | 關聯式 SQL 常見做法 | 鍵值／文件 NoSQL 常見做法 |
| --- | --- | --- |
| **要查什麼？** | 先建實體與關係，再為重要查詢建索引；較容易處理後來新增的跨表或臨時查詢。 | 先列已知存取模式，讓主鍵或次要索引直接命中；新查詢若不符合既有鍵，可能要加索引、複製資料或另建讀取模型。 |
| **多筆資料如何保持一致？** | 交易可讓同一資料庫內的多個更新一起提交或回滾；外鍵、唯一性等約束可由資料庫檢查。 | 要看具體產品的條件寫入、交易和讀取一致性選項；DynamoDB 也支援交易，不能說「NoSQL 沒有交易」。若刻意維護多份讀取資料，還要處理副本同步。 |
| **大量固定讀取怎麼服務？** | 用符合篩選／排序的索引先量測；再視瓶頸考慮快取、讀取副本或分區。 | 若查詢形狀已知，可按鍵定位資料；須設計合適的分區鍵、排序鍵和流量分布，並量測熱鍵與索引成本。 |
| **主要代價在哪？** | 複雜查詢和交易較易表達，但索引、連線、寫入競爭與容量仍需管理；資料量變大不表示必須換資料庫。 | 固定查詢可以做得直接，但資料複製、存取模式變更、同步延遲、熱分區與多套資料的維運成本需要預先設計。 |

### 套回訂單情境：為什麼先選 SQL？

**需求 A 是權威寫入。** 假設收到已驗證的付款結果後，要在**同一個資料庫**建立訂單、記錄付款狀態與帳務紀錄。如果只成功寫入訂單、帳務紀錄卻失敗，系統會留下矛盾狀態；這些相關寫入適合在一個交易內一起成功或失敗。`users.id → orders.user_id` 也需要可檢查的關係。客服若臨時問「上週某狀態的訂單，依城市和付款方式統計」，關聯表的 `JOIN`、篩選與彙總更容易從現有資料組合出答案；仍要用實際查詢計畫與索引量測。**外部支付服務不在本地 SQL 交易裡**，它的成功、逾時、重試和對帳要另設計，不能以 `COMMIT` 保證跨服務原子性。[PostgreSQL 交易文件](https://www.postgresql.org/docs/current/tutorial-transactions.html)解釋了同一資料庫內的全成或全不成保證。

**需求 B 是固定形狀的讀取。** 「依 `user_id` 取最近 20 筆訂單」已知篩選欄位和排序方式。SQL 可先用昨天的 `(user_id, created_at DESC, id DESC)` 索引與 `LIMIT 20`；只要延遲、資料庫負載和成本符合目標，就沒有理由為這個查詢另設一套資料庫。若量測顯示尖峰列表讀取確實成為瓶頸，且產品允許列表短暫落後，才值得評估專用讀取模型。以 DynamoDB 為例，可把 `user_id` 作分區鍵、可排序的建立時間加訂單 ID 作排序鍵，依鍵查最近 20 筆；要先檢查鍵分布、查詢量、索引及容量成本。AWS 的[訂單查詢建模示例](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-modeling-nosql-B.html)也是按具體存取模式設計索引。

**若加第二套讀取模型，最大變化是「同一筆訂單有兩份表示」。** SQL 提交後，更新 NoSQL 列表可能晚幾秒甚至失敗。最近訂單列表可以在產品允許時標示更新時間或暫時回查權威資料；付款確認、是否扣款和能否退款等關鍵判斷，應依權威資料與明確的業務狀態。這個跨系統同步問題**不會因為兩邊都支援交易而自動消失**。DynamoDB 的一般表讀取可選不同一致性模式，但全域次要索引讀取是最終一致；要區分「單一資料庫內的讀取一致性」和「SQL 同步到另一個資料庫的延遲」。參考 [DynamoDB 讀取一致性](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html)與[交易 API](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html)。

### 什麼情況可以直接以 NoSQL 為主？

若服務從一開始就只有少數明確的鍵值／文件查詢，例如「依 `device_id` 取裝置目前狀態」或「依 `user_id` 取一段時間內的事件」，而且跨實體關聯查詢少、資料與流量可按鍵分散，這類 NoSQL 可能直接成為權威資料庫。仍須逐一確認條件寫入、交易範圍、讀取一致性、索引與故障恢復是否符合需求。若後來需要大量臨時跨實體查詢，可能要增加查詢索引或另外建立分析／搜尋資料源。**不是所有高流量都要用 NoSQL，也不是所有有交易的系統都只能用 SQL。**

做決策時，先寫出「最重要的三個查詢、最不能出錯的兩個寫入、可接受的資料延遲」，再量測目前方案是否達標。這比先看資料庫名稱更能說明選型理由。

**單選｜面對需求 A，哪個起點最有理由？**

- [ ] A. 因為有尖峰流量，直接把所有資料放進任意 NoSQL，交易需求之後再處理。
- [ ] B. 先以有交易和關聯查詢能力的 SQL 資料庫設計權威寫入，再量測瓶頸；若 B 的固定讀取成為瓶頸，再評估讀取模型。
- [ ] C. 因為客服查詢不固定，把所有狀態塞進一個快取 key。

<details>
<summary>先寫自己的選擇，再看參考取捨</summary>

**答案：B。** A 的跨資料更新與臨時查詢，讓關聯式 SQL 成為合理起點；仍需依具體資料庫的交易能力與查詢計畫驗證。B 若成為獨立且穩定的高流量讀取需求，可以先檢查索引、分頁、快取與讀取副本，必要時才增加依 `user_id` 取最近訂單的 NoSQL 讀取模型。這會帶來同步、重複儲存、補建與新舊資料可見性的成本。NoSQL 並非一律沒有交易或只能最終一致；例如 DynamoDB 有其交易與一致讀取能力，必須按具體產品和存取模式比較。

</details>

### 主動產出：四選一，自己完成並保存

#### [ ] 一張小圖

畫出「建立訂單 → SQL 權威寫入 → 讀取模型更新 → 查最近訂單」的箭頭，標出哪一步可以延遲、哪一步失敗會讓讀取資料變舊。若你只選 SQL，也畫出權威資料庫、訂單列表索引和讀取流量。

<details>
<summary>自己畫完再核對示意</summary>

```txt
付款／建單 → SQL：訂單與帳務交易提交 → 事件／同步工作 → 可選的 NoSQL 最近訂單讀取模型
                    │                                         │
                    └─ 權威資料與客服臨時查詢                   └─ 固定的 user_id 最近 20 筆查詢

讀取模型更新延遲或失敗 → 列表可能暫時缺少新訂單；需監控延遲並可重播／補建。
```

這只是需要固定高流量讀取模型時的一種架構，不代表今天必須建立第二套資料庫。

</details>

#### [ ] 三個數字

自訂三個帶單位的假設：①尖峰訂單列表讀取 QPS、②尖峰新訂單寫入 TPS、③若有非同步讀取模型，可接受的資料延遲秒數。算出讀寫比例，並回答該比例**能和不能**決定什麼。

<details>
<summary>算完再核對示範數字</summary>

假設列表讀取 **2,000 次／秒**、新訂單寫入 **100 筆／秒**、讀取模型可接受延遲 **5 秒**，則讀寫請求量比例為 `20:1`。這提示固定列表讀可能值得單獨優化，但不能單憑比例選定 NoSQL，也不能推算資料庫容量。仍需量測查詢 p95、索引效果、每次查詢的資料量、尖峰持續時間與延遲是否真能被產品接受。**5 秒是產品假設，不是系統保證。**

</details>

#### [ ] 一個 failure case

自行寫出「SQL 訂單已提交，但讀取模型更新失敗」的**觸發 → 使用者看到什麼 → 指標 → 補救 → 恢復驗證**，並說明哪些畫面必須讀權威資料。

<details>
<summary>先寫自己的故障鏈，再看參考</summary>

SQL 建單交易成功，但事件消費者暫停或更新 NoSQL 失敗。使用者可能在「最近訂單」看不到剛成立的訂單，卻在交易確認頁看到成功。監控事件積壓量、最舊未處理事件年齡、讀取模型更新失敗率，以及權威資料與列表的差異。訂單確認及付款狀態以權威 SQL 資料為準；列表明確呈現更新時間或暫時查權威來源。恢復消費後重播失敗事件、比對訂單 ID 與狀態，確認積壓歸零且延遲回到要求範圍。事件處理需能承受重試，避免重複寫出錯誤狀態。

</details>

#### [ ] 3 分鐘口述

```txt
0:00–0:45  A、B 的查詢、寫入與一致性要求。
0:45–1:30  為何選 SQL 作為權威寫入，以及要量測什麼。
1:30–2:15  若 B 成瓶頸，索引／快取／讀取模型的取捨。
2:15–3:00  一個同步故障與使用者可見的處理方式。
```

### 今日 System Design 驗收

- [ ] 能說出 SQL／NoSQL 的選擇所依據的具體需求，而非只說「哪個比較快」。
- [ ] 至少完成一項自己的小圖、三個數字、failure case 或 3 分鐘口述。
- [ ] 說出自己方案的一個代價，以及何種量測結果會讓你重新評估。
- [ ] 若未完成，已將本項加入週末補課清單；下週主線照原計畫前進。

---

## 今日結束打卡與週末補課

每個項目依實際證據選一種狀態；閱讀參考解析不算完成。

**LeetCode 3（單選）**

- [ ] 尚未完成。
- [ ] 提示後完成並跑過測試，尚待閉卷重寫。
- [ ] 已閉卷實作、測試並寫 Big-O。

**Python 四種工具（單選）**

- [ ] 尚未完成。
- [ ] 已看懂，但還沒自己寫出可執行範例。
- [ ] 已自己寫出範例、跑兩條路徑並說明型別限制。

**React 回想（單選）**

- [ ] 尚未閉卷口述。
- [ ] 已閉卷說出 Hook 契約及一個具體 trade-off。

**Database Scaling Combo（單選）**

- [ ] 尚未完成，加入週末補課清單。
- [ ] 已比較選型，但尚未完成主動產出，加入週末補課清單。
- [ ] 已比較選型並完成至少一項主動產出。

**未完成才排入週末補課：**

- [ ] 週六 30 分鐘：LeetCode 3 關掉參考重寫，跑本頁測資並口述不變量。
- [ ] 週六 20 分鐘：Python 重寫四種工具的小範例，驗證成功與找不到訂單。
- [ ] 週日 15 分鐘：React 閉卷重畫 timer 時間線，補說一個 trade-off。
- [ ] 週日 20 分鐘：System Design 重選 SQL／NoSQL 題，完成四種產出中的一項並保存；不延後下週主線。
- [ ] 今日全部完成，無需補課。

下次開始前，閉卷回答：`"abba"` 的左邊界為何不能後退？`TypedDict` 為何不能替代輸入驗證？訂單列表若有 5 秒讀取延遲，哪個畫面仍必須查權威資料？
