---
title: 系统架构与接口
---

# 系统架构与接口

<div class="keyline" markdown>

**RTD 的准确性由状态源决定。** 算法再好，如果 MES、EAP、AMHS、YMS、SPC 的状态延迟或冲突，派工结果就是纸面可行、现场不可执行。

</div>

## 12 寸 Fab CIM 全栈分层架构

在 300mm 全自动化晶圆厂中，RTD 处于计划层与物理执行层的实时耦合枢纽。各系统权责清晰、通过事件总线与标准协议严密咬合：

```text
┌──────────────────────────────────────────────────────────────────────┐
│ 企业/厂级计划层  ERP / APS（周/日级：订单交期、投料阀门、WIP 目标、日产出）     │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ 目标下发 / 产能与执行偏差回灌
┌───────────────────────────────▼──────────────────────────────────────┐
│ 区域/全厂排程层  RTS / FWS（分钟级滚动：5–10 min 甘特图、全局优先级指导）       │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ 动态优先级 / 瓶颈预约 / 偏差覆盖回传
┌───────────────────────────────▼──────────────────────────────────────┐
│ 实时执行决策层  RTD 引擎（毫秒–亚秒级事件驱动：Tool-to-Lot / Lot-to-Tool）    │
│   ▲ 横向实时校验：FDC（腔室漂移/锁机）· APC（工艺前馈/试跑）· RMS（光罩）· YMS/SPC │
└──────┬────────────────────────┬───────────────────────┬──────────────┘
       │ Dispatch 指令 / Reason │ 提前派单 / 搬运锁     │ 状态与作业闭环
┌──────▼──────┐          ┌──────▼──────────┐     ┌──────▼──────────────┐
│     MES     │◀────────▶│   MCS / AMHS    │     │         EAP         │
│唯一权威数据源 │          │ OHT 天车/Stocker│     │  SECS/GEM·GEM300    │
│Lot/Route/Q-T│          │ FOUP/Pod 搬运   │     │ 设备/腔室/Load Port │
└─────────────┘          └─────────────────┘     └─────────────────────┘
```

### 典型系统边界与数据流向

```text
APS / RTS ──目标、预约、WIP cap──▶ RTD
MES ───────Lot、Route、Hold、Q-time──▶ RTD
EAP ───────Tool / Chamber / Alarm / PM──▶ RTD
AMHS/MCS ──FOUP、Stocker、Move、ETA──▶ RTD
YMS/SPC/FDC ──质量风险、OOC、限制──▶ RTD
RTD ───────Dispatch recommendation / reason──▶ MES / Operator
RTD ───────Move request / pre-position──▶ AMHS/MCS
RTD ───────Decision log / capacity feedback──▶ APS / Data Platform
```

- **MES（System of Record）**：全厂唯一数据权威源，维护 Lot 工艺路线（Route）、配方（Recipe）、Hold 状态与 Q-Time 基准。
- **EAP（Equipment Automation Program）**：基于 SEMI SECS/GEM 与 GEM300 直接控制设备执行 Process Job 与 Control Job，第一时间上报机台与腔室状态变化。
- **MCS / AMHS**：驱动 OHT 空中天车、Stocker 存储柜、机台侧边缓存位（Side Transfer Buffer / Tool Station Buffer）及轨道下方暂存位（UTS）完成 FOUP 与 Reticle Pod 搬运。
- **RTD 双模式触发与提前派单（Pre-dispatching）**：
  - **What's Next（Tool-to-Lot）**：机台 Load Port 卸载完成或发出接近完工信号时触发，从候补 WIP 中挑选综合得分最高的 Lot；
  - **Where's Next（Lot-to-Tool）**：Lot 完成上站 Track-out 时触发，结合下游多台并行机台的负载、良率资质与 OHT 实时搬运距离指派最优去向；
  - **JIT 提前派单**：针对跨区（Interbay）OHT 搬运耗时显著的场景，RTD 监听机台即将完工事件，提前相当于搬运 ETA 的时间窗向 MCS 下发调车指令，使下一盒 FOUP 准点到达 Load Port 或侧边缓存，消除机台物流饥饿。

## 谁是状态源

