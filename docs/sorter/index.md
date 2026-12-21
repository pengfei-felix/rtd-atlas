---
title: Sorter / Stocker
description: 300mm 半导体晶圆厂 Sorter 与 Stocker 区域 CIM/RTD 实时派工档案：隐形交通枢纽定位、5 组 15 项专有派工功能谱系、协议级免倒片与分幅导航。
lab: sorter
---

# Sorter / Stocker 区派工档案

<div class="keyline" markdown>

**Sorter / Stocker 是全厂唯一按“多载具协同 + 空间库位 + 污染分区”做联合决策的隐形交通枢纽。** 它回答的不是“这批料上哪台工艺机”，而是“哪几盒 FOUP 何时同步到港、进哪个端口、放哪个槽位、空盒从哪补、能不能和别的料同区”；载具断供或端口死锁，工艺机台再空也只能停机干等。 <span class="badge badge--done">1.0</span>

</div>

> [!TIP] 前置工艺阅读
> 本分幅聚焦 **多 FOUP 同步与 Load Port 死锁防治、FOUP 空盒水位与 Stocker 分区联动、Dummy/Monitor/SAW 配片闭环与协议级源头免倒片**。如需系统了解 Sorter 六大作业模式（Split/Merge、Randomize、Notch/Flip、OCR/SEMI T7、配片回收、$\text{N}_2$ Purge）、端拾器物理边界、主流 300mm OEM 平台（RORZE/Hirata/Brooks/RECIF/Sinfonia/TDK/Kensington）与 Cu/Non-Cu 隔离机理，请先阅读独立工艺页 👉 **[Sorter 晶圆分选与载具流转工艺基础](../basics/sorter.md)**。

## 1 调度问题定位：为什么 Sorter 是全厂隐形交通枢纽

在 300mm 全自动晶圆厂中，常规工艺与量测站遵循“单盒 FOUP 原子进出”假设；而 Sorter 一举打破了这一假设，使每一次拆批（Split）、合批（Merge）、换盒与配片都成为**受有限 Load Port（2–4 口）、多载具异步 OHT 到达、分级空盒水位与刚性 Cu/Non-Cu 污染红线约束的强耦合协同调度问题**：

| 核心矛盾维度 | 关键量化反差 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **多 FOUP 协同 vs 有限端口** | 1 拆 2 需 3 盒同在位，3 合 1 需 4 盒同在位；主流 Sorter 仅 2–4 个 Load Port | 沿用单盒 FIFO 派工，4 个源盒占满 LP1–LP4 进入 `TRANSFER BLOCKED`，无空口降落空盒，触发**全机循环等待死锁** |
| **纯传输 vs 分选节拍断崖** | 纯传输标称 **300–550 WPH**，切入分选/OCR（对准 4–6.5 s）骤降至 **250 WPH**；拆 1–2 片时 E84/E87 装卸开销远超倒片 | 用单一最高 WPH 排程严重误判机时；大批连续占框会彻底堵死小批与先导片 |
| **载具子池断供与假性 Idle** | 按 `(Cu/Non-Cu × N₂/普通)` 切分独立载具池；跨区清洗耗时 **34 min**（DMS M300） | 空 FOUP 回流不及时导致工艺机台“有片无框”，报表显示设备 Idle，真瓶颈却在载具池 |
| **Cu/Non-Cu 与 $\text{N}_2$ 开盖红线** | 痕量铜扩散侵入 FEOL 即整批报废；预充氮 FOUP 开门瞬间即遭 FFU 潮湿气流卷吸返潮 | 污染等级绑错在 Lot 而非载具上，或无视 $\text{N}_2$ 气嘴与 $T_1\text{–}T_4$ 吹扫门限，直接酿成交叉污染 |
| **扩产硬件 vs 协议源头免倒片** | 独立 Sorter 每次作业均衍生多趟 OHT 搬运；**SEMI E94-1107** 重定向可直接削减 **12.5%** AMHS 搬运量 | 排队一高就盲目买机台，忽略机台端 `S16F11` 精益随机化与 E94 重定向的十倍杠杆 |

## 2 Sorter / Stocker 专有派工功能谱系（5 组 15 项）

