---
title: Etch 区派工档案
description: 半导体晶圆厂刻蚀（Etch）区域 CIM/RTD 实时派工档案：集群机台腔室级建模、单腔降级非线性、软绑定权衡、RF Hours/PM 状态机、污染硬过滤与上游 Q-time 门控。
lab: etch
---

# Etch 区派工档案

<div class="keyline" markdown>

**Etch 派工绝不能停在 Tool 级——真正加工晶圆的是 4–12 腔集群机台内部各自独立的 Chamber。** 刻蚀是不可逆减材工艺（过刻即报废），每个腔室都拥有独立的工艺资质、边缘环 RF Hours、腔壁聚合物/化学污染记忆与 Seasoning 恢复态；只把整台机当成一个黑盒服务器，排出来的计划必然在降级节拍、腔室绑定与腐蚀后窗上全面失真。 <span class="badge badge--done">1.0</span>

</div>

> [!TIP] 前置工艺阅读
> 本分幅聚焦 **CIM/RTD 腔室级建模、降级非线性、PM/Seasoning 状态机、污染矩阵、上游 Q-time 门控与避坑治理**。如需系统了解干法/湿法机理、CCP/ICP/ALE/低温 HARC、ARDE 与 OES 终点检测、Lam/AMAT/TEL 高密度集群谱系及 ESC/Focus Ring 物理劣化，请先阅读独立工艺页 👉 **[Etch 刻蚀工艺基础](../basics/etch.md)**。

## 1 调度问题定位：为什么 Etch 不能套用整机级通用派工

现代 300 mm 先进晶圆厂中，集群机台（Cluster Tool）占生产设备总量的 **60%–70%**，单台刻蚀机正从 4–6 腔径向星型向 **8–12 腔高密度双排对置平台**（如 TEL Episode UL、AMAT Vistara、Lam Sense.i）演进。刻蚀区域的 CIM/RTD 调度本质上是**多层级并发资源的精细化协同**：机台本地控制器（CTC）负责内部真空机械手的毫秒级防死锁搬运，而 Fab 级排程器与 RTD 负责外部的批次—机台—腔室组合分配与实时防呆校验。

| 核心矛盾维度 | 关键量化反差与物理根因 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **单腔降级非线性（Chamber-Down）** | 25 片标准批次在工艺受限下受 $\lceil 25/m \rceil$ 向上取整支配：4→3 腔周期骤增 **+28.6%**，4→2 腔暴增 **+85.7%** | 整机仍显示 `UP`，RTD 仍按满血 WPH 疯狂派料，瞬间堵死 Load Port 甚至引发死锁 |
| **硬绑定排队税 vs. 腔室匹配** | 80%–90% 负载下，4 腔机台 1:1 硬绑定至专属“黄金腔”，平均排队等待高达 4 腔全柔性池化的 **4.6–5.4 倍** | 良率防线演变为周期时间黑洞；僵尸锁定长期不清理，全区持续缴纳 ~5 倍排队税 |
| **RF Hours 与批中 PM 锁腔** | 3D NAND 低温 HARC 单片耗 **33 min**，4 腔首腔跑 7 片即耗 **3.85 RF Hours**；介质/铝腔 MTBC 仅 **70–100 RFh** | 派工前未校验单腔剩余寿命 $RUL_{\text{RF}}$，导致长批次中途触发硬性 PM 锁机或多腔同班共振瘫痪 |
| **化学污染记忆与大跨度调温** | FEOL/BEOL 铜铝绝对隔离；F/Cl/Br 混跑生难清 $\text{AlF}_x/\text{TiOCl}$；低温 -60 °C 切至 +60 °C 耗时漫长 | 污染规则做成打分权重被急件冲破即酿整批报废；频繁跨化学切换吃光 WAC/Seasoning 机时 |
| **不可逆减材与分钟级腐蚀后窗** | 铝刻蚀出腔至去胶 Q-time **<30 min（理想 <10 min）**，氯残留遇水汽自催化断线；过刻无法常规返工 | 无视下游 Strip/Wet Clean 堵塞盲目开跑，直接把安全在制晶圆推入必腐死局 |

