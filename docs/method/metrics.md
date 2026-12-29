---
title: 指标体系
---

# 指标体系

<div class="keyline" markdown>

**指标体系不是展示板，是取舍协议。** RTD 上线后到底算不算成功，不能靠“感觉变顺了”，也不能靠单日漂亮曲线。必须提前写清主指标、约束指标、观测指标、工厂物理学边界和基线口径。

</div>

## 三层结构

| 层 | 作用 | 典型指标 | 是否考核 |
|---|---|---|---|
| **主指标** | 项目验收的唯一核心目标 | 有效产出、CT / X-Factor / DPML、OTD | 是 |
| **约束指标** | 不允许恶化的红线 | Q-time 违约率、返工/报废率、WIP 失衡、Transport Move | 是否决项 |
| **观测指标** | 诊断问题 | 利用率、白空间、Setup Ratio、队列长度 | 不直接考核 |

最常见的翻车方式，是把观测指标当 KPI。比如考核利用率，现场就会倾向于把机台塞满，牺牲 setup、Q-time 和下游节奏。

## 工厂物理学核心公式与运行曲线

RTD 指标治理必须建立在三条工厂物理学刚性定律之上，任何脱离负载水平（Comparable Loading）的单一指标对比都具有误导性：

1. **利特尔法则（Little's Law）**：稳态产线中，周期时间、在制品与有效产出严格锁定：
   $$CT = \frac{WIP}{TH}$$
   片面为了拉高单站 Moves 而无节制释放投料，只会导致 WIP 堆积并等比例拉长 CT。
2. **周期时间倍数（X-Factor）与单光罩层周期（DPML）**：
   $$X\text{-Factor} = \frac{CT}{RPT}, \qquad DPML = \frac{CT\text{（天）}}{N_{\text{mask}}}$$
   先进逻辑制程晶圆厂的 X-Factor 通常位于 **3–4**（意味着晶圆在厂内 67%–75% 的时间纯消耗于队列等待） <span class="ev ev--a">A 文献/SEMI</span>；行业 DPML 平均约 **1.0–1.5 天/层**，顶尖产线可压缩至 **0.8 天/层** <span class="ev ev--c">C 案例/估算</span>（如 40–50 层光罩的 28nm 约 40 天，80–85 层的 7nm 约 80–85 天，无 EUV 的 100 层 5nm 约 100 天）。
3. **金曼排队公式（Kingman's Formula）与运行曲线（Operating Curve）**：
   $$CT_q \approx \left(\frac{c_a^2 + c_e^2}{2}\right)\left(\frac{u}{1 - u}\right) t_e$$
   其中 $u$ 为机台利用率，$t_e$ 为单批有效加工时间，$c_a, c_e$ 分别为到达间隔与加工时间的变异系数。由于 $\frac{u}{1-u}$ 项的非线性爆炸效应，当光刻等瓶颈利用率跨越 **85%–90%** 后 <span class="ev ev--a">A 文献/SEMI</span>（Hopp & Spearman, *Factory Physics*），排队时间与 X-Factor 将急剧恶化。**评估 RTD 真正价值的黄金标准，是在同等负载下是否通过降低波动性 $(c_a, c_e)$ 将「利用率 vs. X-Factor 运行曲线」整体向左下方推移。**

## 指标口径（可复算标准）

> **口径红线**：`WIP` 必须标明按 Lot 还是按 Wafer，`Throughput` 必须标明是 Good Wafer 还是 Production Move，严禁跨口径横向比较。

