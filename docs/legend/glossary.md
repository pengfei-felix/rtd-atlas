---
title: 术语表
---

# 术语表

按类分组，不按字母排——中文检索按拼音没有意义，按语义分组更好找。

> [!NOTE] 关于多义项
> 行业里有些缩写有多个义项。本表只收**本图志采用的义项**，其他用法不展开。

## 系统与架构

| 术语 | 全称 | 说明 |
|---|---|---|
| **CIM** | Computer Integrated Manufacturing | 计算机集成制造，Fab 信息系统的总称 |
| **MES** | Manufacturing Execution System | 制造执行系统，管工艺流、在制、批次 |
| **EAP** | Equipment Automation Program | 设备自动化程序，机台与 MES 之间的桥 |
| **MCS** | Material Control System | 物料控制系统，负责 AMHS 搬送任务调度与路径控制 |
| **RMS** | Recipe Management System | 配方管理系统，管控机台 Recipe/PPID 下发与版本校验 |
| **APC / R2R** | Advanced Process Control / Run-to-Run | 先进工艺控制 / 批间控制，基于量测反馈动态修正下一批工艺参数 |
| **SPC / FDC / YMS** | Statistical Process Control / Fault Detection & Classification / Yield Management System | 统计过程控制 / 设备故障检测分类 / 良率管理系统，是质量 Hold 与异常判定的主要来源 |
| **RTD** | Real-Time Dispatching | 实时派工。秒级到分钟级决定"哪个 Lot 上哪台机" |
| **RTS** | Real-Time Scheduling | 实时调度。分钟级到小时级的计划层 |
| **APS** | Advanced Planning & Scheduling | 高级计划排程，通常指天级到周级的产能规划 |
| **AMHS / ARHS** | Automated Material / Reticle Handling System | 自动物料搬运系统 / 自动光罩搬运系统 |
| **OHT** | Overhead Hoist Transport | 天车，AMHS 的主流形态 |
| **Stocker / OHB** | Automated Stocker / Overhead Buffer | 自动立库 / 空中暂存位，用于存放 FOUP / Pod |
| **FOUP / FOSB / EFEM / OHB** | Front Opening Unified Pod / Shipping Box / Equipment Front End Module / Overhead Buffer | 12 寸厂内传载盒 / 出货盒 / 设备前端装卸模块 / 空中暂存缓冲位 |
| **PPID / RMS / MCS / EDA / EPT** | Process Program ID / Recipe Mgmt / Material Control / Equipment Data Acquisition (E120–E134) / Equipment Performance Tracking (E116) | 工艺程序号 / 配方管理 / 物料控制 / 高速设备数据采集 / 设备性能追踪 |
| **BRS** | Bare Reticle Storage | 裸罩库，存放未装 Pod 的光罩 |

## 派工概念

| 术语 | 说明 |
|---|---|
| **Dispatching** | 派工。给"已到达、可加工"的 Lot 决定下一台机 |
| **Scheduling** | 调度。决定未来一段时间内所有 Lot 的加工顺序与设备占用 |
| **Rule-based** | 规则驱动。用 if-then 优先级规则决定派工，可解释但会膨胀 |
| **White Space** | 白空间。机台本可加工却没有可加工对象的空转时间 |
| **Hot Lot** | 加急批。有硬性交付时间要求的 Lot，通常有插队权 |
| **Dedication** | 机台专属性。某些层必须在固定机台加工，以控制一致性 |
| **Changeover / Setup** | 换线整定。从一种产品/配方切到另一种所需的时间 |
| **Sequence-dependent Setup** | 序列相关整定。换线时间取决于前后两种配方的组合，不是常数 |
| **SRB（双重语义辨析！）** | ① Sequential Rule-Based Batching（顺序规则组批）；② **Single-Run Batch / Sub-batch 或 Start-Rate Balancing** | ⚠️ **多义缩写**：本图志在扩散/清洗组批语境下指“顺序规则组批”，在部分厂级排程文献中亦指投料/批次控制，引用时须带上下文限定 |
| **PPID** | Process Program ID | 设备实际执行的工艺程序编号，是机台资格与配方校验的最小执行标识 |
| **NPW** | Non-Product Wafer | 非生产片（控片、陪片、测试片、暖机片等），需管安全库存与回收 |
| **CSN** | Constraint / Condition Check（MES 约束校验） | 派工前对工艺路线、机台或批次附加限制的强校验环节 |
| **Re-entrant Flow** | 重入流。同一片晶圆反复返回同一工序区（光刻 18~40 次） |

## 约束与时间