厂商标准 RTD 清单在 Sorter / Stocker 区通常覆盖 8 项核心规则（Carrier Status Check、Loading Balance、大小批穿插、IDLE Time 优先、OHB Group 优先级、空目的机台兜底、Job Merge Seq、空 Carrier 调拨）。结合 300mm 先进 Fab 的防死锁、防污染与协议级源头消减实践，完整派工体系分为 **5 组 15 项**：

| 分组 | 条数 | 决策阶段 | 管什么 |
| :--- | :---: | :--- | :--- |
| [2.1 载具校验与端口防死锁](#deadlock) | 3 | P0 硬边界 | 源/目标载具与污染硬校验、E87 原子端口组预留与超时看门狗 |
| [2.2 空盒水位与 Stocker 分区](#carrierpool) | 4 | P1 资源补给 | 分级空盒 LWM/HWM 水位、OHB/Stocker 阶梯入库与空盒跨区调拨 |
| [2.3 路由分流与负载均衡](#balance) | 4 | P2 机台分配 | 独立 Sorter vs 集成 BWS 分流、Function 水位均衡、大小批穿插与 Idle 选机 |
| [2.4 高优抢占与 AMHS 协同](#preempt) | 2 | P2 急单加速 | E90 单片边界安全抢占 + RTD/MCS 同步提权、OHT ETA 到达对齐 |
| [2.5 协议级源头免倒片](#bypass) | 2 | P3 架构优化 | 机台端 `S16F11` 精益随机化与 SEMI E94-1107 `MtrlOutSpec` 重定向 |

### 2.1 载具校验与端口防死锁 {#deadlock}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Carrier Status & Contamination Check** | 校验 | 派工前同步校验 source/target lot 与 carrier 的三维状态（物理正常 × Cu/Non-Cu 与 $\text{N}_2$ 等级 × 位置可用），严禁跨级混装（厂商基线升级） | 杜绝“只看片不看框”导致无盒可装，及 Cu/Non-Cu 交叉污染硬事故 |
| **Atomic Port-Tuple Reservation & Bind** | 校验 | 基于 **SEMI E87** Load Port Reservation & Bind，仅当任务所需全部载具均已锁定且能一次性锁定整组端口时才放行，4-Port 机常设 1 个受保护空盒口 | 彻底破坏循环等待条件，根治多源盒占满端口引发的 Load Port 死锁 |
| **Deadlock Watchdog & NTB Eviction** | 接口 | 监控已到港 FOUP 的配对载具等待超时；超期即撤销 E87 访问并卸载至近机台缓存（NTB/OHB）或本 Bay Stocker | 防止跨 Bay OHT 拥堵导致单盒长时间占坑拖死整台 Sorter |

### 2.2 空盒水位与 Stocker 分区 {#carrierpool}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Tiered Empty Carrier LWM/HWM Control** | 策略 | 按 `(Cu/Non-Cu × N₂/普通)` 子池在 Sorter 邻近 Stocker/OHB 维护动态低/高水位（LWM/HWM），跌破 LWM 提前补盒、突破 HWM 及时外调 | 消除空盒断供引发的工艺机台假性 Idle，及空盒无处存放阻塞 Sorter 卸载 |
| **Empty Carrier Inter-Stocker Transfer** | 接口 | 支持空 FOUP / FOSB 在跨楼层、跨区域 Stocker 与自动清洗站（34 min 周期）之间自动调拨（厂商基线项） | 打通全厂空盒回流闭环，将清洗时长与产能纳入跨区均衡成本 |
| **OHB Group Priority Routing** | 策略 | 选定下一存储位置时严格按 `Dedicate OHB → Bay OHB → Default Stocker` 阶梯优选（厂商基线项） | 压缩下道工序的 OHT 取送距离与交接等待时间 |
| **No-Next-Tool Fallback Storage** | 策略 | 当 Lot 无明确下站目标机台时，按当前机台对应 Dedicate OHB → Bay OHB → Default Stocker 兜底入库（厂商基线项） | 防止完工载具无处安放而长期挂死在机台 Load Port 上 |

### 2.3 路由分流与负载均衡 {#balance}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Standalone vs. Stocker-Integrated / BWS Split** | 策略 | 将高频测试片拼盒、Dummy 回收、定期换盒路由至零 OHT 消耗的 **Stocker 集成 Sorter / BWS**；在线紧急 Split/Merge 路由至本 Bay 独立 Sorter | 避免高频辅助倒片把 OHT 闭环轨道堵死，同时平衡 Stocker Crane 负荷 |
| **Function Loading Balance** | 策略 | 统筹 Wafer Start、Wafer Out、Inline Transfer、Adhoc Transfer 各类 Function 对应的 Golden Tool 与机台水位（厂商基线项） | 防止大类任务挤爆少数 Sorter 而其余工位空转 |
| **Large / Small Lot Interleaving（大小批穿插）** | 策略 | High WIP 时将 Lot Size 与配方模式（纯换盒 vs OCR）纳入排序，执行大批与小批穿插上机，兼顾 **Job Merge Seq** 同任务联合 `jobPrep`（厂商基线项） | 避免连续大批长期占框饿死小批，减少同一 Sorter Job 被拆散反复占盒 |
| **Longest IDLE Time First** | 策略 | 机台群内优先派给当前 Idle 最长、其次未来最早 Idle 的机台，**严禁以 Load Port 利用率做 KPI**（厂商基线项） | 均衡机台磨损与周转弹性，规避 Goodhart's Law 诱发的过早占坑死锁 |

### 2.4 高优抢占与 AMHS 协同 {#preempt}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **E90 Wafer-Boundary Preempt & Dual-Boost** | 策略/接口 | Hot Lot / SAW 先导片抢占仅在 **SEMI E90 单片落槽边界**安全挂起低优 Job（或走专用快道端口），并实施 **RTD 与 MCS 同步提权** | 杜绝机械手中途急停碎片，根治“机台已停机让路、空 FOUP 却在低优 OHT 排队”的优先级反转 |
| **OHT ETA-Synchronized Dispatch** | 接口 | 结合 OHT 实时交通与 Stocker 检索耗时，先发远端/跨 Bay 载具、延后近端载具，使同组 FOUP 到达时间对齐 | 压缩异步到达导致的 Load Port 干等空耗（$T_{\text{sync\_wait}}$） |

### 2.5 协议级源头免倒片 {#bypass}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Tool-Side Lean Randomization (`S16F11`)** | 接口 | 通过 GEM300 `S16F11 // PRJobCreateEnh` 驱动工艺机台 EFEM 执行随机取放（模式 1–3），替代独立 Sorter 物理洗牌 | 以近乎零额外周期和零 Sorter 产能消耗消除工序相关性漂移 |
| **SEMI E94-1107 Redirection Mode** | 接口 | 将 Control Job 的 `MtrlOutSpec` 设为欠指定，提前释放源 FOUP 并在量测/工艺机台端动态合盒回收测试片套组 | 彻底免除测试片独立 Sorter 倒片，实测减少 **12.5%** 全厂 AMHS 搬运量 |

## 3 分幅导航与权威索引

- [01 · 载具池、污染分区与隐形交通枢纽调度](01-载具池与污染分区.md) — 多 FOUP 端口死锁防治、FOUP 载具池与 LWM/HWM 空盒补给、Cu/Non-Cu 隔离与 $\text{N}_2$ 吹扫 $T_1\text{–}T_4$ 联动、Dummy/Monitor/SAW 配片闭环（BWS 与 E94-1107）、8 寸可信度建模与四大实战踩坑点
- 工艺原理前置阅读：[Sorter 晶圆分选与载具流转工艺基础](../basics/sorter.md)
- 通用与跨区参考：[AMHS/MCS 联动](../topics/amhs-mcs-coupling.md) · [G3 资源与污染](../common/03-resource-contamination.md) · [指标体系](../method/metrics.md)
- 核心 SEMI 标准栈：**SEMI E47.1/M31**（FOUP/FOSB）、**E15.1/E57/E62/E63**（Load Port 接口）、**M12/M13/T7**（OCR 与二维刻号）、**E84**（光电并行交接与 TP1–TP6）、**E87**（载具状态机与端口预留绑定）、**E88**（Stocker SEM）、**E90**（单片基板追踪）、**E40/E94-1107**（过程/控制作业与重定向）、**E10/E116**（RAM 与 EPT 性能追踪）
