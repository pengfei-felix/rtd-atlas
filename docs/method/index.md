---
title: 横向方法论
lab: rtd-core
---

# 横向方法论

区域档案讲「这个区有什么约束」，这里讲「约束怎么变成可执行的东西」。方法跨区复用，区域只换输入。

## 12 寸 Fab RTD 的工程定位与亚秒级响应边界

在资本开支达百亿至两百亿 USD 量级的现代 12 寸（300mm）全自动化晶圆厂中，单座产线通常包含 **1,000–1,300+ 台精密工艺机台**、**300–1,600 道重入工艺步骤**与数千个在线流转批次（Lot）。**实时派工系统（RTD, Real-Time Dispatching）**承担着「工厂执行层大脑」的核心职能：它位于上层计划排程（APS/RTS）与底层物理执行（MES/EAP/MCS-AMHS）的耦合枢纽，是在不追加昂贵设备 CapEx 的前提下榨取隐性产能的核心抓手。

- **亚秒级事件驱动闭环**：当 Load Port 卸载完成或机台发出即将完工信号时，RTD 在毫秒至亚秒级内同步校验 MES 队列、FDC 腔室健康状态、APC 工艺控制要求、Q-Time 余量与 OHT 实时搬运耗时，完成 **What's Next（Tool-to-Lot）** 与 **Where's Next（Lot-to-Tool）** 双模式决策。
- **工厂物理学本质**：RTD 并非孤立的排序脚本，其根本目标是通过平抑在制品到达与加工过程中的波动性（$c_a, c_e$），将工厂的**运行曲线（Operating Curve）**向左下方推移——即在同等高机台利用率下压缩周期时间（CT）与周期时间倍数（X-Factor），或在严守交期（OTD）与 Q-Time 红线的前提下最大化瓶颈有效产出。

### 半导体调度体系的五代演进定位

| 代际 | 演进阶段 | 核心范式 | 典型特征与局限 |
|---|---|---|---|
| **1G** | 人工经验派工（1980s 前） | 人工看板 / 领班经验 | 仅适配小规模 4/6 寸厂，急单与交接班极易失衡 |
| **2G** | 静态单一规则（1980s–1990s） | FIFO / EDD / CR / SPT / MIVP | 规则清晰、响应极快，但无法应对多约束耦合 |
| **3G** | 复合规则与打分（2000s–2010s） | APF 图标化规则库 + 加权打分 | 300mm 自动化事实标准，但成熟厂普遍面临规则膨胀与调参泥潭 |
| **4G** | 全局优化混合架构（2010s 末–2020s 初） | RTS/FWS（MILP/CP/数字孪生）+ RTD 兜底 | 分钟级全局前瞻缓解局部近视，秒级 RTD 承接现场强随机扰动 |
| **5G** | 混合智能与暗灯工厂（2020s 中期至今） | Hybrid AI-OR（预测 + 优化 + 带掩码 RL/LLM 辅助） | 向「工程师主导（Engineer-centric）」的自主控制室演进，安全掩码与可解释性是底线 |

---

## 方法论章节导航

| 章节 | 解决什么问题 |
|---|---|
| [症状诊断手册](symptom-playbook.md) | 从机台空转、Q-time 超时、Hot Lot 雪崩等现场症状反推约束和规则 |
| [约束模型](constraints.md) | 把一个区的现场约束翻译成可计算的资源集合与目标函数 |
| [通用规则层](../common/index.md) | 哪些规则该提炼成各区共用的基础层、区域层怎么加载与覆写、两层冲突时怎么仲裁 |
| [APS 与投料控制](release-control.md) | 用 WIP cap、CONWIP/CONLOAD、瓶颈 buffer 把 RTD 放回全厂控制闭环 |
| [APS / RTS / RTD 闭环](aps-rts-rtd-loop.md) | 三层时间尺度如何分工，RTD 何时覆盖计划、如何回灌偏差 |
| [规则库设计](rule-library.md) | 规则越加越多、互相打架，怎么控制 |
| [经典派工规则与故意空等](dispatch-rules.md) | FIFO/EDD/CR/SRPT/WSPT/LS/MDD/ATCSR/MIVP 公式、APF 复合打分、防抖与“现在派还是等”定量判据 |
| [跨区组批方法](batching.md) | 覆盖 Diffusion / Clean / TF / Implant 的兼容族、等待阈值 Δt、出炉波峰与 Q-time 联控 |
| [求解器与算法选型](solver-playbook.md) | L0–L5 算法谱系、主流商业平台、CP/MILP/CP-SAT 求解器与 Hybrid AI-OR 工程边界 |
| [仿真与历史回放](simulation-replay.md) | 历史事件回放、影子模式、局部接管和上线门槛 |
| [系统架构与接口](system-architecture.md) | 12 寸 Fab CIM 全栈分层、亚秒级事件流水线、SEMI 标准接口、高可用主备与冲突处理 |
| [RTS 与 RTD 分层](rts-rtd.md) | 调度和派工谁听谁的，阈值设在哪里 |
| [指标体系](metrics.md) | 工厂物理学公式、帕累托冲突、验收口径、日常盯数与治理阈值 |
| [数据模型](data-model.md) | Lot、资源、Q-time、规则、派工决策日志最少要有哪些字段 |