| 术语 | 说明 |
|---|---|
| **Q-time** | 两道工序之间允许的最大等待时间，超时可能需返工或报废 |
| **Timelink** | 与 Q-time 类似的工序间时间约束，部分厂用作同义词 |
| **Hold Time** | 允许的最长滞留时间，常用于在制品管理 |
| **Bottleneck** | 瓶颈。实际负荷最高、决定全厂产出的工序区 |
| **Bottleneck Rate (`rb`)** | 瓶颈率（Factory Physics 口径）。瓶颈工段的长期最大有效产出率（单位：片/小时或批/天），与 `T0` 共同决定临界在制品 `W0 = rb × T0` |
| **Load Ratio / Utilization** | 负荷率 / 利用率。需求工时与有效可用产能之比（无量纲），持续接近或超过 1 即为瓶颈候选；注意不要与瓶颈率 `rb` 混淆 |
| **Critical WIP (`W0`)** | 临界在制品。`W0 = rb × T0`，达到满产而不产生额外排队的理论最小在制品水平 |
| **Effective Capacity** | 有效产能。扣除 PM、宕机、降速后的实际可用产能 |

## 光刻专用

| 术语 | 说明 |
|---|---|
| **Reticle** | 光罩。因开发与制造成本高，通常唯一不复制（部分高产或关键层会按厂策略配置备份罩/双胞胎罩） |
| **Pod** | 光罩载具。Reticle 成组装入，Pod 上机后其内光罩被独占 |
| **Layer Type** | 层类型。只有同类型 Reticle 才能装入同一 Pod |
| **Tool Library** | 机台内置光罩库，典型容量约 10 张 |
| **Overlay** | 套刻精度。多层图形对准误差，是机台专属性的主要动因 |
| **温层值** | 表征光罩温度需求的自然数，用于换罩后的升降温排序 |
| **Reticle Move** | 光罩搬运次数，是独立的成本指标，与吞吐可能互相冲突 |

## 指标

| 术语 | 说明 |
|---|---|
| **WIP** | 在制品。产线上尚未完成的数量 |
| **CT / Cycle Time** | 周期时间。一批从投料到完工的全部时间 |
| **X-factor** | CT 与理论加工时间的比值，衡量排队损耗 |
| **Utilization** | 设备利用率。注意区分"运行率"与"有效利用率" |
| **OEE** | Overall Equipment Effectiveness，设备综合效率 = 可用率 × 性能率 × 良率 |
| **Production Move** | 生产 Move。固定窗口内完成的工序步数（`wafer-move` 或 `lot-step`），衡量产线实际流动量 |
| **Transport Move** | 搬送 Move。AMHS/OHT 搬运次数（含 FOUP Move 与 Reticle Move），与 Production Move 严格区分 |
| **Throughput** | 吞吐量。单位时间产出，通常以 Good Wafer/天计，需明确区分 Gross 与 Good |
| **On-time Delivery** | 准时交付率，加急批管理的主指标 |

## 工艺、良率与设备维护高频缩略语（v3.0 增补）

| 术语 | 全称 | 派工与工程含义 |
|---|---|---|
| **Starlight** | KLA Starlight（光罩检测系统） | 光罩缺陷与颗粒检测能力，直接约束 Litho 掩模检查周期与可用率 |
| **Pad Lift Time** | 研磨垫更换/唤醒等待时间 | CMP 换 Pad 后至可稳定加工生产批之间的耗材恢复窗 |
| **CDW / GOI / FML** | Critical Dimension Window / Gate Oxide Integrity / Front-end Metal Layer（或 Failure Mode List） | 关键尺寸窗口 / 栅氧完整性（核心 Q-time 敏感指标）/ 关键层或失效模式清单 |
| **CAR / PED** | Chemically Amplified Resist / Post-Exposure Delay | 化学放大光刻胶 / 曝光后延迟（决定 Litho 涂胶→曝光→烘烤硬 Q-time 物理根因） |
| **SAW / MBS / DBH** | Surface Acoustic Wave / Minimum Batch Size / Dynamic Batch Heuristic | 声表面波 / 最小组批阈值（如炉管凑批底线）/ 动态组批启发式 |
| **VM** | Virtual Metrology | 虚拟量测，依托机台传感器预测膜厚/CD，缩短 R2R 反馈滞后 |
| **W@R** | Wafer at Risk | 风险晶圆数（异常检测未闭环前下游潜在报废/返工暴露量） |
| **KLARF** | KLA Results File | 行业通用的晶圆缺陷检测结果标准数据格式 |
| **MTBC / RFh / WAC** | Mean Time Between Cleans / RF Hours / Waferless Auto Clean | 两次清洗平均间隔 / 刻蚀射频累计工作小时 / 无晶圆自动清腔（决定 Chamber PM 窗口与退化过滤） |

---

术语有歧义或想补充的，直接改这一页。**改之前先想清楚：这个词在九个区里是不是同一个意思。** 如果不是，应该拆成两条。
