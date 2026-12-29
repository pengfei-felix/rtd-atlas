---
title: "03 · Etch Recipe Family 与污染序列"
description: "干法刻蚀化学污染记忆根因、按物理腔型严格拆分的 From-To 切换矩阵（导体 ICP 氯/溴/氟碳族 vs 介质 CCP 聚合物态与 Cryo HARC 专腔隔离）、Campaigning 三模式与打分骨架。"
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E116", "E157"]
---

# 03 · Etch Recipe Family 与污染序列

<div class="keyline" markdown>

**Etch 的 Setup 矩阵必须首先按物理腔体架构隔离，绝不能把 ICP 导体腔与脉冲 CCP 低温介质腔塞进同一张切换表。** 在同一物理腔内，腔壁聚合物与卤素残留具有极强的**非对称记忆效应（Memory Effect）**：A→B 可能只需 60 秒干洗，而 B→A 却可能诱发 $\text{AlF}_x/\text{TiOCl}$ 难清沉积甚至整批报废。 <span class="badge badge--done">v3.0</span>

</div>

---

## 1 化学污染记忆与腔型隔离原则

四大物理化学机制构成了刻蚀区序列约束的底层红线：

1. **物理腔体架构绝不混用**：导体刻蚀（Si / Poly / Fin / Gate / Metal）运行于 **ICP/TCP 高密度导体腔**（顶部感性线圈，独立偏压）；介质刻蚀（$\text{SiO}_2$ / $\text{Si}_3\text{N}_4$ / Low-k / HARC）运行于 **CCP 平行板介质腔**（双频/脉冲高能离子轰击）；而 **3D NAND Cryo HARC** 更是运行于 **-60 °C 至 -80 °C 深冷脉冲 CCP 专腔**。三者硬件拓扑、射频源与温控系统完全不同，**根本不存在同腔相互切换的物理可能**。
2. **FEOL vs. BEOL 金属污染绝对隔离**：前道晶体管区（FEOL）对 Cu、Al 等快扩散金属零容忍，前后道机台与刻后清洗路线彻底物理隔离。
3. **F / Cl / Br 卤素化学体系禁混**：
   - 残留氟（F）电负性极强、极难抽净，会直接毒化后续硅刻蚀速率；在铝刻蚀腔中引入过多 $\text{SF}_6$ 会生成难挥发 **$\text{AlF}_x$** 沉积物；
   - 钛/钽（Ti/Ta）在氯溴工艺中遇氧会生成厚重难清的 **$\text{TiOCl}$ / $\text{TaOCl}$** 沉积层。
4. **腔壁聚合物化学计量比与温区滞后**：即使在同一介质 CCP 腔内，不同氟碳比（C/F ratio）配方与不同开孔率版图形成的聚合物膜厚/硬度迥异，切换后需执行 Full WAC + WRS + Seasoning 拉稳。

---

## 2 非对称 From-To 污染与切换矩阵（按物理腔型拆分）

> [!CAUTION] 架构纠偏说明（v3.0）
> 旧版将 FEOL Si/Poly（ICP 导体腔）与 3D NAND Cryo HARC（-60 °C 脉冲 CCP 介质腔）画在同一张同腔切换矩阵内，属于严重工艺常识错误。v3.0 严格拆分为**导体 ICP 腔**与**介质 CCP 腔**两张独立矩阵。

### 2.1 导体 ICP 腔内：氯 / 溴 / 氟碳族非对称切换矩阵

适用于 FEOL 导体机群（如 Lam Kiyo / AMAT Sym3）与独立配置的 BEOL 金属机群（如 Lam Versys Metal / AMAT DPS）；**FEOL 与 BEOL 机群之间永久物理隔离，禁止跨区派工**。

| From \ To（同一导体 ICP 腔内） | Poly / Gate（$\text{Cl}_2/\text{HBr}/\text{O}_2$） | Si Trench / Fin（$\text{HBr}/\text{Cl}_2$） | BT / 含氟突破层（$\text{CF}_4/\text{CHF}_3$） | Metal Al-Cu（BEOL 独立腔 · $\text{Cl}_2/\text{BCl}_3$） |
| :--- | :--- | :--- | :--- | :--- |
| **Poly / Gate（$\text{Cl}_2/\text{HBr}/\text{O}_2$）** | `0 min`（同族连跑） | `WAC + 2–3 片 Season (~6–8 min)` | `Full WAC (~4–6 min)` | **FORBIDDEN（跨 FEOL/BEOL）** |
| **Si Trench / Fin（$\text{HBr}/\text{Cl}_2$）** | `WAC + 3–5 片 Season (~8–12 min)` | `0 min` | `Full WAC (~4–6 min)` | **FORBIDDEN（跨 FEOL/BEOL）** |
| **BT / 含氟突破层（$\text{CF}_4/\text{CHF}_3$）** | `Full WAC + WRS + 8 片 Season (~15–20 min)`（除残氟） | `Full WAC + WRS + 8 片 Season (~15–20 min)` | `0 min` | **FORBIDDEN（防 $\text{AlF}_x$ 沉积）** |
| **Metal Al-Cu（BEOL 独立腔）** | **FORBIDDEN（跨 FEOL/BEOL）** | **FORBIDDEN（跨 FEOL/BEOL）** | **FORBIDDEN（防 $\text{AlF}_x$）** | `0 min`（严守 <30 min 后窗） |

