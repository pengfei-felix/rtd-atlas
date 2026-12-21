---
title: Etch PM / Clean / Seasoning
description: 干法刻蚀腔室三层嵌套维护体系（WAC、Focus Ring RF Hours、Wet Clean MTBC）、dispatch_state 状态机、防批中锁机 RUL 算力校验、多腔错峰保养与 CBM/PdM 演进。
---

# Etch PM / Clean / Seasoning

<div class="keyline" markdown>

**维护结束绝不等于产能恢复，EAP Available 也不等于工艺就绪。** 干法刻蚀腔室是一个持续处于“聚合物沉积 + 部件腐蚀”衰退中的反应器；从 Wet Clean 大修重装回到稳定量产，必须跨越抽真空、等离子体暖腔、5–25 片 Seasoning 假片与 Monitor 控片量测验收四道关卡。RTD 若只看设备控制层可用状态，就会把高价值批次直接推入首单漂移区，或在长批次跑至一半时撞上硬性 PM 锁机。 <span class="badge badge--done">1.0</span>

</div>

---

## 1 三层嵌套维护体系与工程量级

干法刻蚀腔室的维护按时间尺度呈三层嵌套，每一层都直接切入 RTD 的实时派工与产能核算：

| 维护层级 | 触发周期与工程量级 | 物理动作与硬件对象 | 对 RTD 调度的直接影响 |
| :--- | :--- | :--- | :--- |
| **L1 · 无晶圆自动干洗（WAC）** | 片间或批间高频执行；典型 **10–70 s**（严禁加底偏压防击伤 ESC）+ **60 s WRS** 或 30–60 s He 吹扫 | 通入 $\text{SF}_6/\text{Cl}_2/\text{O}_2$ 或 $\text{NF}_3/\text{O}_2$ 清除腔壁氟碳/卤化物聚合物 | 替代人工假片干洗可提 Uptime **>10%**；需计入单片有效周期，跨化学切线触发 Full WAC（~150 s 至数分钟） |
| **L2 · Focus Ring 边缘环寿命** | 按累计 **RF Hours** + 电容/厚度原位传感 + 边缘 Die 缺陷趋势判定 | 更换磨损变薄的 Si / CVD SiC / $\text{Y}_2\text{O}_3$ 边缘环，重置边缘鞘层高度 | 传统机台需破真空大修；配备 **Lam Corvus R** 可不断真空在线换环，大幅压缩停机窗 |
| **L3 · 湿法拆腔大修（Wet Clean PM / MTBC）** | 介质腔典型 **~100 RF Hours**；铝金属腔基线 **70–90 RF Hours**（约 10 天一洗），经热气吹扫与密封优化可延至 **250–500+ RF Hours** | 破真空拆腔更换外洗烘干的备件套件（Swap-Kit）或酸洗/喷砂，重装抽真空后执行完整 Seasoning 与控片认证 | 停机窗长、恢复慢；必须与 RTD 执行 **RUL 防批中锁机校验**、**多腔错峰保养**与假片盒提前备料 |

---

## 2 Chamber `dispatch_state` 状态机设计

EAP 层的 `Available` 仅说明机械与真空互锁允许传片，不代表腔壁化学态已稳态。RTD 必须融合 **EAP 状态 + FDC/SPC 健康度 + MES 工程确认 + Seasoning 计数**，维护独立的 `dispatch_state` 状态机：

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
| **`POST_PM`** | 仅允许暖腔等离子体配方与 `Dummy / Seasoning` 假片 | 绝对禁止一切生产批次；完成 5–15 min $\text{O}_2$ + 工艺气暖腔后转入 `SEASONING` |
| **`SEASONING`** | 仅允许 `Seasoning Wafers`（及经工艺审批的低风险非关键挡片） | 严禁 Critical/Semi-Critical 批次；运行满规定片数（**5–25 片**，严苛掩膜可达 ~1.5 等离子体小时）转入 `QUAL_CHECK` |
| **`QUAL_CHECK`** | 仅允许 `Monitor / Test Wafer`（与 `Seq Run` 联动预约端口） | 暂停自动生产派工；待量测回传刻蚀速率、片内均匀性与颗粒全部达标且工程释放后转 `PRODUCTION` |
| **`PRODUCTION`** | 全部经认证的生产批次 | 正常参与多目标派工；受 $RUL_{\text{RF}}$ 与污染矩阵实时约束 |
| **`DRIFT_WARNING`** | 仅允许 Normal 非关键层（显著降权） | 自动剥离 Critical 关键层资格，通知 PE 排查；设 `yellow_aging` 计时，超时升级报警 |
| **`INHIBIT`** | 无（P0 硬过滤拦截） | 由 FDC/VM 秒级触发或 RF Hours 归零触发，必须经 Clean/PM 闭环复位 |

### Seasoning 恢复规则字典

| 规则项 | 工程定义与典型配置 |
| :--- | :--- |
| `seasoning_count` | 需连续消耗的假片数（常规 5–25 片）或等效等离子体导通时长 |
| `allowed_lot_class` | 限定 `DUMMY / SEASONING` 载具，通过 `Seq Run` 接口提前锁定 Load Port 并呼叫 AMHS 备料 |
| `critical_block` | 恢复期内 P0 硬拦截一切关键层与高价值客户批 |
| `reset_condition` | 恢复期间若发生射频打火、真空报警或 Monitor 控片 OOC，进度清零回退至 `POST_PM` 或 `INHIBIT` |
| `idle_expiry` | 腔室进入 `PRODUCTION` 后若连续空转超时（如 >4–8 h 未跑片），腔壁温湿/吸附态漂移，需自动降回短时 `SEASONING`（暖腔 1–3 片） |