| 指标 | 数学定义 / 推荐口径 | 注意 |
|---|---|---|
| **Throughput ($TH$)** | 固定窗口内完工的 Good Wafer 数（或 Lot 数） | 必须区分 Gross 与 Good（扣除返工/报废） |
| **Production Move** | 固定窗口内完成的工序步数（`wafer-move` 或 `lot-step`） | 衡量产线流动量，与搬送 Move 严格区分 |
| **Transport Move** | 单位时间或单位产出下的 AMHS / OHT 搬送次数（FOUP Move + Reticle Move） | 必须对照 AMHS 运力上限 |
| **OEE（SEMI E10/E79）** | $\text{OEE} = \text{Availability} \times \text{Performance} \times \text{Quality}$ | 遵循 SEMI E10/E79 标准，不能用单纯机台运行率替代 OEE |
| **CT（Cycle Time）** | $CT = t_{\text{complete}} - t_{\text{release}}$，按产品族/工艺路线统计 | 不同 product mix 不可直接比 |
| **X-Factor** | $X\text{-Factor} = \frac{CT}{RPT}$（实际 CT ÷ 理论纯加工时间） | 适合跨产品归一化，衡量排队与等待倍率 |
| **OTD（准时交付率）** | $\text{OTD} = \frac{N_{\text{on-time}}}{N_{\text{total}}}$（按时完工批数 ÷ 总完工批数） | 须同步观测拖期分布（如平均拖期、$L_{\max}$），防「放弃已拖期批保 OTD」 |
| **WIP & WIP Balance** | 区域 / 工步 / 全厂在制数；线平衡偏差 $B_{\text{WIP}} = \frac{1}{K}\sum_{k=1}^{K}\frac{\lvert WIP_k - WIP_k^*\rvert}{WIP_k^*}$ | 粒度与统计时刻（如每小时快照）必须固定；配合 MIVP 监控饥饿/堆积极值 |
| **Q-time Violation Rate** | $R_{\text{QT}} = \frac{N_{\text{breached}}}{N_{\text{entered}}}$（`breached` 超窗批数或片数 ÷ 进入该窗口数） | 规定统计窗口、Lot/Wafer 口径及去重规则，按 Rework / Scrap 分级归因 |
| **White Space** | $\frac{T_{\text{idle,available}}}{T_{\text{available}}}$（可生产但未生产时间 ÷ 设备可用时间） | 必须按根因拆：无料 / 无辅助资源 / 搬送延迟 / 等量测 / 无人 / 故意空等 |
| **Setup Ratio / Loss** | $R_{\text{setup}} = \frac{T_{\text{setup}}}{T_{\text{available}}}$（总换线整定时间 ÷ 设备可用生产时间） | 区分计划内正常切换与异常打断切换 |
| **Reservation Hit Rate** | $\frac{N_{\text{hit}}}{N_{\text{reserved}}}$（预约资源后按时成功上机的次数 ÷ 总预约次数） | 验证辅助资源与下游走廊前置预约有效性 |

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
| **Plan Adherence / Operator Compliance** | 在容差窗内按 RTS/RTD 建议执行的决策占比（非 100% 无人化产线实证常在 45%–85% <span class="ev ev--c">C 案例/估算</span>） | 衡量计划落地度，需避免追求 100% 僵化 |
| **Override Rate（人工干预率）** | 人工改派/插单/删单次数 ÷ 总派工决策次数 | 核心健康指标，长期偏高说明规则脱离现场 |
| **Data Freshness（数据新鲜度）** | 事件发生（EAP/MES/AMHS）到 RTD 状态更新的延迟分布（P50/P99） | 状态过期会直接制造假性可执行解 |
| **Decision Latency（决策延迟）** | 派工触发到输出结果的耗时（P95/P99） | 需在高峰产能下压测，确保亚秒级响应 |
| **Fallback Rate（回退率）** | 求解器超时或无解回退至兜底规则的占比 | 衡量局部优化模块稳定性 |

没有分母、没有窗口、没有取数源的指标，不进入验收。

## 五条经典传导冲突链与归因树（合并原 `metric-conflict`）

在进入量化矩阵前，先记住五条最常见的指标传导链：
1. **吞吐 ↑ → WIP ↑ → CT ↑**：投料加密推高在制品，瓶颈能力未同步提升时 CT 被等比例拉长；
2. **CT ↓ → Setup ↑**：小批量快跑压低单批等待，但打碎 campaign 推高换线损耗；
3. **利用率 ↑ → 灵活性 ↓**：机台塞满后，异常和 Hot Lot 没有插入空间，抗扰动能力暴跌；
4. **Hot Lot ↑ → 普通批风险 ↑**：加急批提速并非凭空产生，来自普通批等待时间转移；
5. **资源前置 ↑ → Transport Move ↑**：提前搬 Reticle / Boat / Pad 减少白空间，但推高搬送次数与 AMHS 拥堵。

```text
主指标没改善（归因树）
├─ 瓶颈没变：优化错区域
├─ 瓶颈变了：收益被新瓶颈吃掉
├─ WIP 不足：瓶颈饥饿
├─ WIP 过高：排队时间抵消收益
├─ setup 增加：小批量/频繁切换吃掉产能
├─ 辅助资源不到位：机台等资源
└─ Q-time / Hot Lot 插队：局部救火扰乱全局
```

## 核心 KPI 帕累托冲突矩阵（Pareto Trade-offs）

晶圆厂不存在让所有 KPI 同时最优的银弹。制定规则权重与验收目标前，必须在管理层对齐五组刚性帕累托冲突：