### 站内流程与上下游微循环

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>装载 / 抽真空</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>稳压 / 稳温</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>主刻 + EPD</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>过刻 / 钝化</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>WAC 干洗</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>卸载出腔</strong></div>
  </div>
  <div class="flowloop-return">全程在真空腔内完成；出腔即启动 Post-Etch Q-time 倒计时，接续 Strip → Wet Clean → AEI 量测与 R2R APC 闭环</div>
</div>

---

## 2 Etch 专有派工功能谱系（5 组 15 项）

厂商标准基线在 Etch 区常仅列出 6 项核心功能（`Etch R2R Check`、`Chamber IDLE Time`、`Chamber Count`、`Recipe Train`、`Leading Qty`、`Seq Run`）。但在真实 300 mm 量产线中，一套完备的 Etch 调度引擎需按决策流水线覆盖 **5 组 15 项专有功能**（类型口径与通用层一致：**校验**改可派性、**约束**改候选集、**策略**只改顺序、**接口**传状态与闭环）：

| 分组 | 条数 | 决策阶段 | 管什么 |
| :--- | :---: | :--- | :--- |
| [2.1 腔室准入与匹配](#chamber-qual) | 3 | P0 候选展开 | 将候选展开至 `Lot + Tool + Chamber`，管资格、匹配与软硬绑定 |
| [2.2 污染、寿命与状态红线](#contam-pm) | 4 | P0 硬过滤 | 污染禁切、PM/Seasoning 状态机、RUL 防批中锁腔与 R2R APC Block |
| [2.3 后窗门控与接续保护](#qtime-down) | 3 | P1 跨站护栏 | 下游 Strip/Clean 上游门控、Leading Qty 水位控制与出腔 Slack 提权 |
| [2.4 腔室效率与序列优化](#opt) | 3 | P2 排序优化 | 并行腔数优选、腔室空闲均衡、Recipe Train 聚合与降级 WPH 修正 |
| [2.5 辅助片与实时 FDC 闭环](#exec) | 2 | P3 协同与闭环 | Seq Run 假片/控片联排预约、SEMI E116/E157 与 EDA 0.1 s FDC 秒级锁腔 |

### 2.1 腔室准入与匹配 {#chamber-qual}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Chamber Qualification Expansion** | 约束 | 将候选从 Tool 展开至具体 Chamber 集合，校验单腔气路（10–12 路）、ESC 温区、OES 视窗状态与 MES 腔室认证 | 根治“整机 UP 即全腔可用”盲视，防止错派至降级或未认证腔室 |
| **Chamber Matching & Soft Dedication** | 约束/策略 | 按 Critical / Semi-Critical / Normal 分层管理匹配池；以软绑定加分替代僵化硬锁，超时或宕机时受控放开 | 消除 4 腔硬绑定带来的 **4.6–5.4 倍**排队税，同时守住关键层 CD Bias |
| **Chamber-Down Dynamic WPH** | 约束/接口 | 读取 SEMI E116 实时活跃腔数，按 $\lceil N_w/m \rceil$ 与 Slow Down Factors 动态修正单批完工预测 | 防止 4→2 腔降级时仍按满血 WPH 派料引发 Load Port 阻塞 |

### 2.2 污染、寿命与状态红线 {#contam-pm}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Contamination Hard Block** | 校验 | 查非对称 From-To 化学污染矩阵，硬拦截 FEOL/BEOL 跨区及 F/Cl/Br 禁混组合（严禁做成软打分） | 杜绝金属交叉污染与 $\text{AlF}_x/\text{TiOCl}$ 难清沉积酿成整批报废 |
| **Chamber Dispatch State Gate** | 校验 | 合成 EAP、FDC、工程确认与 Seasoning 进度为独立 `dispatch_state`，拦截 `POST_PM / SEASONING / QUAL_CHECK` 腔接关键批 | 解决“EAP Available ≠ 工艺已恢复”，消除大修后首单 CD 跳变 |
| **RF Hours RUL Pre-Check** | 校验 | 派工前核算单腔预计耗 RF 时长 $\Delta t_{\text{RF}} = \lceil N_w/m \rceil \cdot t_{\text{RF,wafer}}$，若超 $RUL_{\text{RF}}$ 则拦截长批、改派短批吃干残余寿命 | 杜绝 3D NAND HARC 等长配方在批中触发硬性 PM 锁机 |
| **Etch R2R Check** | 校验 | 派工前检查 ADI-to-AEI 前馈/反馈 R2R APC 状态，被 R2R 系统 Block 或待首片验证的 Lot 不派工（基线项） | 防止上游光刻偏移或腔室漂移未补偿时硬派造成不可逆过刻报废 |

### 2.3 后窗门控与接续保护 {#qtime-down}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Upstream Q-Time Gating** | 校验 | 金属/Low-k 刻蚀派工前实时查询下游 Strip/Clean 预计等待，若 $T_{\text{wait,down}} + T_{\text{AMHS}} > \alpha \cdot Q_{\text{limit}}$ 则主动拒派 | 杜绝把安全的 Pre-Etch 批次推进 <30 min 必腐死局 |
| **Leading Qty（水位上货控制）** | 策略 | 监控当前在制 Lot 的剩余加工片数，按预设水位精准触发下一批上料与 AMHS 搬运（基线项） | 防止上游放得太快在腔口积压推迟下片，同时避免太慢造成机台缺料 |
| **Post-Etch Dynamic Escalation** | 策略 | 基于 MES 精确出腔时间戳按剩余 Slack / S/RW 动态提权，跌破警戒线（如 Post-Al <10 min）强抢下游入口 | 确保高危腐蚀批次第一时间进入去胶与清洗，守住良率底线 |

### 2.4 腔室效率与序列优化 {#opt}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Chamber Count** | 策略 | 选择 PPID/派工组合时优先派发可用并行合格腔体数更多的配方（基线项） | 防止把高并发 4–12 腔机台锁死在单腔运行，最大化有效并行度 |
| **Chamber IDLE Time & Staggered PM** | 策略 | 结合各腔空闲时长优先派给先空闲的腔（基线项），并动态调节分片权重主动拉开同机各腔 RF Hours 梯度 | 避免冷热腔不均打乱恢复节奏，严防多腔在同一班次共振触达 MTBC |
| **Recipe Train（有界聚合）** | 策略 | 追踪上一批 Recipe Family，同族批次提权连跑并设 $N_{\max} / T_{\max}$ 与 Q-time/Hot Lot 打断边界（基线项升级） | 摊薄跨化学 Full WAC、ESC 大跨度调温与 Seasoning 假片损耗，兼顾防饥饿 |

### 2.5 辅助片与实时 FDC 闭环 {#exec}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Seq Run（假片/控片联排）** | 接口 | 需要搭 Seasoning、Dummy 或 Monitor 片时，预先锁定 Load Port，将 CDW 与 Product 批次协同预约上机（基线项） | 确保 PM 或切线后按规跑满 5–25 片润腔片，避免人工插片脱节 |
| **EDA / FDC Auto-Inhibit & E157 Sync** | 接口 | 接入高速 EDA（0.1 s / $\ge 5,000$ 参数）FDC/VM 异常秒级锁腔，并经 SEMI E90/E157 落盘片级腔室映射 | 阻断离线抽检滞后引发的“偏移雪崩”，支持单腔漂移后精准拆批 |

---

## 3 分幅导航

- [01 · Chamber 级建模](01-chamber级建模.md) — 内外部分解架构、三层资源模型、Chamber Schema、降级非线性公式、MIP 实证与软绑定治理
- [02 · PM / Clean / Seasoning](02-PM-clean-seasoning.md) — 三层嵌套维护体系、`dispatch_state` 状态机、RUL 防批中锁机算例、多腔错峰与 CBM 演进
- [03 · Recipe Family 与污染序列](03-recipe-family与污染序列.md) — 化学交叉污染根因、非对称 From-To 矩阵、Campaign 三模式边界与打分函数骨架
- [04 · Rework 与 Q-time 后窗](04-rework与Qtime后窗.md) — 不可逆减材与先导片闭环、三大 Q-time 机理、上游门控+动态提权算法与 ADI-to-AEI 前馈 APC
- [05 · Etch 避坑清单](05-避坑清单.md) — 一线 300 mm 十大踩坑点、SEMI E10/E79 双口径陷阱与 Phase 0–3 上线验收清单
- 前置工艺原理：[Etch 刻蚀工艺基础](../basics/etch.md) · 通用口径参考：[方法论 · 指标体系](../method/metrics.md)
