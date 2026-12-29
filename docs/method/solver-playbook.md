---
title: 求解器与算法选型
lab: rtd-core
---

# 求解器与算法选型

<div class="keyline" markdown>

**半导体调度不是“上最强求解器”就赢。** RTD 现场的第一原则是可执行、可解释、可回退。求解器适合局部、短周期、边界清楚的问题；实时派工仍需要规则兜底。

</div>

## L0–L5 唯一技术谱系与量化对比

半导体调度始终面临「响应速度（毫秒级 vs 分钟级）」与「全局最优性」的根本张力。全站统一采用以下 **L0–L5 唯一技术谱系**：

| 层级 | 全站统一命名 | 典型响应时间 | 适用规模与场景 | 工业量化表现 / 特征 | 核心风险 |
|---|---|---|---|---|---|
| **L0** | 人工看板 | 小时 / 班次级 | 早期产线 / 紧急降级接管 | 完全依赖领班经验，无自动化数据闭环 | 急单与交接班极易失衡 |
| **L1** | 单站静态规则 | **< 10 ms** | 单机、非瓶颈区、异常兜底排序（FIFO / EDD / CR / SPT / MIVP） | 零维护成本、完全可解释；MIVP 可显著削减重入产线周期方差 <span class="ev ev--a">A 文献/SEMI</span> | 忽略资源同步、换型与下游风险 |
| **L2** | 分层规则引擎 + APF 交换比打分 + 防抖 | **20–100 ms** | 全厂 RTD 生产主力架构（P0–P4 漏斗 + 冻结窗/迟滞防抖） | 严格保证工艺/质量红线零违规，支撑完整 Why-Not 追溯 <span class="ev ev--b">B 原厂规格</span> | 随产品增多易出现规则膨胀与冲突治理难题 |
| **L3** | 前瞻启发式 + 跨站预搬/预约 | **100 ms – 5 s** | 多站联动、`PRE_POSITION` 提前调车、`RESERVE_DOWNSTREAM` 走廊预留 | 缓解单站近视，降低无料/无资源等待白空间 | 预测 ETA 偏差时会增加无效搬运 |
| **L4** | 滚动时域数学规划（CP-SAT / MILP / SBH） | **5 s – 4 min** | 光刻机+光罩双资源（PSPRP）、扩散炉管批处理、AWS 清洗、Timelink 走廊 | 实证显示 CP 在并行批处理与双资源排程上较 VNS 解质量提升 **3.4%–6.8%**、求解耗时缩短 **47%–91%** <span class="ev ev--a">A 文献/SEMI</span> | 全厂直接建模面临维数灾难，强随机扰动下静态甘特图易失效 |
| **L5** | 实时数字孪生 + P0 安全掩码混合 AI | 离线小时级；在线推理 **< 50 ms** | 离线规则参数标定、多目标策略搜索、带掩码 AI 辅助建议层 | HGNN+PPO 在 SMT2020 基准较基线提升产出 **13.85%**、降 CT **14.96%** <span class="ev ev--a">A 文献/SEMI</span> | Sim-to-Real 泛化弱、黑盒审计难、必须外挂 P0 安全掩码 |

## 主流商业平台与底层求解器选型矩阵

### 1. 主流商业调度平台对比

