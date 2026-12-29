---
title: "02 · Etch PM / Clean / Seasoning"
description: "干法刻蚀腔室三层嵌套维护体系、dispatch_state 状态机、含片间 WAC 与不均匀分腔余量的 RF Hours 前置校验公式、PHM 2018 退化公开基准与错峰保养。"
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E116", "E157"]
---

# 02 · Etch PM / Clean / Seasoning

<div class="keyline" markdown>

**维护结束绝不等于产能恢复，EAP Available 也不等于工艺就绪。** 干法刻蚀腔室是一个持续处于“聚合物沉积 + 部件腐蚀”衰退中的反应器；从 Wet Clean 大修重装回到稳定量产，必须跨越抽真空、等离子体暖腔、5–25 片 Seasoning 假片与 Monitor 控片量测验收四道关卡。 <span class="badge badge--done">v3.0</span>

</div>

---

## 1 三层嵌套维护体系与工程量级

| 维护层级 | 触发周期与工程量级 | 物理动作与硬件对象 | 对 RTD 调度的直接影响 |
| :--- | :--- | :--- | :--- |
| **L1 · 无晶圆自动干洗（WAC）** | 片间或批间高频执行；典型 **10–70 s**（严禁加底偏压防击伤 ESC）+ **60 s WRS** 或 30–60 s He 吹扫 | 通入 $\text{SF}_6/\text{Cl}_2/\text{O}_2$ 或 $\text{NF}_3/\text{O}_2$ 清除腔壁氟碳/卤化物聚合物 | 替代人工假片干洗可提 Uptime **>10%** <span class="ev ev--b">B 原厂规格</span>；**其射频导通时长必须计入 RF Hours 消耗** |
| **L2 · Focus Ring 边缘环寿命** | 按累计 **RF Hours** + 电容/厚度原位传感 + 边缘 Die 缺陷趋势判定 | 更换磨损变薄的 Si / CVD SiC / $\text{Y}_2\text{O}_3$ 边缘环，重置边缘鞘层高度 | 配备 **Lam Corvus R** 可不断真空在线换环，压缩停机窗 <span class="ev ev--b">B 原厂规格</span> |
| **L3 · 湿法拆腔大修（Wet Clean PM / MTBC）** | 介质腔典型 **~100 RF Hours**；铝金属腔基线 **70–90 RF Hours**（约 10 天一洗），优化后达 **250–500+ RF Hours** | 破真空拆腔更换 Swap-Kit 或酸洗/喷砂，重装抽真空后执行完整 Seasoning 与控片认证 | 必须执行 **RUL 防批中锁机校验**、**多腔错峰保养**与假片盒提前备料 |

---

## 2 Chamber `dispatch_state` 状态机设计

RTD 必须融合 **EAP 状态 + FDC/SPC 健康度 + MES 工程确认 + Seasoning 计数**，维护独立的 `dispatch_state` 状态机：

```text
DOWN / WET_PM
  ──(重装抽真空完成)──▶ POST_PM
  ──(等离子体暖腔 5–15 min)──▶ SEASONING (连续消耗 5–25 片假片)
  ──(假片达标)──▶ QUAL_CHECK (跑 Monitor 控片送检 ER / 均匀性 / 颗粒)
  ──(量测 Pass & PE 签放)──▶ PRODUCTION
  ──(FDC 预警 / C1-C2 漂移 / OES 衰减)──▶ DRIFT_WARNING
  ──(OOC / 电弧 / RUL=0 / 颗粒超标)──▶ INHIBIT / CLEAN ──▶ 回到 WET_PM 或 SEASONING
```

| `dispatch_state` | 允许派工对象 | 硬性限制与自动转换条件 |
| :--- | :--- | :--- |
| **`POST_PM`** | 仅允许暖腔等离子体配方与 `Dummy / Seasoning` 假片 | 禁止一切生产批次；完成 5–15 min 暖腔后转入 `SEASONING` |
| **`SEASONING`** | 仅允许 `Seasoning Wafers` | 严禁 Critical/Semi-Critical 批次；运行满规定片数（**5–25 片**）转入 `QUAL_CHECK` |
| **`QUAL_CHECK`** | 仅允许 `Monitor / Test Wafer`（联动 `Seq Run` 预约端口） | 暂停自动生产派工；量测达标且 PE 放行后转 `PRODUCTION` |
| **`PRODUCTION`** | 全部经认证的生产批次 | 正常参与多目标派工；受 $RUL_{\text{RF}}$ 与污染矩阵约束 |
| **`DRIFT_WARNING`** | 仅允许 Normal 非关键层（显著降权） | 剥离 Critical 资格，设 `yellow_aging` 计时升级报警 |
| **`INHIBIT`** | 无（P0 硬过滤拦截） | 由 FDC/VM 秒级触发或 RF Hours 归零触发，经 Clean/PM 闭环复位 |

---

## 3 RUL 感知派工：修正版 RF Hours 前置校验公式

在超长配方（特别是 3D NAND 低温 HARC）中，如果 RTD 不在派工前准确核算单腔射频消耗量，极易发生整批跑至一半触达 MTBC 硬上限而被迫锁腔的严重事故。

### 3.1 补入片间 WAC 与不均匀分腔余量的前置校验公式

