---
title: CMP 研磨
description: 半导体晶圆厂化学机械抛光（CMP）区域 CIM/RTD 实时派工档案：四重核心调度矛盾、耗材/R2R/降级/污染隔离专有派工功能谱系、五维运营 KPI 速查表与分幅导航。
doc_type: "zone_overview"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm"
semi_standards:
  - "SEMI E10"
  - "SEMI E79"
  - "SEMI E116"
  - "SEMI C98"
lab: cmp
---

# CMP 研磨区派工档案

<div class="keyline" markdown>

**CMP 是晶圆厂派工决策与工艺控制、耗材寿命耦合最深的制造区。** 同一台机、同一个 Recipe，在不同 Pad/Conditioner 龄期、不同抛光头 $C_{pk}$ 与不同 R2R 量测反馈新鲜度下，实际去除率与良率风险截然不同；只看机台 `UP/IDLE` 状态派工，等于主动把过抛报废与停机黑洞排进队列。 <span class="badge badge--done">3.0</span>

</div>

> [!TIP] 前置工艺阅读
> 本分幅聚焦 **CIM/RTD 调度建模、多耗材耦合排程、R2R/APC 闭环、降级模式路由与污染/Q-time 防呆**。如需系统了解 STI/ILD/W/Cu/RMG 工艺层差异、Preston 方程与 Dishing/Erosion 机理、AMAT Reflexion vs Ebara F-REX 多盘架构及耗材退化物理，请先阅读独立工艺页 👉 **[CMP 化学机械抛光工艺基础](../basics/cmp.md)**。

## 1 调度问题定位：为什么 CMP 是 RTD 最易“失灵”的高变异性区

在运筹优化与工业 CIM 建模中，CMP 区域被定义为：**带多耗材异步退化、严格化学隔离切分、模块级降级拓扑（Cluster Tool Degraded Mode）、闲置超时暖机惩罚与 R2R 反馈联锁的复合集群机台调度问题**。

| 核心矛盾维度 | 关键量化反差与物理根因 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **多耗材寿命异步错配** | Pad（200–3,000 片）、背膜（500–1,500 片）、膜片（500–2,000 片）、修整盘（1,500–3,000 片）各走各的计数器；换垫复机耗时 **4–12 小时** + **5–20 片 Dummy** <span class="ev ev--b">B 原厂规格</span> <span class="ev ev--c">C 案例/估算</span> | 单一计数器到限即停造成高频碎片化宕机；残余寿命不足整批硬派产生“同批跨新旧垫（Split-Pad Lot）”片间突变 |
| **污染隔离撕裂机台池** | Cu/Non-Cu、$\text{Fe}^{3+}$、强酸/强碱与 $\text{CeO}_2/\text{Al}_2\text{O}_3/\text{SiO}_2$ 绝对隔离，将数十台 CMP 切分为十余个 **2–4 台微型专机群** <span class="ev ev--a">A 文献/SEMI</span> | 丧失排队论**变异池化效应**，单台换垫/故障即抽走 25%–50% 产能，负荷过 85% 迅速跃入 X-Factor 曲棍球棒飙升区 |
| **单盘/单头降级黑洞** | 膜片微漏、保持环磨损或修整臂故障频发；串联 3 盘机（如 Reflexion LK）任一专用盘宕机断路径，双模块/减头令有效 WPH 骤降 **25%–50%** <span class="ev ev--b">B 原厂规格</span> | RTD 按满配 WPH 派工导致队列严重积压；残余低 $C_{pk}$ 抛光头承接关键层引发良率偏移 |
| **闲置超时与暖机损耗** | 闲置超临界窗口（典型 **~15 min**）引发垫面降温与残浆结晶，触发首片漂移，被迫消耗 **5–10 片 Dummy** 暖机润垫 <span class="ev ev--d">D 厂内标定</span> | 低 WIP 时搞“雨露均沾”负载均衡，导致全群机台轮流触发 Idle Timeout，白烧高价浆料与硅片 |
| **非对称质量损失与 R2R 断层** | 欠抛可补抛返工（占全厂周期 **3%–7%**），**过抛击穿即不可逆报废**；上游 ECP 自退火致去除率跳变约 **50%** <span class="ev ev--a">A 文献/SEMI</span> | R2R 反馈过期或量测站堵车形成断层，按旧参数盲跑或异常检出滞后，数小时内波及上百片晶圆 |

---

## 2 CMP 专有派工功能谱系（4 组 14 项）

厂商标准 RTD 基线在 CMP 区往往仅包含 `CMP R2R Check`、`Pad Lift Time Check` 与 `小 Lot 尺寸控制` 3 项最小功能。而在真实 300mm 先进产线中，一套完整的 CMP 派工引擎需按决策流水线覆盖 **4 组 14 项专有功能**（类型口径与通用层一致：**校验**改可派性、**约束**改候选集、**策略**改排序、**接口**传状态与闭环）：

