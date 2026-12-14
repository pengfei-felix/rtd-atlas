---
title: 指标体系
---

# 指标体系

<div class="keyline" markdown>

**指标体系不是展示板，是取舍协议。** RTD 上线后到底算不算成功，不能靠“感觉变顺了”，也不能靠单日漂亮曲线。必须提前写清主指标、约束指标、观测指标和基线口径。

</div>

## 三层结构

| 层 | 作用 | 典型指标 | 是否考核 |
|---|---|---|---|
| **主指标** | 项目验收的唯一核心目标 | 有效产出、CT、OTD | 是 |
| **约束指标** | 不允许恶化的红线 | Q-time、返工率、WIP、move 次数 | 是否决项 |
| **观测指标** | 诊断问题 | 利用率、白空间、setup、队列长度 | 不直接考核 |

最常见的翻车方式，是把观测指标当 KPI。比如考核利用率，现场就会倾向于把机台塞满，牺牲 setup、Q-time 和下游节奏。

## 指标口径（可复算标准）

> **口径红线**：`WIP` 必须标明按 Lot 还是按 Wafer，`Throughput` 必须标明是 Good Wafer 还是 Production Move，严禁跨口径横向比较。

| 指标 | 公式 / 推荐口径 | 注意 |
|---|---|---|
| **Throughput** | 固定窗口内完工的 Good Wafer 数（或 Lot 数） | 必须区分 Gross 与 Good（扣除返工/报废） |
| **Production Move** | 固定窗口内完成的工序步数（`wafer-move` 或 `lot-step`） | 衡量产线流动量，与搬送 Move 严格区分 |
| **Transport Move** | 单位时间或单位产出下的 AMHS / OHT 搬送次数（FOUP Move + Reticle Move） | 必须对照 AMHS 运力上限 |
| **OEE** | `Availability × Performance × Quality`（有效可用率 × 速率达成率 × 良率） | 不能用单纯机台运行率替代 OEE |
| **CT（Cycle Time）** | `lot_complete_time − lot_release_time`，按产品族/工艺路线统计 | 不同 product mix 不可直接比 |
| **X-factor** | `实际 CT ÷ 理论纯加工时间（RPT / T0）` | 适合跨产品归一化，衡量排队与等待倍率 |
| **WIP** | 区域 / Route Step / 全厂在制数（固定 Lot 或 Wafer 单一口径） | 粒度与统计时刻（如每小时快照）必须固定 |
| **Q-time Violation Rate** | `超窗批数（或 Wafer 数）÷ 进入该窗口的批数（或 Wafer 数）` | 规定统计窗口、Lot/Wafer 口径及重复违规是否去重，分严重度与归因 |
| **White Space** | `可生产但未生产时间 ÷ 设备可用时间` | 必须按根因拆：无料 / 无辅助资源 / 搬送延迟 / 等量测 / 无人 |
| **Setup Loss** | `总换线整定时间 ÷ 设备可用生产时间` | 区分计划内正常切换与异常打断切换 |
| **Reservation Hit Rate** | `预约资源后按时成功上机的次数 ÷ 总预约次数` | 验证辅助资源与下游走廊前置预约有效性 |

### CT 分解（定位“为什么变长”）

总 CT 上升时，必须拆成六段之和，才能判断是 RTD 问题还是工艺/设备/物流问题：

```text
CT = Processing（纯加工）
   + Queue（机台前正常排队）
   + Wait for Resource（等 Reticle / Boat / FOUP / LoadPort）
   + Transport（AMHS / 人工搬运耗时）
   + Hold（工程/质量/异常挂起）
   + Measurement（量测排队 + 量测加工 + 等待数据放行）
```

### 系统健康与执行口径