| 平台 / 厂商 | 核心产品组合 | 底层技术路线 | 典型工业实绩与量化收益 | 选型定位与工程边界 |
|---|---|---|---|---|
| **Applied Materials** | APF RTD + Advanced Scheduling + AutoSched AP | 图形化复合规则 + Python ML 嵌入 + 同引擎高速 DES 闭环 | 公开案例：RTD 提升利用率 ~10%、年增单厂利润 300 万–1200 万 USD；Advanced Scheduling 提升光刻利用率 >1%、产出 +2.1% | 300mm 前道 RTD+仿真事实标杆；TCO 高昂且国内先进产线需评估合规风险 |
| **IBM** | SiView Standard（预集成 RTD） | 高可用集群原生 MES+RTD，浏览器端拖拽规则 | 公开资料披露涵盖 1,300+ 天连续无中断运行 | 超大规模 12 寸产线极端高并发稳态天花板；架构偏重、客制周期长 |
| **Siemens** | Opcenter Execution Semiconductor + Plant Simulation | 事件驱动无代码 RTD + 单 Die 家系追溯 + 数字孪生 | 前道 IDM 与后道 OSAT 双线高渗透 | 质量追溯与前后道贯通极强；极复杂前道瓶颈数学优化常需叠加专精 RTS |
| **INFICON (FPS)** | FPS Factory Digital Twin + Factory Scheduler | 实时数字孪生中枢 + 高级启发式/LP/智能搜索多区协同 | 公开案例：最高降 CT 25%、提 OTD 20%、增产 14%、提 OHT 效率 33%；Subfab 尾气节能可降辅助能耗成本 95% | 解耦底层 MES 的高 ROI 优化叠层；强依赖底层数据同步保真度 |
| **Flexciton** | Fab-Wide Scheduler (FWS) + Toolset Scheduler (TS) | MILP 驱动 24h 全局前瞻 + 局部机台群排程 + 灰度可控接管 | 落地 Seagate、Renesas 等；公开披露整厂排程可增产 6%–8%、规划降 CT 8%–10% | 光罩双资源与 Timelink 极难瓶颈的数学优化专精；不提供 CIM 底座 |
| **中国本土全栈厂商** | 赛美特 PlantU、格创东智 GMES+AMHS、上扬软件、芯享科技 | 纯国产全栈 CIM/RTD，部分具备自研 OHT/Stocker 软硬协同 | 多家 12 寸特色工艺与量产厂整厂交付验证 | 本土响应快、二开性价比高、自主可控；全局数学优化与同引擎仿真闭环正加速补齐 |

### 2. 底层商业与开源数学求解器对比

> **基准测试选型警示**：长期作为行业标尺的 ASU Hans Mittelmann 优化基准测试现已**不再包含三大商业 MIP 求解器**（IBM CPLEX 与 FICO Xpress 于 2018 年退出，Gurobi 于 2024 年 8 月退出，MindOpt 于 2024 年 12 月退出）。选型时切勿轻信单方跑分宣传，必须使用**本厂真实排程实例**做端到端压测（计入建模加载与结果解析耗时）；工程实践表明，针对问题结构做好模型重构与参数调优带来的收益，往往大于顶级商业求解器之间的原生速度差。

| 求解器 | 性质与授权 | 核心支持模型 | 半导体调度优势与工程特征 | 典型定位 |
|---|---|---|---|---|
| **Gurobi** | 商业（年订阅；学术免费） | LP / MILP / QP / SOCP；GPU PDHG (LP) | 业界 MILP 综合性能与并行树搜索标杆，`gurobipy` 生态极佳 | 大规模 Fab-Wide MILP、APS 产能规划 |
| **IBM CPLEX & CP Optimizer** | 商业（开发者订阅约 285–320 USD/人/月；生产报价） | CPLEX（LP/MILP）；**CP Optimizer（调度专用 CP）** | **CP Optimizer 为调度 CP 标杆**：原生支持可选区间变量与 `noOverlap` / `stateFunction` / `alwaysEqual` 全局约束，规避 MILP 的 Big-M 松弛膨胀 | 光刻双资源（机台+光罩）、扩散炉管批处理、复杂换型序列 |
| **FICO Xpress** | 商业（含社区/评估版） | LP / MILP / NLP；GPU PDLP (LP) | 大规模工业混合整数规划底蕴深厚，MIPfeas 表现稳健 | 大型 IDM 多厂区 APS 与供应链计划 |
| **杉数 COPT** | 国产商业（COPT 9.0） | LP / MILP / QP / SOCP；GPU PDLP 与内点法 | 国产自研领军，一阶 PDHG/PDLP 与大规模 LP 松弛竞争力突出，本土支持响应快 | 国内半导体 APS/RTS 核心引擎国产替代 |
| **Google OR-Tools (CP-SAT)** | 开源（Apache 2.0 免费商用） | LP / MIP 封装 / VRP / **CP-SAT 约束规划** | **离散排程与资源指派性价比极高**，多核并行优异，高频用于 SMT2020 对标商业 CP | 成本敏感型区域级 RTS、AI+OR 混合原型与生产落地 |
| **HiGHS & SCIP** | 开源（MIT / Apache 2.0） | HiGHS（LP/MIP/QP）；SCIP（LP/MIP/MINLP） | HiGHS 多核并行 B&C 进展迅猛；SCIP 支持精确算术消除数值漂移 | 开源排程基线、轻量级微服务内嵌求解 |
| **NVIDIA cuOpt** | 开源 GPU 引擎 | LP / QP / MIP 启发式 / 超大规模 VRP | 依托 H100/B200 GPU 在超大规模路径与 MIP 原始可行解搜索上具显著加速潜力（小规模问题无优势） | 超大规模 AMHS 天车路由、分钟级快速寻可行解前沿探索 |