---

## 商业生态与国产替代格局概览

300mm 晶圆厂 RTD/RTS 生态已形成「国际综合 CIM 巨头 + 国际垂直优化专精厂商 + 中国本土全栈厂商」三足鼎立的格局：

| 阵营 | 代表厂商与产品 | 架构定位与核心能力 | 工程特征与客观边界 |
|---|---|---|---|
| **国际综合巨头** | **Applied Materials**（SmartFactory APF RTD / Advanced Scheduling / AutoSched AP） | 前道 300mm RTD 与仿真事实标杆；APF RTD 与 AutoSched AP 共享同一套生产规则与报表 | RTD+仿真+ML 闭环极深；采购维护费高昂，且存在合规与出口管制约束 |
| **国际综合巨头** | **IBM**（SiView Standard 预集成 RTD） | 超大规模 12 寸厂高可用 MES/RTD 底座，实绩覆盖 1,300+ 天连续无中断运行 | 极端高并发与连续稳定性天花板；架构偏重、TCO 极高、客制周期长 |
| **国际综合巨头** | **Siemens**（Opcenter Execution Semiconductor） / **Miracom**（Nexplant MESplus） | 前后道贯通（含单 Die 追溯）、事件驱动无代码 RTD、模块化平台扩展 | 质量追溯与平台化能力强；超大规模前道瓶颈全局数学优化常需叠加第三方 RTS |
| **国际垂直专精** | **INFICON**（FPS Factory Digital Twin / Factory Scheduler） | 以实时工厂数字孪生为数据中枢，驱动多区域协同排程并延伸至 Subfab 节能 | 解耦底层 MES 的高 ROI 增效叠层；强依赖底层 MES/AMHS 数据同步保真度 |
| **国际垂直专精** | **Flexciton**（Fab-Wide Scheduler / Toolset Scheduler） | MILP 驱动的 24 小时全局前瞻 + 瓶颈机台群精细排程，支持灰度可控接管 | 在光罩双资源、Timelink 瓶颈上数学优化能力突出；不提供完整 CIM 底座 |
| **中国本土头部** | **赛美特**（PlantU CIM/RTD）、**格创东智**（GMES + 自研 AMHS）、**上扬软件**（全栈 CIM/RTD）、**芯享科技**、**哥瑞利** | 已在多家 12 寸量产厂完成整厂全自动交付，具备本土高响应与软硬一体协同优势 | 已跨越 0→1 验证期，正向 1→10 深水区迈进：仍需持续补齐超长周期零宕机历练、「生产 RTD+高速 DES 同引擎闭环」及瓶颈区全局数学规划深度 |

> 注：如 Synopsys（Fab.da / Silicon.da）等良率与硅生命周期管理平台并非传统派工引擎，而是作为上游健康度与根因数据源为 RTD 提供高质量拦截与预警信号。

<div class="keyline" markdown>

**读法建议：** 先看[症状诊断手册](symptom-playbook.md)定位问题，再看[约束模型](constraints.md)确定资源粒度；接着看[APS 与投料控制](release-control.md)和[APS / RTS / RTD 闭环](aps-rts-rtd-loop.md)，确认问题该由哪层解决；然后用[数据模型](data-model.md)、[规则库设计](rule-library.md)、[求解器与算法选型](solver-playbook.md)、[仿真与历史回放](simulation-replay.md)和[指标体系](metrics.md)完成上线闭环。

</div>