---

## 3 RUL 感知派工：防“批中锁机”算力前置校验

在超长配方（特别是 3D NAND 低温 HARC）中，如果 RTD 不在派工前核算单腔射频消耗量，极易发生整批晶圆跑至一半触达 MTBC 硬上限而被迫锁腔的严重事故（残留半批滞留或被迫跨腔破坏一致性）。

### 3.1 单腔射频消耗前置校验公式

派工前，RTD 依据目标批次片数 $N_w$、当前可用合格并行腔数 $m$ 与配方单片射频时长 $t_{\text{RF,wafer}}$，估算首腔（最大负荷腔）将消耗的射频时长 $\Delta t_{\text{RF}}$，并与各候选腔室的剩余寿命 $RUL_{\text{RF},c} = \text{Limit}_{\text{RF},c} - \text{Used}_{\text{RF},c}$ 逐一比对：

$$\Delta t_{\text{RF}} = \left\lceil \frac{N_w}{m} \right\rceil \cdot t_{\text{RF,wafer}} \le RUL_{\text{RF},c} - \delta_{\text{margin}}$$

其中 $\delta_{\text{margin}}$ 为安全裕度（防 OES 终点波动导致实际刻蚀时间略长于标称值）。

### 3.2 3D NAND 低温 HARC 工程算例

以 25 片装 10 µm 低温 HARC 批次为例（单片射频耗时 **33 min = 0.55 RF Hours**，整批总计 13.75 RF Hours）：
- **4 腔并行满血运行**：首腔需加工 $\lceil 25/4 \rceil = 7$ 片，消耗 $\Delta t_{\text{RF}} = 7 \times 0.55 = \mathbf{3.85\text{ RF Hours}}$；
- **拦截与“吃干榨净”策略**：若某腔室当前 $RUL_{\text{RF}} = 2.0\text{ RF Hours}$，强行投片必在第 4 片中途触发硬性 PM 锁机。RTD 应直接拦截该 HARC 批次，转而改派短耗时常规配方（如 60 s/片，单腔 7 片仅耗 **0.12 RF Hours**）将剩余 2.0 RF Hours 吃干榨净，并同步向设备维护团队（EE）与 AMHS 发送**提前 2–4 小时 PM 预警**，确保 Swap-Kit 备件与 Seasoning 假片盒准时就位。

---

## 4 多腔错峰保养（Staggered Chamber PM）与 CBM/PdM 演进

1. **严防多腔同班共振**：在 4–12 腔集群机台上，绝不允许 2 个及以上同类腔室在同一班次同时触达 MTBC 阈值，否则整机瞬间跌入深度降级（+85.7% 周期暴增）甚至全瘫。RTD 通过在日常派工中动态微调各腔分片权重（适度拉开各腔 `rf_hours_used` 梯度），主动构造错峰保养节拍；
2. **从固定 RF Hours 迈向状态/预测性维护（CBM / PdM）**：固定周期保养过于保守，会造成过度换件与反复破真空拆装风险。工业界正依托两类模型动态延伸维护窗口：
   - **颗粒失效统计优化**：Duc 等人（*IEEE TSM*, 2014）采用负二项分布建模工业颗粒数据，优化湿法清洗周期以压降突发性颗粒失效；
   - **多传感健康指数动态更新**：结合高速 EDA 采集的 OES 谱线、原位颗粒监测（ISPM）脉冲、匹配电容 C1/C2 漂移与 Hotelling $T^2$ 设备健康指数（EHI），动态修正 $RUL_{\text{RF}}$ 并实时刷新 PM 计划（Umeda et al., *IEEE TSM*），在守住良率底线的前提下显著压缩过早保养损失。

---

## 5 典型问题治理与验证指标

| 现场典型问题 | 根因 | RTD 闭环解法 |
| :--- | :--- | :--- |
| PM 后第一批生产片 CD 跳变 | `SEASONING` 状态未进 RTD，仅看 EAP Available | 上线 `dispatch_state` 状态机 + `Seq Run` 自动联排 5–25 片假片 |
| 腔室长期停在 `DRIFT_WARNING` | 工程限制无人闭环，产能隐性流失 | 建立 `yellow_aging` 看板，超 24 h 自动升级至 PE/EE 主管 |
| 长配方半批触发 PM 锁腔 | 派工未核算 $\Delta t_{\text{RF}}$ vs $RUL_{\text{RF}}$ | 强制 RUL 前置校验，末期仅放行短耗时配方收尾 |
| 同机多腔同时到期大修 | 日常均衡分片导致各腔 RF Hours 完全同步 | 引入 `Staggered PM` 梯度权重，主动错开 20–30 RF Hours |

**核心验证指标**：
- `post_pm_critical_lot_count`（恢复期误派关键批次数，目标为 **0**）；
- `first_lot_ooc_rate`（大修后首单量测超标率）；
- `mid_lot_pm_interlock_count`（批中触发 PM 锁腔次数，目标为 **0**）；
- `seasoning_dummy_ratio`（润腔假片与控片占总加工片数之比）；
- `chamber_state_aging`（`QUAL_CHECK` 与 `DRIFT_WARNING` 平均滞留时长）。

---

相关：[Etch 区派工档案](index.md) · [Chamber 级建模](01-chamber级建模.md) · [Recipe Family 与污染序列](03-recipe-family与污染序列.md) · [Etch 避坑清单](05-避坑清单.md)
