---
sidebar_position: 4
sidebar_label: "Day 4"
slug: "/career-blueprint/week-05-day-04"
title: "第 5 週 Day 4：Character Replacement、Python request／domain model 與 Sharding"
description: "140 分鐘日課：完成 LeetCode 424 的 Pattern、程式、測試與 Big-O；比較 dict、dataclass、Pydantic；用 partition key 設計資料庫分片。"
tags: [Career, Interview, NeetCode 150, Python, System Design]
keywords: ["Longest Repeating Character Replacement", "LeetCode 424", "Sliding Window", "Python", "dict", "dataclass", "Pydantic", "request model", "domain model", "partition key", "sharding", "Database Scaling"]
---

# 第 5 週 Day 4：字元替換、Python 資料邊界與分片鍵

> 安排日期：2026-10-08；實際練習以當日為準  
> 今日總時數：140 分鐘  
> 練習重點：演算法、Python 資料模型與系統設計  
> 本週 NC150 分類：Sliding Window  
> 本週 System Design 主題：Database Scaling

接續[第 5 週 Day 3](/docs/career-blueprint/week-05-day-03)。今天做一道新題，把昨天的視窗推進／收縮規則用在「最多替換 `k` 個字元」的條件；Python 則延續 Day 2 的型別工具，區分外部 request 與內部 domain model。參考答案先摺疊，完成自己的第一版與測試後再看。

作答方式：知識題先單選，再展開解析；進度題依實際結果勾選。Markdown 勾選不會在網站自動保存作答，程式、測試輸出、圖與口述紀錄請另存。「看懂參考答案」不能勾成獨立完成。

## 今日完成定義

- [ ] **NeetCode 150｜60 分鐘**：指定 Longest Repeating Character Replacement，完成 Pattern 判斷、程式、測試與 Big-O；Tree／Graph／DP 日後卡住時優先畫圖與追狀態，今天不額外加題。
- [ ] **Python 實作｜50 分鐘**：建立 request／domain model，比較 `dict`、`dataclass`、Pydantic 的責任；跑成功與錯誤路徑。
- [ ] **收尾｜10 分鐘**：執行測試，記錄實際結果，把未完成步驟移入週末補課清單。
- [ ] **每日 System Design × 高併發 Combo｜20 分鐘**：本週 Database Scaling；以 partition key 設計 sharding，自己完成一張小圖／三個數字／一個 failure case／3 分鐘口述中的至少一項。