## 按问题选方法

| 问题类型 | 推荐 | 不推荐 |
|---|---|---|
| 实时派工排序 | 可行性过滤 + dispatch score + 规则兜底 | 大模型全局求解后再派工 |
| 炉管组批 | SRB / rolling window / 小规模 CP 或 MILP | 简单 FIFO 凑满炉 |
| Q-time 抢救 | 剪枝 + 下游预约 + 风险升权 + 前置截断 | 只按剩余时间排序 |
| Etch chamber 选择 | chamber qualification + matching + setup score | tool 级平均能力 |
| Implant sequence | setup family campaign + 打断门槛 | 全局固定 campaign 不许打断 |
| CMP 派工 | pad/R2R 上下文 + 风险过滤 | 只按空闲 tool 派 |
| 光刻双资源（机台+光罩） | 约束规划（CP Optimizer / CP-SAT）+ 绑定均衡 | 纯 Big-M MILP 全厂硬算 |
| 瓶颈短周期预约 | rolling horizon + warm start | 一天排一次静态计划 |
| 全厂策略评估 | 离散事件仿真（AutoSched AP / PySCFabSim）+ 多方案对比 | 直接在线 A/B 大范围试错 |

## 硬约束与软约束

| 类型 | 例子 | 处理 |
|---|---|---|
| 硬约束 | contamination、qualification、hold、Q-time 红线、设备 inhibit | 过滤，不参与权重折中 |
| 强软约束 | Q-time 黄区、Hot Lot、瓶颈饥饿 | 高惩罚，可被更高风险覆盖 |
| 软约束 | setup、搬送距离、负载均衡、recipe continuity | 目标函数加权 |
| 观测项 | 利用率、move 次数、规则命中次数 | 不直接驱动单次派工，做复盘 |

硬约束如果写成权重，迟早会被某个更高分的目标冲掉。RTD 里要先过滤，再排序。

## 求解器工程要点

### 1. Infeasible 处理

不可行不是异常，而是常态。每个优化模型都要定义：

- 哪些约束绝不放松；
- 哪些软约束可降级；
- 降级顺序是什么；
- 降级后 reason code 怎么写；
- 何时回退到规则。

### 2. 超时与 fallback

| 场景 | 处理 |
|---|---|
| 求解在时限内找到可行解 | 使用可行解，不必等最优 |
| 求解超时但有 incumbent | 使用当前最好解，记录 optimality gap |
| 求解无可行解 | 回退规则，输出 infeasible reason |
| 输入状态不完整 | 不调用求解器，直接降级规则 |

RTD 求解时限应以现场节拍定义。设备空闲等待 30 秒可能比求一个更优解更贵。

### 3. Warm start

Rolling horizon 必须利用上一轮解：

- 已经 track-in 的任务固定；
- 已搬送在途的资源尽量保持；
- 未过期预约优先保留；
- 只对受扰动窗口重算。