*注：具体 WAC 时长与 Seasoning 片数须按本厂腔体容积与实测漂移曲线标定 <span class="ev ev--d">D 厂内标定</span>；同区含 Ti/Ta 金属工艺切入前须严格清除含氧残留，防止生成 $\text{TiOCl}/\text{TaOCl}$。*

### 2.2 介质 CCP 腔内：聚合物态与温区切换说明

适用于双频/脉冲 CCP 介质刻蚀机群（如 Lam Flex / TEL Tactras / Episode UL）：

| From \ To（同一介质 CCP 腔内） | 富氟低聚合（$\text{CF}_4$ / Open） | 中等选择比（$\text{CHF}_3/\text{CH}_2\text{F}_2$） | 高碳高聚合（$\text{C}_4\text{F}_8/\text{C}_4\text{F}_6$） | 3D NAND Cryo HARC 专腔（-60 °C） |
| :--- | :--- | :--- | :--- | :--- |
| **富氟低聚合（低 C/F）** | `0 min` | `WAC + 2–3 片 Season (~6 min)` | `Full WAC + 5–8 片 Season (~12–15 min)` | **专腔隔离（硬件不可混用）** |
| **中等选择比（中 C/F）** | `Full WAC (~5 min)` | `0 min` | `WAC + 3–5 片 Season (~8–10 min)` | **专腔隔离（硬件不可混用）** |
| **高碳高聚合（高 C/F）** | `$\text{O}_2$ Full WAC + WRS + 5 片 Season (~15 min)`（彻底去碳） | `Full WAC + 3–5 片 Season (~10 min)` | `0 min` | **专腔隔离（硬件不可混用）** |
| **Cryo HARC 深冷专腔** | **专腔隔离（-60 °C ↔ 常温跨度大）** | **专腔隔离** | **专腔隔离** | `0 min`（专腔内仅按膜厚/层数微调聚合） |

- **BEOL 多孔 Low-k 双大马士革专用腔**：虽同属 CCP 介质腔，但因涉及铜阻挡层与多孔 Low-k 吸湿/碳耗竭敏感性，通常与 FEOL 介质腔（如 STI/Spacer）执行厂级物理分群隔离。

### 2.3 五类规则处置口径

| 规则类型 | 系统处理方式 | 典型场景 |
| :--- | :--- | :--- |
| **`FORBIDDEN`（硬禁切）** | **P0 硬过滤拦截**（严禁写入打分权重） | FEOL ↔ BEOL、金属 ↔ 硅/氧化层、含氟 ↔ 铝刻蚀、常温腔 ↔ Cryo 专腔 |
| **`ONE_WAY`（单向许可）** | 序列方向硬校验（允许 A→B，禁止 B→A） | 低污染/低聚合物可切高聚合物，反向须大修或长清腔 |
| **`CLEAN_REQUIRED`（洗后可切）** | 自动插入 Full WAC + WRS + Seasoning，联动 `Seq Run` 预约假片 | 同腔内跨卤素（含氟→氯/溴）或高聚合→低聚合切换 |
| **`ENG_OVERRIDE`（工程审批特批）** | 默认拦截；仅凭有效期内 `override_id` 与审批人放行 | 极特殊研发试片破例 |
| **`CRITICAL_DEGRADE`（切后限关键层）** | 允许切换，但切后首 1–2 批屏蔽 Critical 层 | 跨聚合物态或跨膜厚家族切换后的首批稳态缓冲 |

---

## 3 同配方聚合（Campaigning）三模式与打分骨架

| 策略维度 | 强切分 / 长聚合（Long Campaign） | 动态短聚合 + 软绑定（Adaptive Campaign） | 全柔性短周期（Q-Time First） |
| :--- | :--- | :--- | :--- |
| **核心适用场景** | 3D NAND HARC 深冷专腔大单品 | 多品种先进逻辑代工厂（Foundry） | HMLV 与强 Q-time 金属/Low-k 层 |
| **切换与假片损耗** | 极低 | 低—中 | 高 |
| **OEE / CT 权衡** | OEE 最高，非当季家族排队极长 | 均衡优良 | CT 最短，但 Setup 损耗高 |

**五大打断边界**：`max_lot_count`（常规 4–8 批 <span class="ev ev--d">D 厂内标定</span>）、`max_run_time`（联动 MTBC 错峰）、`qtime_break`（Q-time 进黄/红区）、`hot_lot_break`（受急件配额约束）、`downstream_break`（下游 Strip/Clean 拥堵或换槽）。

### 派工打分函数骨架

经过 P0 硬过滤（物理腔型、污染禁切、`dispatch_state`、RUL+WAC 校验、R2R Block、上游 Q-time 门控）后，合法候选对进入多目标打分：

$$S(l, c) = w_1 \cdot P_{\text{qtime/hot}}(l) + w_2 \cdot M_{\text{match}}(l, c) + w_3 \cdot B_{\text{chamber\_count}}(l, c) + w_4 \cdot D_{\text{down}}(l) - w_5 \cdot C_{\text{setup}}(f_{\text{prev}}, f_l) - w_6 \cdot P_{\text{AMHS}}(l, c)$$

其中 $C_{\text{setup}}$ 必须按腔型查对应的 From-To 矩阵（2.1 或 2.2），统一折算为等效分钟（包含 Full WAC + 调温平衡 + Seasoning 假片耗时）。

---

相关：[Etch 区派工档案](index.md) · [01 · Chamber 级建模](01-chamber级建模.md) · [02 · PM / Clean / Seasoning](02-PM-clean-seasoning.md) · [04 · Rework 与 Q-time 后窗](04-rework与Qtime后窗.md)