| 冲突组 | 正向拉动 | 反向代价 | 工程治理抓手 |
|---|---|---|---|
| **Utilization / Moves vs. CT / X-Factor** | 推高投料与瓶颈利用率 | 跨越 85%–90% 后排队时间按 $\frac{u}{1-u}$ 爆炸，X-Factor 飙升 | 用 CONWIP / WIP Cap 锁住投料阀门，盯同等负载下的运行曲线左移 |
| **Setup Ratio vs. OTD / Q-Time** | 拉长同配方 Campaign 压缩换型损耗 | 异族急单与 Q-Time 批被长时间阻挡，拖期或超窗 | 设 `Min/Max Run Length` + 迟滞带，允许 P1 红区硬打断 |
| **炉管满批率 vs. Wait-to-Batch CT & 下游波峰** | 凑满整炉最大化炉管产能 | 已到批空等拉长 CT、逼近 Q-Time，且整炉同时出片冲垮下游 | 引入 Look-ahead 动态等待阈值 $\Delta t$ 与出炉波峰平滑 |
| **Hot Lot / R&D 冲线 vs. 普通批 CT 方差** | 为 Super Hot 预留机台、清空通道 | 制造瓶颈白空间，放大普通批次排队方差与 OTD 恶化 | 严格限制全厂 Hot Lot 比例上限，量化冲线对普通批的产能税 |
| **Pre-dispatch 提前量 vs. OHT 拥堵与无效搬运** | 提前调车消除机台物流饥饿 | 提前过早导致机台突发宕机时反复改派，推高 Transport Move | 绑定机台接近完工事件 + In-Transit Commit Lock 防抖 |

## 阶段化选指标

| 阶段 | 主指标 | 约束指标 |
|---|---|---|
| 新厂爬坡 | 有效产出 | Q-time、Scrap、关键资源 move |
| 产能瓶颈 | 瓶颈有效产出 | WIP、setup loss、Q-time |
| 稳定量产 | CT / X-factor / DPML | 吞吐不下降、返工率不升 |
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

## 告警阈值与 12 寸厂治理参考

建议用三段式告警机制：

| 状态 | 含义 | 动作 |
|---|---|---|
| Green | 正常波动 | 记录 |
| Yellow | 进入风险缓冲 | 提醒、升权、预约资源 |
| Red | 触发硬风险 | 抢救、hold、人工介入 |

下表为典型 12 寸量产厂的参考治理阈值 <span class="ev ev--d">D 厂内标定</span>（须按工艺节点、产品组合与爬坡/量产阶段动态标定，不可静态一刀切）：

| 治理维度 | 指标 | Green（稳态） | Yellow（预警干预） | Red（强拦截/升级） |
|---|---|---|---|---|
| **产线效率** | 瓶颈利用率 $u$ | 75%–85% | 85%–90%（严密监控 $CT_q$） | > 90%（触发投料限流/瓶颈保护） |
| **流转速度** | X-Factor / DPML | 2.5–3.5 / ≤ 1.0 天/层 | 3.5–4.5 / 1.0–1.4 天/层 | > 4.5 / > 1.5 天/层 |
| **工艺红线** | Q-Time Violation Rate | < 0.1%（关键层 0 报废） | 0.1%–0.5% | > 0.5% 或出现连续报废 |
| **线平衡** | 瓶颈区 WIP 偏离度 | ±10% 以内 | ±10%–20% | > ±20%（触发上下游限流/拉动） |
| **换型损耗** | 瓶颈 Setup Ratio | 低于工段基线 | 超基线 +2%–5% | 超基线 > +5%（审查防抖与 Campaign 锁） |
| **人机协同** | 人工 Override Rate | < 5%（全自动区 < 2%） | 5%–15% | > 15%（暂停扩区，审计规则脱节） |
| **系统 SLA** | Decision Latency (P99) | < 500 ms | 500 ms – 2 s | > 2 s（排查锁竞争与缓存命中） |
| **系统 SLA** | Data Freshness (P99) | < 2 s（EAP/FDC） | 2–10 s | > 10 s（触发数据降级与保守过滤） |
| **求解稳健** | Solver Fallback Rate | < 1% | 1%–5% | > 5%（复盘模型不可行与超时根因） |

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

相关：[Q-time 走廊](../topics/qtime-corridor.md) · [瓶颈判定](../zones/bottleneck.md) · [规则库设计](rule-library.md) · [数据模型](data-model.md)