否则系统每次滚动都大幅改变计划，现场会认为排程不可信。

### 4. 目标函数可解释

不建议写成一串无意义权重。应写成交换比：

| 目标 | 示例解释 |
|---|---|
| Q-time 风险 | 进入红区的惩罚大于一次 setup 损失 |
| Hot Lot | Hot Lot 等待 1 分钟相当于普通批等待 N 分钟 |
| 搬送距离 | 多一次跨 bay move 需要被更高紧迫度证明 |
| setup | 一次 species 切换等价于 X 分钟产能损失 |

权重不是调参魔法，而是现场决策偏好的数学表达。

## 光刻双资源形式化建模对比：CP-SAT vs Big-M MILP

在光刻机（Scanner）+ 光罩（Reticle）双资源排程（PSPRP）与 Timelink 紧窗口场景中，CP 约束规划与 Big-M 混合整数规划的工程差异极为显著：

| 对比维度 | **CP / CP-SAT（OR-Tools / CP Optimizer）** | **Big-M MILP（Gurobi / COPT / CPLEX）** |
|---|---|---|
| **核心决策变量** | **`OptionalIntervalVar`**（批次 $i$ 在机台 $m$ 上的可选区间 $[s_{i,m}, e_{i,m})$，仅在指派成立时激活） | 二元顺序变量 $x_{i,j,m} \in \{0,1\}$ 与连续起止时间 $s_i, e_i \ge 0$ |
| **双资源互斥表达** | **`NoOverlap`** 全局约束：同时对机台集合 $\{I_{i,m}\}$ 与同一光罩集合 $\{I_{i,r}\}$ 施加无重叠 | 成对 Big-M 析取不等式 $s_j \ge e_i + \tau_{ij} - M(1 - x_{i,j,m})$，变量数随 $O(N^2)$ 膨胀 |
| **序列相关换型 / 温层** | **`StateFunction`** / `AddCircuit` 表达机台光罩/配方状态切换与温层升降约束 | 需显式引入三维/四维切换变量，LP 松弛极其松散 |
| **求解表现与工程适用** | **首选局部 5s–4min 滚动排程**；域传播剪枝强，快速产出现场可执行解 | 适合厂级产能分配、聚合流模型或证明小规模全局最优 Gap |

## 混合智能（Heuristic + MILP/CP + DRL + LLM）的工程落地边界

未来 12 寸厂的主流演进方向是 **Hybrid AI-OR（预测 + 数学优化 + 带安全边界的智能执行）**，必须冷静划清能力边界：

### 1. RL Action Masking 复用 P0 层与 XRL 可解释归因架构

```text
[实时状态快照 S_t]
        │
        ▼
[P0 硬约束过滤器（与 L2 规则引擎 100% 同源）]
        │   ├── 被否决动作 → 直接置 mask[a] = 0（绝对禁止采样/输出）
        │   └── 可行动作集合 A_valid
        ▼
[策略网络 / HGNN+PPO]  →  仅在 A_valid 上做 softmax 评分选择
        │
        ▼
[XRL 可解释归因模块] →  输出特征贡献度 (SHAP / Attention 权重) + 自然语言 Reason Code
        │               (若与 L2 基线偏差超阈或置信度低 → 自动 Fallback 回 L2 确定性规则)
```

1. **P0 同源 Action Masking**：严禁 RL 用软惩罚（Reward Penalty）去“学”不违反 Hold/污染/Q-time 红线；必须**直接复用 L2 确定性 P0 硬过滤层作为动作掩码**，从结构上保证 0 硬约束违规；
2. **XRL 可解释归因**：每次 AI 决策必须同步输出 Top-3 关键驱动因子（如剩余 Q-time、瓶颈下游空缺、光罩就位距离），支撑中控室工程师审计与 Why-Not 诊断；
3. **四大现实鸿沟**：Sim-to-Real 泛化、黑盒审计困境、安全边界风险，以及人机协同中操作员遵从度仅 **45%–85%** <span class="ev ev--c">C 案例/估算</span> 的现实约束。