| 状态 | 主源 | RTD 用途 | 风险 |
|---|---|---|---|
| Lot 当前工步 | MES | 候选集构建 | route 状态延迟会误派 |
| Hold / Release | MES / 工程系统 | 硬过滤 | hold 未同步会造成违规推荐 |
| Tool 状态 | EAP / MES | 可用性判断 | MES 状态滞后于 EAP |
| Chamber 状态 | EAP / FDC / 工程表 | chamber 级派工 | 只接 tool 状态会失真 |
| Q-time 窗口 | MES / RTD 计算 | 风险升权 / 限流 | 窗口起点定义不统一 |
| FOUP 位置 | AMHS/MCS | 搬送可行性 | stocker/port 状态不一致 |
| Reticle / Pod | RMS / AMHS / MES | Litho 资源同步 | 位置、锁定、搬送状态割裂 |
| SPC/FDC 风险 | SPC/FDC/YMS | 质量硬过滤 | 反馈滞后导致风险批继续跑 |
| 计划目标 | APS/RTS | 派工权重和预约 | 计划过期仍被执行 |

## 接口延迟分级

| 数据 | 建议延迟等级 | 说明 |
|---|---|---|
| Tool / chamber down | 秒级 | 延迟会直接造成不可执行派工 |
| Lot track-in/out | 秒到分钟级 | 决定队列和 Q-time 起点 |
| AMHS ETA | 分钟级滚动 | ETA 变化要能触发重算 |
| SPC/FDC inhibit | 秒到分钟级 | 质量硬约束，宁可保守 |
| APS target | 小时 / 班次级 | 不需要秒级，但要有版本和有效期 |
| 指标汇总 | 班次 / 日级 | 用于复盘，不用于单次派工 |

## 事件驱动亚秒级派工引擎内部流水线

为满足 12 寸产线高峰期每秒数百至上千次状态事件下的亚秒级（P99 ≤ 500ms）决策响应，工业级 RTD 引擎采用**无盘化内存状态镜像 + 异步求解桥接**的流水线架构：

```text
[EAP / MES / MCS / FDC 实时事件流]
          │
          ▼  (1) Event Bus：高吞吐消息总线（去重、保序、背压与防抖聚合）   ~5–20 ms
          ▼  (2) In-Memory State Cache：全域内存状态镜像 + 细粒度资源锁      ~1–5 ms
          ▼  (3) Candidate Generator & Hard Filter：资格/Hold/腔室/光罩剪枝  ~10–30 ms
          ▼  (4) Rule Engine：三级漏斗（分层分级排序 + 多因子复合打分）      ~20–80 ms
          ├──▶ [异步] Solver Bridge：对接 RTS/CP/MILP 滚动窗口，消费预计算指导
          │           （若求解超时/无解/状态漂移，立即降级至 Fallback Rule）
          ▼  (5) Action Dispatcher & Lock Manager：下发 MES/MCS 指令与资源锁 ~10–30 ms
          ▼  (6) Explanation Builder & Decision Logger：异步落盘 Why-Not 快照
```

### RTD 决策服务核心模块职责

| 模块 | 职责 |
|---|---|
| Event Bus | 订阅 MES/EAP/AMHS/FDC/APC 事件，执行幂等去重、分区保序与抖动合并 |
| State Builder / In-Memory Cache | 维护 Lot、Tool/Chamber、FOUP、Reticle、Q-Time 的内存一致视图，消除高频查库瓶颈 |
| Candidate Generator | 按区域、工步、设备能力生成候选 Lot / Resource 集合 |
| Hard Filter | 过滤 hold、qualification、contamination、chamber inhibit、dedication 与缺失光罩 |
| Scoring / Rule Engine | 执行 P0–P4 分层仲裁，计算 Q-time、priority、setup、downstream、AMHS 等复合分数 |
| Solver Bridge / Optimizer Adapter | 异步对接局部 CP/MILP/CP-SAT 或 RTS 滚动排程结果，做现场实时校验与偏移修正 |
| Fallback Rule | 求解失败、超时或状态缺失时无感兜底，严禁机台空等 |
| Explanation Builder | 输出过滤原因、各优先级项得分拆解、最终 reason code（支撑 Why-Not 诊断） |
| Decision Logger | 异步写入决策、候选集、状态版本、规则版本，供回放与合规审计 |