| 指标 | 定义 | 用途 |
|---|---|---|
| **Plan Adherence（计划执行率）** | 在容差窗内按 RTS/RTD 建议执行的决策占比 | 衡量计划落地度，需避免追求 100% 僵化 |
| **Override Rate（人工干预率）** | `人工改派/插单/删单次数 ÷ 总派工决策次数` | 核心健康指标，长期偏高说明规则脱离现场 |
| **Data Freshness（数据新鲜度）** | 事件发生（EAP/MES/AMHS）到 RTD 状态更新的延迟分布（P50/P99） | 状态过期会直接制造假性可执行解 |
| **Decision Latency（决策延迟）** | 派工触发到输出结果的耗时（P95/P99） | 需在高峰产能下压测 |
| **Fallback Rate（回退率）** | 求解器超时或无解回退至兜底规则的占比 | 衡量局部优化模块稳定性 |

没有分母、没有窗口、没有取数源的指标，不进入验收。

## 阶段化选指标

| 阶段 | 主指标 | 约束指标 |
|---|---|---|
| 新厂爬坡 | 有效产出 | Q-time、Scrap、关键资源 move |
| 产能瓶颈 | 瓶颈有效产出 | WIP、setup loss、Q-time |
| 稳定量产 | CT / X-factor | 吞吐不下降、返工率不升 |
| 多品种小批量 | OTD | Hot Lot 影响面、普通批 CT |
| 质量敏感期 | 返工率 / 稳定性 | 产出下限、CT 上限 |

同一个系统，在不同阶段应该换主指标。否则指标会逼着系统做错事。

## 基线设计

### 1. 先定义可比窗口

比较 RTD 上线前后，至少要控制：

- 产品 mix；
- 投料节奏；
- 设备可用率；
- PM / 宕机分布；
- Hot Lot 比例；
- route / recipe 版本；
- 数据采集完整性。

### 2. 推荐验证链路

<div class="flowline" markdown>

<div class="flow-step" markdown>
<strong>历史回放</strong><br>
安全可重复
</div>
<div class="flow-arrow">→</div>
<div class="flow-step" markdown>
<strong>影子模式</strong><br>
只建议不执行
</div>
<div class="flow-arrow">→</div>
<div class="flow-step" markdown>
<strong>局部接管</strong><br>
一个区/一组机
</div>
<div class="flow-arrow">→</div>
<div class="flow-step" markdown>
<strong>扩区上线</strong><br>
纳入日常监控
</div>

</div>

不要从 PPT 直接跳到全区接管。RTD 是现场系统，必须逐级放权。

## 异常日处理

异常剔除规则必须上线前写清，不能事后挑数据。

| 可剔除 | 不建议剔除 |
|---|---|
| 全厂停电、厂务异常 | 普通设备短停 |
| 数据采集中断 | 正常 PM |
| 大规模 hold/release 事故 | 正常 Hot Lot 波动 |
| route / recipe 大版本切换 | 普通 mix 波动 |

剔除清单要保留，保证结论能复算。

## 日常监控和项目验收分开

| 用途 | 看什么 | 特点 |
|---|---|---|
| 项目验收 | 相对基线改善 | 窗口长、口径固定、可复算 |
| 日常监控 | 异常漂移 | 看趋势、阈值、告警 |
| 规则复盘 | 单条规则效果 | 看命中、冲突、副作用 |
| 运维看板 | 系统健康 | 数据延迟、接口失败、override |

不要用日常看板替代验收报告。看板好看，不代表系统带来收益。

## 告警阈值

建议用三段式：

| 状态 | 含义 | 动作 |
|---|---|---|
| Green | 正常波动 | 记录 |
| Yellow | 进入风险缓冲 | 提醒、升权、预约资源 |
| Red | 触发硬风险 | 抢救、hold、人工介入 |

阈值不能只用绝对值，要结合区域、产品、窗口长度和历史波动。

## 验收写法模板

```text
在产品 mix、投料节奏、设备可用率可比的 N 周窗口内，
以 <区域/机群> 为对象，
主指标 <指标名> 较基线改善 X%，
同时约束指标 <A/B/C> 不超过基线 +Y%，
异常日按预定义规则剔除，
所有指标可由 <数据源> 复算。
```

这类写法比“提升效率 X%”更硬，也更能挡住后期争议。

---

相关：[指标冲突链](../topics/metric-conflict.md) · [规则库设计](rule-library.md) · [数据模型](data-model.md)