派工前，RTD 依据目标批次片数 $N_w$、当前可用合格并行腔数 $m$、配方单片刻蚀射频时长 $t_{\text{RF,wafer}}$、**片间 WAC 等离子体干洗射频时长 $\Delta t_{\text{WAC}}$** 以及**不均匀分腔余量 $\delta_{\text{imbal}}$**（应对并行腔因节拍微差、OES 终点提前/滞后或机械手抢占导致的非绝对均分），核算最负荷腔的预计 RF 消耗：

$$\Delta t_{\text{RF,max}} = \left(\left\lceil \frac{N_w}{m} \right\rceil + \delta_{\text{imbal}}\right) \cdot \left(t_{\text{RF,wafer}} + \Delta t_{\text{WAC}}\right) \le RUL_{\text{RF},c} - \delta_{\text{margin}}$$

式中：
- $RUL_{\text{RF},c} = \text{Limit}_{\text{RF},c} - \text{Used}_{\text{RF},c}$ 为候选腔室 $c$ 的剩余 RF Hours；
- $\Delta t_{\text{WAC}}$ 为每片晶圆加工完毕后触发的无晶圆自动干洗等离子体导通时长（若为批间 WAC，则按单腔分摊系数折算）；
- $\delta_{\text{imbal}}$ 为不均匀分腔缓冲片数（通常取 **0–1 片** <span class="ev ev--d">D 厂内标定</span>）；
- $\delta_{\text{margin}}$ 为终点波动与安全保护裕度（如 **0.1–0.3 RF Hours** <span class="ev ev--d">D 厂内标定</span>）。

### 3.2 3D NAND 低温 HARC 工程算例

以 25 片装 10 µm 低温 HARC 批次为例（单片刻蚀射频耗时 **33 min = 0.55 RFh**，片间 WAC 干洗 **60 s ≈ 0.017 RFh**，取 $\delta_{\text{imbal}} = 0$）：
- **4 腔并行运行**：最负荷腔需加工 $\lceil 25/4 \rceil = 7$ 片，预计消耗 $\Delta t_{\text{RF,max}} = 7 \times (0.55 + 0.017) \approx \mathbf{3.97\text{ RF Hours}}$；
- **拦截与“吃干榨净”策略**：若某腔室当前 $RUL_{\text{RF}} = 2.0\text{ RF Hours}$，强行投片必在批中触发硬性 PM 锁机。RTD 应直接拦截该 HARC 批次，改派短耗时常规配方（如 60 s 刻蚀 + 30 s WAC，7 片仅耗 **0.175 RFh**）将剩余寿命吃干榨净，并提前 **2–4 小时** <span class="ev ev--d">D 厂内标定</span> 触发 PM 备料预警。

---

## 4 多腔错峰保养、PHM 2018 公开基准与 RUL 门控

1. **严防多腔同班共振**：在 4–12 腔集群机台上，绝不允许 2 个及以上同类腔室在同一班次同时触达 MTBC 阈值。RTD 通过日常分片权重主动拉开同机各腔 `rf_hours_used` 梯度（如错开 **20–30 RF Hours** <span class="ev ev--d">D 厂内标定</span>），实现错峰保养（Staggered PM）。
2. **PHM 2018 刻蚀退化公开基准（Ion Mill Etch）**：在半导体设备预测性维护领域，**PHM Data Challenge 2018** 提供了极具代表性的离子刻蚀机真实多传感退化数据集（包含 **20 台机台**、24 维时序传感器信号如气流/电压/电流/温压与 3 类典型故障模式：Flowcool 流量/压力异常、Dropped Wafer 等），已成为工业界验证 **RUL 估计模型（LSTM / TCN / Survival Analysis / Hotelling $T^2$）** 的标准公开基准 <span class="ev ev--a">A 文献/SEMI</span>。
3. **从静态 RF Hours 迈向 RUL 门控**：结合 Duc 等人（*IEEE TSM*, 2014）颗粒失效负二项分布模型 <span class="ev ev--a">A 文献/SEMI</span> 与 PHM 2018 类多传感退化建模，RTD 将传统的硬性阈值 $\text{Used}_{\text{RF}} \le \text{Limit}_{\text{RF}}$ 升级为**双保险 RUL 门控**：

   $$\text{Admit}(l, c) \iff \left(\Delta t_{\text{RF,max}} \le RUL_{\text{RF},c} - \delta_{\text{margin}}\right) \;\land\; \left(\widehat{RUL}_{\text{PHM},c} \ge T_{\text{lot,est}} + T_{\text{buffer}}\right)$$

   任一条件不满足即触发 `P0` 拦截并排定预维护窗口，避免过度保守换件与突发批中宕机。

---

## 5 核心验证指标

- `post_pm_critical_lot_count`（恢复期误派关键批次数，目标为 **0**）；
- `mid_lot_pm_interlock_count`（批中触发 PM 锁腔次数，目标为 **0**）；
- `first_lot_ooc_rate`（大修后首单量测超标率）；
- `seasoning_dummy_ratio`（润腔假片与控片占总加工片数之比）；
- `chamber_state_aging`（`QUAL_CHECK` 与 `DRIFT_WARNING` 平均滞留时长）。

---

相关：[Etch 区派工档案](index.md) · [01 · Chamber 级建模](01-chamber级建模.md) · [03 · Recipe Family 与污染序列](03-recipe-family与污染序列.md) · [05 · 避坑清单与文献](05-避坑清单.md)