| 分组 | 条数 | 决策阶段 | 管什么 |
| :--- | :---: | :--- | :--- |
| [2.1 污染隔离与能力准入](#qual) | 3 | **Stage 1** · 准入硬过滤 | Cu/Non-Cu 绝对红线、浆料/清洗化学隔离与模块级可用路径 |
| [2.2 耗材耦合与 R2R 护栏](#consumable) | 4 | **Stage 2** · 运行护栏 | Pad/Conditioner/Ring 残余寿命校验、R2R 反馈新鲜度与换垫验证门控 |
| [2.3 连续流、降级与窗口策略](#opt) | 5 | **Stage 3** · 排序与路由 | 防闲置超时拉动、降级 $C_{pk}$ 分级路由、PM 错峰与 Post-CMP Q-time 门控 |
| [2.4 EAP / FDC / APC 实时闭环](#exec) | 2 | **Stage 4** · 实时反馈 | SEMI E116 模块状态同步、Hybrid APC/VM 与异常自动锁机 |

### 2.1 污染隔离与能力准入 {#qual}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Cu / Non-Cu & Slurry Hard Block** | 校验 | 机台、FOUP 载具与 SDS 管路按 Cu / W / Oxide / $\text{CeO}_2$ 绝对硬隔离，严禁任何软打分覆写 | 杜绝铜或 $\text{Fe}^{3+}$ 交叉污染导致的整线停机与晶体管漏电报废 |
| **Platen / Head Path Qualification** | 约束 | 校验多步串联配方所需全部 Platen、EPD 传感器（涡流/光学）及联机清洗模块均在线认证 | 防止 3 步 Cu 配方被误派至 P2 宕机的“假可用”机台 |
| **Same-Family Cross-Qual Pool** | 约束 | 在无跨金属污染的同化学族内建立“主用池 + 溢出备份池”认证矩阵，缓解微型机台群死锁 | 降低 2–4 台小机台群因单机 PM/故障引发的瞬时瓶颈冲击 |

### 2.2 耗材耦合与 R2R 护栏 {#consumable}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Multi-Consumable Life Check** | 约束 | 联合校验 Pad、Conditioner、Retaining Ring、Membrane、PVA 滚刷与 POU 过滤器残余寿命（区分串联/并行分摊；升级自 `Pad Lift Time Check`） | 防止任一耗材在加工中途触顶停机，杜绝 Split-Pad Lot 突变 |
| **Remaining-Life Lot Sizing** | 策略 | 残余寿命小于标准 25 片整批时关闭整 Lot 匹配，精准抓取尾数批/拆批吃干余量；常态避免连续小批切碎节拍（升级自 `设定 Lot Size`） | 兼顾耗材寿命榨取率与机台稳态节拍 |
| **CMP R2R Feedback & Reset Check** | 校验 | 检查 APC R2R 线程锁定状态、反馈新鲜度与换垫选择性重置（Partial Reset）验证状态，支持低产产品 PB-dEWMA / ODOB 状态继承 | 防止反馈断层或换垫后套用旧磨损参数导致首批正片过抛报废 |
| **Pad Segment Quality Gating** | 约束 | 按 `Break-In / Stable / Warning / EOL` 四段动态限定工艺层权限，Warning 段禁派关键层（RMG / 底层 Cu / STI） | 把最稳的垫龄窗口留给最敏感的器件层，用调度换良率 |

### 2.3 连续流、降级与窗口策略 {#opt}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **CBM Bundled PM & Fleet Staggering** | 策略 | 依托 FDC 存活预警打包更换同机临期耗材；在机台群级微调派工权重拉开各机台换垫相位差 | 削减 ~30% 非必要 PM 与 4–12 h 重复复机损失，严防同群两机同班换垫 |
| **Degraded-Mode & $C_{pk}$ Routing** | 策略 | 降级机台乘以 `Slow-down Factor` 重算 ECT；按实时 $C_{pk}$ 将急批/关键层导流至满配机，常规层导流至降级机并限制长批独占 | 维持局部故障下的产出连续性，同时防止低 $C_{pk}$ 抛光头伤良率 |
| **Idle-Timeout Pull-Forward & Clustering** | 策略 | 植入闲置超时（~15 min）倒计时急迫权重执行背靠背拉动；低 WIP 时切“集中连跑 + 主动休眠”替代雨露均沾 | 显著压低 Dummy Ratio 与高价浆料浪费，消除 First-Wafer Effect |
| **Post-CMP Q-time Start Gating** | 校验/策略 | Cu-CMP 上机前校验下游 CVD Cap 预测窗口与量测站余量；带紧 Q-time 标签批次在量测站享最高抢占权 | 消除“洗完即堵车”与“量测站黑洞”，防控裸铜氧化与晶须 |
| **Same-Recipe Campaign & Re-Polish Routing** | 策略 | 同配方连跑聚合压低 30 min–4 h 换型损失；欠抛 Re-Polish 批次定向派往低 MRR、高精度 EPD 稳定专机 | 将换型损失由 ~10% 压至 3%–4%，防止补抛返工演变为二次过抛报废 |

### 2.4 EAP / FDC / APC 实时闭环 {#exec}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **SEMI E116 (EPT) Module Sync** | 接口 | 通过 SECS/GEM + SEMI E116 实时采集 Platen/Head/Cleaner 子模块状态，自动切换 `DEGRADED` 能力矩阵与 OHT 预置 Dummy | 消除人工维护机台状态的滞后，缩短 Post-PM 等片时间 |
| **Hybrid APC / VM & Auto-Hold** | 接口 | 联动前馈图谱、原位 EPD、VM 动态采样与 FDC 划伤/LPC 报警，异常时瞬间触发 `Tool_Hold` 与可疑批次 `Auto-Hold` | 消除 1%–3% 量测环路周期损耗，阻断异常滞后波及数百片晶圆 |

---

## 3 CMP 五维运营 KPI 基准速查表与分幅导航

> [!NOTE] 口径说明
> CMP 受强制换垫（4–12 h）、Break-In 暖机与化学隔离切分制约，**物理上不存在 `>95% OEE` 的量产稳态**（高频湿法换耗材区将 OEE 与 Uptime 混淆是常见汇报误区）。下表为 300mm 产线典型五维基准速查，完整计算公式与验收红线见 **[03 · KPI、避坑清单与文献索引](03-KPI与文献索引.md)**。

| 维度 | 核心 KPI | 典型 300mm 参考区间 | 证据与标定 |
| :--- | :--- | :--- | :--- |
| **1. 产能与效率** | 区域有效 OEE / 换型损失率 | OEE **60%–75%**（依产品混流与换垫频率）；换型损失 **3%–4%**（聚合优化后） | <span class="ev ev--c">C 案例/估算</span> <span class="ev ev--d">D 厂内标定</span> |
| **2. 质量与良率** | WIWNU / 返工率 / Split-Pad Lot | WIWNU **1%–2%（1σ）**；补抛 Re-Polish 率较纯定时削减 **50%–80%**；Split-Pad Lot = **0** | <span class="ev ev--a">A 文献/SEMI</span> <span class="ev ev--d">D 厂内标定</span> |
| **3. 耗材与成本** | 耗材寿命榨取率 / Dummy Ratio | CBM 打包优化提升垫寿命 **15%–25%**、削减非必要 PM **~30%**；Dummy 占比持续压降 | <span class="ev ev--c">C 案例/估算</span> |
| **4. 时间窗与合规** | Post-Cu Q-time 违约率 / Idle-Timeout | 裸铜至 CVD Cap 超时率 **→ 0%**；非计划触发 ~15 min 闲置暖机次数最小化 | <span class="ev ev--d">D 厂内标定</span> |
| **5. 自动化与稳健性** | Post-PM 复机时长 / FDC 检出-锁机时延 | Break-In + Qual **4–12 h**（OHT 预置 + Partial Reset 压缩）；Auto-Hold **秒级闭环** | <span class="ev ev--b">B 原厂规格</span> <span class="ev ev--d">D 厂内标定</span> |

### 分幅导航

- **[01 · Pad 状态、耗材耦合与 R2R 反馈](01-pad与R2R.md)** — Pad/Conditioner/Ring/Membrane 寿命耦合、AMAT Reflexion GT 双片同抛边界、CBM 打包与 PM 错峰、降级模式（SEMI E116）、Hybrid APC / PB-dEWMA / ODOB 与 PHM 2016 公开数据集
- **[02 · Post-CMP 接续、污染隔离与异常治理](02-postCMP与污染隔离.md)** — 三道 Q-time 红线与 Start Gating、Cu 酸刷+钝化对窗口的影响、SDS 防沉降供液与重验证刚性、Kingman 单站近似前提、Re-Polish 定向路由与避坑清单
- **[03 · KPI、Shadow Mode 避坑清单与文献索引](03-KPI与文献索引.md)** — 完整五维验收 KPI、Shadow Mode 上线避坑清单、多耗材寿命错配打包维护策略及核验无幻觉的分级权威文献索引
- **前置工艺基础**：[CMP 化学机械抛光工艺基础](../basics/cmp.md) · **通用方法论**：[指标体系](../method/metrics.md) · [约束体系](../method/constraints.md) · [规则库](../method/rule-library.md) · [Q-time 走廊](../topics/qtime-corridor.md) · [支撑资源](../topics/support-resource.md) · [APS-RTS-RTD 闭环](../method/aps-rts-rtd-loop.md)