## SEMI 300mm 核心标准接口矩阵

12 寸全自动产线的 RTD 并非通过非标私有表拼接，而是深度依托 SEMI GEM300 与 AMHS 标准协议体系获取毫秒级状态与执行闭环：

| SEMI 标准 | 标准名称 | 在 RTD 架构中的核心作用 | 关键交互对象与信号 |
|---|---|---|---|
| **SEMI E88** | AMHS Stocker Controller（AMHS-SEM） | 管控 Stocker 存/取盒队列与端口拥堵，支撑 RTD 判断在库 FOUP 出库耗时与缓存余量 | RTD ↔ MCS/Stocker（库存状态、出库 ETA） |
| **SEMI E90** | Substrate Tracking（单晶圆追踪） | 精准追踪 FOUP 内每一片晶圆在各工艺腔室的轨迹与驻留时长，支撑 Cluster Tool 腔室级派工与片级 RTC 校验 | EAP → MES/RTD（单片进出腔室事件、子批次状态） |
| **SEMI E94** | Control Job Management（控制作业管理） | 管理载具（FOUP）到设备执行的控制作业队列与启动/暂停/中止生命周期，是 RTD 派工指令落地到机台排队的执行载体 | MES/RTD → EAP（Control Job 创建、排队与优先级调整） |
| **SEMI E40** | Process Job Management（工艺作业管理） | 定义单片或整批晶圆对应的具体工艺配方（Recipe）与腔室执行参数，配合 E94 完成作业闭环 | MES/EAP（Process Job 状态与配方校验） |
| **SEMI E87** | Carrier Management（载具管理 CMS） | 上报 Load Port 载具到位、绑定、夹紧、卸载及即将完工事件，是 RTD 触发 What's Next 与 Pre-dispatch 的核心事件源 | EAP → MES/RTD（Load Port 状态、Carrier Ready/Unload） |
| **SEMI E82 / E84** | IBSEM（工程间/内 AMHS）& 载具移载并行 I/O | 规范跨 Bay/Bay 内 OHT 搬运指令与天车到机台 Load Port 的交握时序 | RTD → MCS/AMHS（搬运请求、搬运异常与交握完成） |
| **SEMI E10 / E79 / E116** | RAM 状态 / OEE / 设备性能追踪（EPT） | 统一定义机台可用/宕机/工程/待机状态与阻塞/饥饿根因，为 RTD 过滤不可用设备及复盘白空间提供标准口径 | EAP → MES/RTD/数据平台（Equipment State、EPT 阻塞事件） |
| **EDA / Interface A** | 高速设备数据采集 | 毫秒级透传腔室传感器与 FDC 特征流，支撑 RTD 实时拦截漂移腔室与预测性维护（PHM）联动 | Equipment → FDC/APC → RTD |

## 状态冲突处理

| 冲突 | 推荐处理 |
|---|---|
| MES 显示 available，EAP 显示 down | 以 EAP 设备实时状态为准，MES 状态标记滞后 |
| AMHS 显示 FOUP 在途，MES 显示仍在 stocker | 以 AMHS 位置和 ETA 为准，禁止重复搬送 |
| SPC 已 inhibit，MES hold 未下发 | 以质量风险为硬约束，生成待同步告警 |
| APS 预约资源，RTD 发现资源不可用 | RTD 覆盖并回传 `RESOURCE_NOT_READY` |
| 工程表限制与系统资格冲突 | 保守过滤，要求数据治理闭环 |

RTD 不能在冲突状态下静默选择一个来源。每次冲突都应有来源、时间戳和处理结果。

## Giga-Fab 高并发分片锁、背压防雪崩与 MCS 事务补偿

12 寸 Giga-Fab（1,000+ 机台、数千并发 Lot）在高峰期与异常恢复期面临三大分布式工程深水区：

