---
title: ECP 电化学镀铜、半批量空间 ALD 与 RTC 调度
description: TF 区域专题深度指南：ECP 多镀槽软降级与共享主镀液箱/CVS 整机联锁、安培小时寿命门控、TEL NT333 半批量空间 ALD（6/12 片 Mini-Batching）、真空串联集群驻留时间约束（RTC · Wu & Zhou ROPN 模型）及条件干洗节拍隐藏。
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm"
semi_standards:
  - "SEMI E10"
  - "SEMI E116"
  - "SEMI E157"
---

# ECP 电化学镀铜、半批量空间 ALD 与 RTC 调度

<div class="keyline" markdown>

**TF 区域除了常规单片 PVD/CVD，还包含三类极具辨识度的特殊调度难题：共享湿法镀液的 ECP、半批量转盘式空间 ALD、以及受严格驻留时间约束（RTC）保护的真空串联集群机台。** 忽视它们各自的物理边界，通用派工规则会在上线后立刻暴露出联锁停机、严重欠载与单腔故障死锁。 <span class="badge badge--done">3.0</span>

</div>

---

## 1 ECP 电化学镀铜派工：软降级、共享镀液联锁与安培小时门控

300 mm 电化学镀铜主力平台（如 **Lam SABRE / SABRE 3D**、**AMAT Raider** <span class="ev ev--b">B 原厂规格</span>）在结构上同时具备“并行”与“强共享耦合”双面特征：

### 1.1 多镀槽并行软降级 vs 共享主镀液箱 / CVS 滴定整机联锁
| 故障 / 维护对象 | 物理影响范围 | RTD 降级与派工策略 |
| :--- | :--- | :--- |
| **单个镀槽（Plating Cell）故障** | 仅损失 1 个并行槽位（如 8 槽掉 1 槽折损 ~12.5%） | **允许软降级续跑**：屏蔽故障槽，按在线槽数线性重算 WPH 与下游 Q-time 预计完工时间 |
| **集成清洗 / 边缘刻蚀（SRD / Bevel）单模块故障** | 若无备份模块，阻碍全部晶圆干出 | 校验备份模块连通性；无冗余时触发整机 `Tool_Hold` |
| **共享主镀液箱 / 在线 CVS 滴定系统异常** | 抑制剂（PEG+$\text{Cl}^-$）、加速剂（SPS）或整平剂失衡，**波及接入该镀液箱的全部镀槽** | **强制整机联锁停机（Hard Tool Hold）**：严禁向受影响镀液系派发任何正式产品，防止整批沟槽/TSV 产生不可逆空洞 |

### 1.2 安培小时（Ah）寿命门控与法拉第驻留锁定
- **严禁按片数管理镀液与阳极寿命**：大马士革薄铜与 TSV/RDL 厚铜单次电镀电荷量可相差一个数量级。ECP 耗材（阳极、添加剂补充周期、过滤芯）必须以累计 **安培小时（Ampere-Hour, Ah）** 作为主计数器；
- **批前 Ah 残余寿命校验**：按法拉第定律与目标厚度预估本批所需电荷量（$Q_{\text{lot}} = I \cdot t_{\text{total}}$），确认剩余 Ah 寿命足以完整承接该批再放行，防止批中途触发强制补液或 CVS 校准中断；
- **跨区窗口耦合**：ECP 入口紧接 `PVD Cu Seed`（防种子氧化空洞），出口紧接 `低温退火 → Cu-CMP`（防铜室温自退火导致约 50% 级 CMP 去除率跳变），必须在投片前联合核验上下游缓冲与退火槽可用性。

---

## 2 半批量空间 ALD（Mini-Batching）：以 TEL NT333 为例

传统时间序列单腔 ALD（0.5–2 Å/cycle）长膜极慢，**空间 ALD（Spatial ALD）**通过气幕隔离实现前驱体与反应物在空间上连续分区沉积。其中 **TEL NT333** 采用**半批量转盘架构（每腔 6 片 × 2 腔 = 12 片同步沉积）** <span class="ev ev--b">B 原厂规格</span>，在派工层引入了类似炉管却节奏更短的 **Mini-Batching（小批量组批）** 权衡：