### 2. LLM + OR 的三条务实工程轨道

严禁让 LLM 直接承担毫秒级底层派工排序，但 LLM 在以下三条轨道具备明确的工程落地价值：

- **辅助建模与形式化校验（非直接生成裸模型）**：排程（Scheduling）与路径优化是当前 LLM 自动建模的薄弱环节，易遗漏隐式时间窗约束。工程破局点在于结合**专家知识建模图（Modelling Graphs）**将公式组装锁定在预定义组件内（可将复杂排程 MILP 建模正确率从 ≤ 55% 提升至 ~90%），并用**形式化自动定理证明（ATP）**拦截无效割平面与幻觉重构；
- **自然语言「Why-Not」根因诊断副驾驶**：结合 RAG 接入规则库、决策快照日志与 FDC 告警流，秒级拼装「为何某紧急批落选」的完整证据链；
- **突发宕机应急重排程（Contingency Rescheduling）**：日常派工由确定性规则/CP 引擎承接，仅在突发整机或子模块故障时唤醒 LLM 生成跨产品订单重分配方案，并经由**严格确定性校验器 + 安全回退机制**过滤后生效（仿真研究显示故障期间可较传统启发式提升 5.8%–14.6% 产出）。

## 算法适配表

| 方法 | 优点 | 限制 | 半导体适配点 |
|---|---|---|---|
| Dispatch rule | 快、稳、可解释 | 全局预见弱 | RTD 兜底和高频实时派工 |
| SRB | 适合批加工组批 | 参数需标定 | Diffusion / furnace |
| GA / ACO / Memetic | 适合复杂组合优化 | 收敛和参数敏感 | 离线策略搜索、局部瓶颈 |
| CP | 约束表达强（区间变量+全局约束） | 大规模全厂实时困难 | 光刻双资源预约、组批、序列约束 |
| MILP | 目标清晰、可审计、可量化 Gap | Big-M 松弛与规模受限 | 小规模瓶颈、Fab-Wide 产能分配 |
| CP-SAT | 免费商用、逻辑约束与并行能力强 | 仍需边界控制 | 短周期 rolling horizon、区域级 RTS |
| 离散事件仿真 | 能评估长尾动态策略影响 | 不直接给最优解 | 回放、策略验证、WIP cap 标定 |
| 强化学习 | 可学习复杂高维非线性策略 | 安全性、解释性、样本效率与泛化问题 | 离线研究或外包安全掩码的建议层，不做裸执行 |

## 典型反模式

| 反模式 | 后果 |
|---|---|
| 全厂一次性 MILP 最优 | 模型庞大、状态过时、上线不可执行 |
| 用 AI 替代规则库 | 缺少硬约束和 reason code，现场无法信任 |
| 只看 optimality gap | 现场更关心是否按时、可解释、可回退 |
| 权重不断手工调 | 指标漂移，规则不可复现 |
| 求解器无兜底 | 超时或不可行时设备空等 |

## 推荐混合架构

```text
[预测层] 动态有效加工时间 / 故障前兆 (PHM) / 下游拥堵前瞻
          │
          ▼
[执行底座] 硬约束过滤 (Action Masking)
            → 候选集缩小
            → 规则 / APF Composite Score 快速排序
            → [异步桥接] 局部 CP/MILP 求解器优化关键瓶颈窗口 (≤ 4 min)
            → 确定性 Fallback Rule 兜底
            → Reason Code + Why-Not 日志 + 仿真回放闭环
```

求解器不是 RTD 的替代品，而是 RTD 在边界清楚场景下的增强模块。

---

相关：[经典派工规则与故意空等](dispatch-rules.md) · [跨区组批方法](batching.md) · [仿真与历史回放](simulation-replay.md) · [规则库设计](rule-library.md) · [Diffusion 区派工档案](../diffusion/index.md)