### 1. 分片锁与防死锁（Lease & Deadlock Prevention）
- **区域/机台群分片**：按 `area + tool_group` 做内存分片（Area-Sharded），确保同一机台与 Load Port 的派工串行化；
- **跨资源锁定全序化**：当派工同时锁定 `Tool + LoadPort + Reticle + Carrier` 时，**强制按资源类型全序（字典序 `type:id`）加锁**，从数学上消除循环等待死锁；
- **租约自动失效（TTL Lease）**：所有预锁携带 `lease_expire_at`（如搬运 ETA + 安全裕度），超时未收到 MCS/EAP 确认即自动释放，防止僵尸锁饿死机台。

### 2. 断网恢复事件风暴背压与防雪崩（Backpressure）
当 MES/EAP/MCS 网络闪断后恢复时，积压的数万条状态事件会瞬间涌入 RTD，极易击穿内存计算或触发无意义的重复派工：
- **Coalescing（最新态合并）**：对同一实体的高频状态事件（如同一机台 5 秒内的连续心跳/进度）仅保留最新版本，跳过中间过时态；
- **优先级队列与背压限流**：`TOOL_DOWN` / `HOLD` / `QTIME_CRITICAL` 走高优通道，`KPI/进度更新` 走低优缓冲；积压超过阈值时暂停非紧急 `PRE_POSITION` 预搬计算；
- **重连全量对账闸门（Reconciliation Gate）**：恢复期先冻结外发派工指令，与 MES/MCS 完成快照差异比对后再按机台群灰度放开。

### 3. MCS 拒单事务补偿（Saga）与主备状态对账
RTD 下发搬运或预留后，MCS 可能因 OHT 轨道满、Stocker 端口忙或载具状态冲突拒单（NACK）：
- **显式补偿动作**：立刻执行 `rollback_policy`——释放 RTD 侧 `Tool/Reticle` 锁 → 标记该 Lot/路径短期退避（Backoff TTL）→ 触发同机台下一候选重新决策，杜绝“死循环重发同一条被拒单”；
- **定期主备状态对账（Active-Standby Reconciliation）**：每隔固定周期对 MES（账面 Lot/Hold）、EAP（物理机台/腔室）、MCS（在途载具位置）做三方哈希校验，差异率超阈自动告警并降级保守过滤。

### 4. SEMI E120–E134（EDA / Interface A）与 SEMI E187 网络安全边界
- **SEMI E120–E134（CEM / E125 设备元数据 / E132 认证授权 / E134 数据收集计划）** <span class="ev ev--a">A 文献/SEMI</span>：RTD 通过受控的只读订阅接入 FDC/EDA 特征流，严禁绕过 EAP 直接向机台发控制指令；
- **SEMI E187 网络安全基线** <span class="ev ev--a">A 文献/SEMI</span>：Fab OT 控机网（EAP/Equipment）与 IT/RTD 分析网之间须强制部署 DMZ/单向网关、最小权限账号、签名校验与审计日志，确保即使 RTD/AI 模块遭入侵或异常，也无法越权破坏机台安全互锁。

## 三大商业架构机理拆解 <span class="ev ev--b">B 原厂规格</span>

| 架构范式 | 代表厂商 | 核心机理与工程取舍 |
|---|---|---|
| **规则引擎 + 同构高速仿真** | Applied Materials（APF RTD + AutoSched AP） | 生产 RTD 与离线 DES 仿真**共享同一套规则库与报表定义**，消除“仿真写一套、上线写另一套”的保真度鸿沟；以成熟 L2/L3 规则打底，支持 Python ML 扩展 |
| **Scope × Magnitude 灰度接管** | Flexciton（FWS + TS） | 以 `Scope`（接管哪几台机/哪些层）× `Magnitude`（允许 MILP 覆盖原规则的幅度/时间窗）二维旋钮实现受控灰度接管，大幅降低工程师对黑盒优化的抵触 |
| **实时数字孪生 + Subfab 节能** | INFICON（FPS DT / Scheduler） | 以实时工厂数字孪生为数据中枢解耦底层 MES，统一驱动多区协同排程，并延伸至真空泵/尾气处理（Subfab）按工艺空闲状态降功率节能 |

## 高可用主备切换与容灾设计（HA Active-Standby Failover）

12 寸量产厂要求 7×24 小时连续运行（国际头部方案如 IBM SiView 实绩可达 1,300+ 天无中断），RTD 宕机或状态脑裂会直接造成全厂机台饥饿或 OHT 拥堵死锁。高可用架构必须落实四道防线：