1. **组批等待 vs 槽位利用率**：
   - 标准 25 片 FOUP 无法被 6 或 12 整除（如 12 × 2 = 24 片余 1 片尾数），RTD 必须决定“为 1–2 片尾数开一次半空转盘”还是“等待下一盒同配方批次凑满（6 或 12 的整数倍）”；
   - **最大等待时间上限（Max Batch Wait Time）**：与 DIFF 立式炉管（动辄等数小时）不同，空间 ALD 往往位于 `Wet → ALD` 等较紧 Q-time 链路中，等待上限须受上游最紧批次的剩余宽裕度（Slack）硬截断，一旦触线即刻补 Dummy 片发车。
2. **专用性与气幕隔离约束**：空间气幕对前驱体交叉反应极其敏感，不同金属有机源或化学体系难以高频切换，通常保持高度专机专用，派工以同配方连续小批量组批为主。

---

## 3 真空串联集群驻留时间约束（RTC · Wu & Zhou ROPN 模型）

在双级/多级真空串联集群机台（如 AMAT Endura、集成 PVD/ALD 金属栅平台）中，晶圆完成某一步高温或敏感工艺后，**允许停留在反应腔内的最大额外等待时间（Residence Time Constraint, RTC）**极其严苛。若机械手忙于服务其他腔室而未能及时取片，滞留晶圆将遭受过烘、界面再氧化或应力劣化。

### 3.1 资源定向 Petri 网（ROPN）调度启示 <span class="ev ev--a">A 文献/SEMI</span>
在集群机台调度经典理论中，**Wu & Zhou（资源定向 Petri 网，Resource-Oriented Petri Net, ROPN）** 模型系统刻画了“多工艺腔 + 单/双臂机械手 + Load Lock”的节拍循环与防死锁边界：
- **稳态周期策略（Cyclic Scheduling）**：通过调整机械手服务顺序（如 Backward / Swap Sequence）精确计算稳态基本周期 $FP$，确保每一片晶圆在各腔室的实际滞留时长始终落在 $[t_{\min},\; t_{\max}^{\text{RTC}}]$ 可行区间内；
- **单腔故障过渡态防死锁（Transient-State Deadlock Avoidance）**：当串联集群在稳态运行途中突发某一工艺腔故障宕机时，**严禁直接按新的降级周期继续往 Load Lock 进片**。在腔内仍驻留有在制品（Wafer-in-Chamber）的过渡态中，RTD/EAP 必须协同执行三步保护：
  1. **入口立即暂停放新片（Freeze Entry）**，避免将故障腔上游缓冲区填满引发循环等待死锁；
  2. **排空受阻在途片（Controlled Drain）**，优先调度机械手将高 RTC 敏感度在途片安全转移至 Cooling/Load Lock；
  3. **确认安全态后切换降级拓扑矩阵**，重新启动兼容路径与降级节拍（WPH 重算）。

---

## 4 条件干洗节拍隐藏（Condition-Based Clean Hiding）

对于带独立反应腔的多腔集群（如 ASM XP8 8 独立腔、AMAT Centura 4 腔），单个反应腔达到累计膜厚阈值后触发 **15–30 分钟 $\text{NF}_3$ RPS 原位干洗 + ~200 nm 润腔预涂**。若整机同步停下来等单个腔洗完，可用率损失极大。

**条件干洗节拍隐藏策略**依托两项机制把清洗时间“藏”进正常运行间隙：
1. **错峰触发阈值**：同机台多腔人为错开累计膜厚上限相位差（例如腔间留出 10%–15% 膜厚阶梯），避免 4 个或 8 个腔在同一小时内集体触顶干洗；
2. **并行腔掩蔽执行**：当单腔进入干洗 + 润腔时，机械手继续服务其余健康并行腔维持生产流；若处于换批或机械手空闲槽位，优先推进临近阈值的腔室提前执行机会主义干洗（Opportunistic Clean），将可预见的停顿消化在低负荷时段。

---

相关：[TF 薄膜区派工档案](index.md) · [Cluster 拓扑降级、Dedication 与靶材寿命](01-dedication与靶材.md) · [膜厚 R2R/VM 闭环、跨区 Q-time 与返工治理](02-膜厚反馈与返工.md) · [TF KPI 与文献索引](04-KPI与文献索引.md) · [Thin Film 薄膜沉积工艺基础](../basics/tf.md) · [CMP 研磨区派工档案](../cmp/index.md)