題單：[NeetCode 150](https://neetcode.io/practice/practice/neetcode150)。System Design 若未完成，加入週末補課清單；**不影響下週主線**。

| 時間 | 任務 | 必須留下的證據 |
| --- | --- | --- |
| 20:30–21:30 | LeetCode 424 | 契約、Pattern 推導、第一版程式、測試與 Big-O |
| 21:30–22:20 | Python request／domain model | 三種表示的比較、可執行程式、成功與拒絕案例 |
| 22:20–22:30 | 收尾 | 測試命令與輸出、卡點與週末補做動作 |
| 22:30–22:50 | Database Scaling Combo | 分片鍵與路由圖、四種主動產出至少一項 |

---

## Part 1｜NeetCode 150：Longest Repeating Character Replacement（60 分鐘）

完整三階段題解見 [LeetCode 424｜Longest Repeating Character Replacement](/docs/algorithms/leetcode/f0401-0500/l0424-longest-repeating-character-replacement)。先讀該頁 Stage A 的題意與限制；前 30 分鐘自己推導並保存第一版，不展開 Stage B。題目給大寫英文字串 `s` 和非負整數 `k`，最多替換 `k` 個位置，求能變成同一字母的**最長連續片段長度**；不必真的修改字串，也不必用滿 `k`。

### 今日 60 分鐘執行節奏

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–8 | 確認 Input／Output 與限制，手算兩例 | 題目契約、預期答案 |
| 8–18 | 提出暴力解與成本 | 枚舉片段時重複做什麼 |
| 18–30 | 推導視窗可行條件與縮窗時機 | 頻次圖、Pattern 與不變量 |
| 30–45 | TypeScript 或 Python 閉卷實作 | 保存第一版與提示使用紀錄 |
| 45–55 | 跑一般與邊界測資，修正 | 預期／實際、失敗原因 |
| 55–60 | 寫 Big-O、口述為何不漏答案 | 時間、空間及最易錯的一例 |

### 1. 先確認契約與 Pattern

用 `s = "AABABBA"`、`k = 1` 手畫每次加入右端字元後，視窗內各字母的數量。先回答：若視窗長度為 `L`，出現最多的字母有 `M` 個，至少需替換幾個位置？答案是 `L - M`，請在自己的紙上先推導再展開解析。

```txt
右端加入：       A  A  B  A  B  B  A
目前視窗：      __ __ __ __ __ __ __
最高字母頻次：  __ __ __ __ __ __ __
至少需替換：    __ __ __ __ __ __ __
左界是否移動：  __ __ __ __ __ __ __
```

**單選｜哪個條件表示目前片段需要縮小？**

- [ ] A. `視窗長度 - 視窗內最高字母頻次 > k`。
- [ ] B. `視窗長度 > k`，因為整段每個字元都要替換。
- [ ] C. 只要右端字母和左端字母不同，就一定縮窗。

<details>
<summary>先算出自己的條件，再看答案與解析</summary>

**答案：A。** 保留出現最多的字母，其餘位置換成它，所需替換次數就是 `L - M`。若超過預算，右端繼續擴大不會讓這個已超額的起點重新變成更長的合法片段，所以左界向右縮到條件再次成立。這個固定 26 個大寫字母的版本每輪可重新求 `max(counts)`，讓視窗條件保持精確；避免把「歷史最高頻次」誤當成當前視窗的精確最高頻次。

</details>

先寫出最直接的做法：枚舉每個起點與終點，逐段統計字母頻次，找到可用 `k` 次替換的最大長度。再指出它反覆統計重疊片段；這才是選擇滑動視窗的理由。

```txt
最直接正確做法：＿＿＿＿＿＿
它重複的工作：＿＿＿＿＿＿
我的 Pattern：＿＿＿＿＿＿
每次 expand 的動作：＿＿＿＿＿＿
需要 shrink 的條件：＿＿＿＿＿＿
每輪結束的不變量：＿＿＿＿＿＿
```

### 2. 閉卷實作與測試

選一種語言從空白實作 `characterReplacement(s, k)`／`character_replacement(s, k)`。另一種語言可以留作週末練習，不為了湊雙語而擠掉推導與測試時間。測試前先手算預期：

| `s` | `k` | 預期 | 要抓的錯誤 |
| --- | ---: | ---: | --- |
| `"ABAB"` | 2 | 4 | 可以改兩個字元 |
| `"AABABBA"` | 1 | 4 | 收縮後仍須找到最長片段 |
| `"AAAA"` | 0 | 4 | 已全相同，不須修改 |
| `"ABBA"` | 0 | 2 | 不可跨越不同字元 |
| `"ABC"` | 1 | 2 | 只可替換一個位置 |
| `"A"` | 0 | 1 | 最短合法輸入 |

<details>
<summary>保留第一版並跑測試後，再看參考實作</summary>

以下用**目前視窗精確最高頻次**，便於直接檢查不變量。字母表固定為 26 個大寫英文字母，因此每輪求最大頻次仍是常數工作。

```ts
function characterReplacement(s: string, k: number): number {
  const counts = Array<number>(26).fill(0);
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    counts[s.charCodeAt(right) - 65]++;
    while (right - left + 1 - Math.max(...counts) > k) {
      counts[s.charCodeAt(left) - 65]--;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }

  return best;
}
```

```python
def character_replacement(s: str, k: int) -> int:
    counts = [0] * 26
    left = 0
    best = 0

    for right, char in enumerate(s):
        counts[ord(char) - ord("A")] += 1
        while right - left + 1 - max(counts) > k:
            counts[ord(s[left]) - ord("A")] -= 1
            left += 1
        best = max(best, right - left + 1)

    return best
```

每輪 `while` 結束後，`counts` 精確代表 `[left, right]`，且 `視窗長度 - max(counts) <= k`；因此更新 `best` 的視窗確實可在預算內變成同一字母。每個字元最多加入、移出視窗各一次；每次計算最高頻次最多掃 26 格，所以時間 `O(26n) = O(n)`、額外空間 `O(26) = O(1)`。這個結論依賴字母表固定；若輸入改成任意 Unicode 字元，要重新分析表示方式與成本。

</details>

### 3. 今日演算法驗收

- [ ] 讀 Stage B 前能說出暴力解的重複工作，從 `L - M <= k` 推導 Pattern。
- [ ] 保存自己的第一版；若看過提示，記下提示層級與修改原因。
- [ ] 跑完六組測資，保留至少一組實際輸出與失敗修正。
- [ ] 能口述 `expand`、`shrink` 和每輪合法視窗的不變量。
- [ ] 寫出時間 `O(n)`、額外空間 `O(1)`，說明為何 26 是常數。

Tree／Graph／DP 是後續題型的卡關規則：Tree／Graph 先畫節點、邊與走訪順序，DP 先列狀態、轉移及小表；今天的 424 屬於 Sliding Window，追蹤的是左右界與字母頻次。

---

## Part 2｜Python 實作：request／domain model（50 分鐘）

情境：API 收到建立訂單的 JSON，包含 `user_id`、`product_id`、`quantity`。今天只處理資料進入程式的邊界與 domain 物件建立，**不連資料庫、不模擬已付款**。沿用 Day 2 的 `dataclass`／`TypedDict` 概念，實際比較原始 `dict`、標準函式庫 `dataclass`、Pydantic。參考 [Python dataclasses 文件](https://docs.python.org/3/library/dataclasses.html)與 [Pydantic models 文件](https://pydantic.dev/docs/validation/latest/concepts/models/)。

### 1. 今日目標與時間分配

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–8 | 寫 request 與 domain 契約 | 欄位、有效範圍、錯誤處理 |
| 8–18 | 用 `dict` 手寫取值與檢查 | 一條成功、一條拒絕路徑 |
| 18–30 | 建 `dataclass` domain model | 正值不變量與不可變欄位 |
| 30–42 | 建 Pydantic request model 並轉 domain | 外部輸入驗證、明確轉換 |
| 42–50 | 跑測試並比較三者 | 實際輸出與一個取捨 |

### 2. 先選每層要負責什麼

| 表示方式 | 適合的位置 | 今天要確認的限制 |
| --- | --- | --- |
| `dict[str, object]` | 剛解出的外部 JSON，可靈活接收欄位 | 它本身不會檢查欄位是否存在或型別是否正確；每次取值都要小心 |
| `@dataclass(frozen=True)` | 已確認有效的 domain 資料；方法中保護業務不變量 | 型別註記本身不做 runtime validation；需在 `__post_init__` 明確檢查 |
| Pydantic `BaseModel` | request 邊界的結構、型別與範圍驗證 | 有額外依賴；預設可能做資料轉型，本練習採 strict 欄位以拒絕 `"2"` |

**單選｜JSON 傳來 `quantity: "2"`，今日契約要求真正的整數；哪個判斷正確？**

- [ ] A. `dict` 的型別註記會在執行時自動拒絕字串。
- [ ] B. `dataclass` 的型別註記會在執行時自動拒絕字串。
- [ ] C. 在 request 邊界明確驗證；Pydantic strict 欄位可拒絕字串，再轉成 domain model。

<details>
<summary>選完再看答案與解析</summary>

**答案：C。** `dict` 和標準 `dataclass` 的註記主要供閱讀與靜態工具使用。Pydantic 可以檢查外部資料，但預設解析行為可能轉型；今天用 `Field(strict=True)` 明確拒絕字串整數。domain 的正值與空商品 ID 規則仍由 domain 物件自己維持，避免其他呼叫者繞過 request 層建立無效物件。

</details>

### 3. 建立最小練習檔案

以下以 Python 3.10 以上為例；若 Day 2 已有虛擬環境，就沿用。Pydantic 範例使用 v2 的 `model_validate` API。請在自己的練習目錄建立 `models.py` 和 `test_models.py`：

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install 'pydantic>=2,<3'
```

先自行完成這些契約，再展開參考程式：

```python
# models.py
# 輸入示例：{"user_id": 7, "product_id": "book", "quantity": 2}
# 有效：user_id、quantity 都是正整數；product_id 去除空白後非空。
# 無效：缺欄位、字串整數、布林值冒充整數、quantity <= 0、空商品 ID。
# 從有效 request 明確建立 OrderDraft；domain 仍維持相同業務不變量。
```

<details>
<summary>完成自己的版本後再看：models.py 參考實作</summary>

```python
from dataclasses import dataclass
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


@dataclass(frozen=True)
class OrderDraft:
    user_id: int
    product_id: str
    quantity: int

    def __post_init__(self) -> None:
        if type(self.user_id) is not int or self.user_id <= 0:
            raise ValueError("user_id must be a positive int")
        if not isinstance(self.product_id, str) or not self.product_id.strip():
            raise ValueError("product_id must be non-empty")
        if type(self.quantity) is not int or self.quantity <= 0:
            raise ValueError("quantity must be a positive int")


class CreateOrderRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    user_id: int = Field(gt=0, strict=True)
    product_id: str = Field(min_length=1, strict=True)
    quantity: int = Field(gt=0, strict=True)


def to_domain(raw: dict[str, Any]) -> OrderDraft:
    request = CreateOrderRequest.model_validate(raw)
    return OrderDraft(
        user_id=request.user_id,
        product_id=request.product_id,
        quantity=request.quantity,
    )
```

`raw` 是尚未驗證的外部資料；Pydantic 拒絕不符合 request 契約的值。轉換函式把邊界模型換成內部 `OrderDraft`，因此未來 HTTP 欄位名稱或版本改變時，可以在邊界做映射。`frozen=True` 禁止一般欄位重新賦值，但不是深層不可變保證；本例欄位都是基本值。domain 自己也檢查正值，因為它可能從排程、CLI 或其他程式路徑直接建立。

</details>

### 4. 寫測試並跑出自己的結果

在自己的 `test_models.py` 至少測四條路徑：

| 輸入 | 預期 | 驗證點 |
| --- | --- | --- |
| `{"user_id": 7, "product_id": "book", "quantity": 2}` | 建立 `OrderDraft(7, "book", 2)` | 正常 request → domain |
| `{"user_id": 7, "product_id": "book", "quantity": "2"}` | 拒絕 | strict 型別檢查 |
| `{"user_id": 7, "product_id": "  ", "quantity": 2}` | 拒絕 | 去空白後不可為空 |
| `{"user_id": 7, "product_id": "book", "quantity": 0}` | 拒絕 | 正值規則 |
| 直接建 `OrderDraft(7, "book", 0)` | 拒絕 | domain 不依賴 HTTP 層才有效 |

<details>
<summary>自己寫完測試後再核對最小 unittest</summary>

```python
import unittest
from pydantic import ValidationError

from models import OrderDraft, to_domain


class ModelTests(unittest.TestCase):
    def test_valid_request(self) -> None:
        raw = {"user_id": 7, "product_id": "book", "quantity": 2}
        self.assertEqual(to_domain(raw), OrderDraft(7, "book", 2))

    def test_rejects_invalid_request(self) -> None:
        invalid = [
            {"user_id": 7, "product_id": "book", "quantity": "2"},
            {"user_id": 7, "product_id": "  ", "quantity": 2},
            {"user_id": 7, "product_id": "book", "quantity": 0},
        ]
        for raw in invalid:
            with self.subTest(raw=raw), self.assertRaises(ValidationError):
                to_domain(raw)

    def test_domain_rejects_invalid_quantity(self) -> None:
        with self.assertRaises(ValueError):
            OrderDraft(7, "book", 0)


if __name__ == "__main__":
    unittest.main()
```

</details>

執行 `python -m unittest discover -v`，保存命令、實際輸出與失敗原因。若 Pydantic 安裝失敗，先完成純標準函式庫的 `dict`／`dataclass` 兩段，將 request 驗證列為週末補課；不可把「看懂範例」標成已跑通。

### 5. Python 今日驗收

- [ ] 能指出原始 `dict`、request model、domain model 各在哪個邊界。
- [ ] 能說明 `dataclass` 型別註記與 Pydantic runtime validation 的差別。
- [ ] 成功路徑回傳 domain 物件；錯誤路徑至少測字串整數、空商品 ID、零數量。
- [ ] 執行測試並保留實際輸出；說出 Pydantic 的額外依賴與 strict 設定取捨。

---

## Part 3｜收尾：測試與週末補課（10 分鐘）

前 4 分鐘重跑演算法與 Python 測試；後 6 分鐘記錄尚未完成的**最小步驟**，指定週末時段與驗收證據。先做完 System Design 的 20 分鐘 Combo，再核對它是否也要加入下方清單。

| 項目 | 實際測試命令／證據位置 | 結果 | 若未完成，下一步 |
| --- | --- | --- | --- |
| LeetCode 424 | `＿＿＿` | `＿＿＿` | `＿＿＿` |
| Python request／domain model | `＿＿＿` | `＿＿＿` | `＿＿＿` |
| Sharding Combo（完成後回填） | `＿＿＿` | `＿＿＿` | `＿＿＿` |

### 未完成才加入的週末補課清單

- [ ] 週六 30 分鐘：關掉 Stage B，重新推導 `L - M <= k`，閉卷重寫 424，跑六組測資並保存輸出。
- [ ] 週六 25 分鐘：完成 `CreateOrderRequest → OrderDraft`，重跑成功、字串整數、空商品 ID、零數量測試。
- [ ] 週日 20 分鐘：重畫 `user_id` 分片路由，補一張圖／三個數字／failure case／3 分鐘口述中的一項，並標出熱點或擴片風險。
- [ ] 今日全部完成，無需補課；此項不可與上面任一補課項同時勾選。

---

## Part 4｜每日 System Design × 高併發 Combo：partition key 與 sharding（20 分鐘）

### 今日微題：替 users／orders 選分片鍵

沿用本週情境：最常見讀取是「某位使用者最近 20 筆訂單」，建立訂單時也已知 `user_id`。假設單庫容量與寫入壓力**經量測**已成瓶頸，先設計跨資料庫節點的 sharding。今天的 partition key 候選是 `user_id`、`order_id`、`created_at`；在選之前，列出查詢、資料分布、熱點與擴片成本。讀副本處理部分讀負載，分片才可能分攤資料量與寫入負載；兩者責任不同。延伸閱讀：[專案資料庫擴展筆記](/docs/system-design/volume-1/chapter-01)與 [PostgreSQL 表格分區文件](https://www.postgresql.org/docs/current/ddl-partitioning.html)；後者是單一資料庫內的 table partitioning，不等同於跨節點 sharding。

| 分鐘 | 動作 | 產出 |
| ---: | --- | --- |
| 0–4 | 寫出最常見查詢與分片前瓶頸 | 為何需要分片，不只因流量看起來大 |
| 4–9 | 比較三個 key，選 `user_id` 或說明替代方案 | 查詢能否直接路由、分布風險 |
| 9–14 | 畫 Router → 四個 shard 的讀寫路徑 | 同一使用者的訂單落在同一片 |
| 14–18 | 推演 hot user 或 4→5 片變更 | 一個具體失敗與修復步驟 |
| 18–20 | 完成四選一主動產出 | 圖／數字／failure case／口述 |

**單選｜以「依 `user_id` 查最近 20 筆訂單」為主要查詢，哪個起點較合理？**

- [ ] A. 以 `created_at` 切片，因為最近訂單一定只在最新一片。
- [ ] B. 以穩定的 `user_id` 路由，同一使用者的訂單留在同一片；另外評估熱門使用者、跨使用者報表與重分片。
- [ ] C. 每次查最近訂單都廣播到全部分片，之後再看效能。

<details>
<summary>先說出自己的 key 與查詢路徑，再看答案</summary>

**答案：B。** 有 `user_id` 時可直接定位一個 shard；同一使用者的訂單若按 `created_at` 分散到多片，最近 20 筆可能要跨片查詢後合併。`order_id` 可方便以訂單 ID 定位，但「某使用者最近訂單」可能要另設 user → shard 的索引或跨片查詢。選 `user_id` 也不是萬靈丹：大型企業帳號或機器流量會形成 hot key，跨使用者報表仍需彙總路徑。

</details>

<details>
<summary>畫完自己的路由後，再核對示意與擴片陷阱</summary>

```txt
建立訂單／查使用者訂單 → API → Router（讀寫同一版路由規則）
                                  │
                      shard = user_id % 4   ← 教學示意
                        ├─ 0 → DB shard 0
                        ├─ 1 → DB shard 1
                        ├─ 2 → DB shard 2
                        └─ 3 → DB shard 3

依 user_id=7 查最近 20 筆 → shard 3 內按 (user_id, created_at DESC, id DESC) 查詢
跨使用者報表 → 另設聚合路徑，不能假裝仍是單片查詢
```

`user_id % 4` 只用來說明**確定性路由**，不是可直接上線的擴容策略。若改成 `% 5`，以 ID `0..19` 為例，有 16 個 ID 的路由會改變，舊資料卻不會自己搬家；讀寫兩邊若使用不同規則，可能找不到訂單。擴片至少要規劃新舊映射、回填、增量同步、校驗、切換與回退。真實系統可用穩定雜湊／虛擬節點或映射表降低搬動範圍，但仍要實際遷移資料。`user_id` 的資料筆數均勻，也不能保證每片 QPS 均勻。

</details>

### 主動產出：四選一，自己完成並保存

#### [ ] 一張小圖

畫出 API、Router、四個 shard、`user_id` 路由規則，標「建單寫入」和「最近 20 筆讀取」都到哪一片；再畫一條跨使用者報表路徑。把自己選的 key 寫在圖上，不能只寫「分片」。

#### [ ] 三個數字

自行設三個帶單位的假設：總訂單數、尖峰讀 QPS、單一最熱 `user_id` 的讀 QPS。用四片計算**平均**每片訂單數與讀 QPS，再說明最熱使用者造成的**最低**單片負載。例如假設 `1,200,000` 筆訂單、`4,000 reads/s`、一位使用者 `1,500 reads/s`，平均是 `300,000 筆/片`、`1,000 reads/s/片`，但熱使用者所在片至少承受 `1,500 reads/s`。這些只是練習假設，不能當作量測或容量保證。

#### [ ] 一個 failure case

寫出「從四片改五片，某個 API 仍用舊路由規則」的**觸發 → 使用者現象 → 觀測 → 緩解 → 校驗**。例如讀請求落舊片、寫請求落新片，使用者查不到剛建立的訂單；觀測按路由版本切開的查無資料率、雙寫差異與遷移進度；暫停切換、統一版本或查新舊位置，再逐筆對帳。不能靠單純重試同一錯誤路由恢復。

#### [ ] 3 分鐘口述

```txt
0:00–0:40  主要查詢、單庫瓶頸與為何現在考慮分片
0:40–1:20  partition key、讀寫如何由 user_id 路由
1:20–2:05  熱門使用者與跨使用者查詢的代價
2:05–3:00  四片擴五片時的搬遷、版本、校驗與回退
```

### 今日 System Design 驗收

- [ ] 說得出 `user_id` 分片鍵服務哪個常見查詢，並能畫出讀寫同一條路由。
- [ ] 說出至少一個 hot key 或跨片查詢的代價。
- [ ] 不把更改 `% 4` 為 `% 5` 當作完成擴片；有資料搬遷與路由版本計畫。
- [ ] 自己完成並保存四種主動產出中的至少一項。
- [ ] 若未完成，已加入週末補課清單；下週主線照原計畫前進。

---

## 今日結束打卡

每項依實際證據**單選**一種狀態；讀過參考程式與示範圖不等於完成。

**LeetCode 424**

- [ ] 尚未完成。
- [ ] 參考後完成，仍需閉卷重寫。
- [ ] 已獨立完成 Pattern、程式、六組測試與 Big-O。

**Python request／domain model**

- [ ] 尚未完成。
- [ ] 已看懂比較，但尚無可執行模型或測試。
- [ ] 已自己建立模型，跑過成功與拒絕案例。

**Database Scaling Combo**

- [ ] 尚未完成，加入週末補課清單。
- [ ] 已選 key，但尚無主動產出，加入週末補課清單。
- [ ] 已完成至少一項自己的小圖、三個數字、failure case 或口述。

**收尾**

- [ ] 已保存測試命令與實際結果，未完成步驟已移入週末清單。
- [ ] 尚未完成，週末補做測試與清單。

明天開始前閉卷回答：`L - max(counts)` 代表什麼？為什麼 `dataclass` 註記不等於外部資料驗證？`user_id % 4` 改為 `% 5` 後，為什麼只更新 Router 還不夠？