1. **主备热备与防脑裂隔离（Active-Standby + Fencing）**
   - 推荐 **Active-Standby（热备）** 或按工艺区（Area-Sharded）分片双活，严禁同一机台群同时被两个活跃实例并发派工；
   - 主备节点通过分布式租约（Lease / Raft / ZooKeeper）维持心跳；发生主节点失联时，必须通过 Fencing Token 吊销旧主写回权限，杜绝网络分区恢复后旧主发出延迟脏指令导致「双车抢一盒 FOUP」。
2. **内存状态快照与事件重放（Snapshot + Event Replay）**
   - 备节点实时消费同一份 Event Bus 事件流，在内存中保持准实时状态镜像（Warm Standby）；
   - 配合周期性内存快照与消息队列位点（Offset）追踪，主备切换时可在 **5–15 秒（RTO）** 内完成增量事件重放与锁状态对齐，实现派工状态零丢失（RPO = 0）。
3. **同步保真度审计（Synchronization Fidelity Audit）**
   - 针对部分老旧机台或网络抖动导致的漏报、错报事件，内置数据质量看门狗：监测心跳超时、状态反转异常（如未 Track-in 直接 Track-out）与长期卡死锁；
   - 一旦判定某数据源不可靠，自动将其标记为「Degraded」，切换至代理估计或保守硬过滤，并向中控室告警触发人工核查。
4. **四级渐进式降级链路**

| 降级层级 | 触发条件 | 系统行为 | 恢复策略 |
|---|---|---|---|
| **L0 正常态** | 全链路健康 | RTS 全局指导 + RTD 亚秒级实时决策 + AMHS 自动联动 | — |
| **L1 求解器降级** | RTS/CP 求解超时或不可行 | 自动切回本地复合规则引擎（Fallback Rule），记录 `FALLBACK_SOLVER` | 下一滚动周期健康检查通过后自动恢复 |
| **L2 旁路数据源降级** | FDC/APC/AMHS ETA 接口超时 | 对受影响机台采用保守过滤或静态默认搬运耗时，不阻塞主链路 | 接口延迟恢复至阈值内自动回切 |
| **L3 人工接管态** | RTD 主备集群全不可用或 MES 严重失步 | 停止自动向 MCS 发车，MES 切换至静态队列展示与人工派工模式 | 集群重建完成并通过全量状态对账（Reconciliation）后灰度切回 |

## 写回与回滚

RTD 输出不应该只是一条“推荐”。至少包括：

| 字段 | 说明 |
|---|---|
| decision_id | 唯一决策 ID |
| selected_lot / tool / resource | 推荐对象 |
| valid_until | 推荐有效期，过期需重算 |
| reason_code | 主原因 |
| filter_summary | 被过滤候选及原因 |
| required_moves | 需要 AMHS 执行的搬送 |
| lock_scope | 锁定哪些资源，锁多久 |
| rollback_policy | 失败时释放哪些锁、重算哪些队列 |

常见失败场景：资源锁定后 AMHS 搬送失败、Lot 被 hold、设备突发 down、下游突然不可接。每个场景都要能释放锁并重算。

## 人工 Override

人工改派不是系统失败，而是重要训练信号。

| 字段 | 用途 |
|---|---|
| original_decision_id | 找到被覆盖的系统推荐 |
| override_actor | 操作来源，区分工程、生产、设备 |
| override_reason | 标准原因码，不写自由文本为主 |
| actual_dispatch | 实际执行结果 |
| post_result | 后续是否成功、是否出问题 |

人工 override 长期集中在某类原因，说明规则、数据源或接口边界需要修。

## 架构落地顺序

1. 先统一状态视图：Lot、Tool/Chamber、Resource、Q-time、AMHS 位置。
2. 再做硬过滤：把不可违反的约束系统化。
3. 然后接派工解释日志：没有日志不要谈优化。
4. 再接 AMHS pre-position 和资源锁定。
5. 最后接局部求解器和仿真回放闭环。

---

相关：[数据模型](data-model.md) · [APS / RTS / RTD 闭环](aps-rts-rtd-loop.md) · [AMHS/MCS 联动](../topics/amhs-mcs-coupling.md)
