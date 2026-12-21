---
title: Litho 区派工档案
description: 半导体晶圆厂光刻（Photolithography）区域 CIM/RTD 实时派工档案：TOC/DBR 瓶颈鼓点、Scanner+Track 联机、Reticle/Pod 双三资源仲裁、机台绑定治理与 21 项专有派工功能谱系。
lab: litho
---

# Litho 区派工档案

<div class="keyline" markdown>

**Litho 是全厂单台资本最密集、被晶圆反复重入 18–50+ 次的物理与经济双重瓶颈（Drum），也是全厂最复杂的物流配送中心。** 真正卡死有效 OEE 的往往不是 Scanner 本身坏了（机械可用率高达 95%+），而是**缺料饥饿、Reticle/Pod 冲突、机台绑定撕裂队列、Track 管路/热板切换以及 PED/SAW/返工损耗**。 <span class="badge badge--done">1.0</span>

</div>

> [!TIP] 前置工艺阅读
> 本分幅聚焦 **CIM/RTD 瓶颈防缺料、Reticle 多资源调度、机台绑定权衡、Track 协同与 21 项专有派工功能**。如需系统了解光刻的瑞利分辨力与剂量-WPH 物理博弈、六大光源世代（i-line 至 High-NA EUV）、Scanner+Track 联机硬件架构、EUV Dual Pod 与 PED/Haze 劣化机理，请先阅读独立工艺页 👉 **[Litho 光刻工艺基础](../basics/litho.md)**。

## 1 调度问题定位：为什么 Litho 是全厂调度中枢

在运筹优化与工业 CIM 建模中，光刻区被形式化为**带辅助资源约束（Reticle + Pod）与机台绑定约束的非同构并行机调度问题（$P_m \mid aux \mid \sum w_j T_j$）**。UC Berkeley 十年期跨厂基准（CSM）揭示了其最核心的运营反差：光刻机机械可用率全厂最高（均值 **~95%**，现代 ASML NXT:1980Di 全球运行可用率更超 **97%**），但 DUV 光刻有效 OEE 行业平均仅 **42%**、标杆仅 **58%**——近半有效产能流失在待机缺料、换罩、切胶、先导片与速率折损中。

| 核心矛盾维度 | 关键量化反差与物理根因 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **全厂“鼓点（Drum）”防饥饿** | 单台 ArFi ~USD 80M、Low-NA EUV ~USD 200M、High-NA EUV ~USD 380M；按 TOC/DBR 锚定全厂产出上限 | 上游断供导致瓶颈空转，流失机时永不复返；或无节制投料令全厂 WIP 与 CT 失控（CSM 标杆 1.5 vs 均值 2.2 天/层） |
| **Scanner + Track 联机多腔并发** | 4 Load Ports + 4 机械手 + 16 片预曝光缓存 STK，单机最多并发 **4 批**；Track 标称产能高出 Scanner 10%–20% | 把联机单元简化为单进单出黑盒，忽略跨胶/BARC 前段排空（**4–7 min**）、高低温热板降温与小批“留白（White Space）” |
| **Track 杯体与药液管路硬约束** | 典型 Track 配 6 涂胶杯/9 显影杯，单杯仅限 ~5 条药液管路不可量产换液，热板多数锁死固定温区 | 误以为同型号 Scanner 可无条件互替，实际 Machine Qualification Matrix 被前端 Track 物理配管大幅收窄 |
| **Reticle / Pod 双三资源约束** | 绝大多数图层全厂仅 **1 张唯一光罩**；多罩盒（E112）与 EUV 双层真空盒（E152）引入三资源约束（PSPRP） | 触发“有料无罩机台闲置”；人工送罩耗 **15–30 min**、冷区耦合 ~1 min，远高于机台内置库（IRL）换罩的 **$\le 13\text{ s}$** |
| **套刻机台绑定 vs. 队列池化** | 单机专属精度（如 NXT:1980Di $\le 1.6\text{ nm}$）显著优于跨机 MMO（$\le 2.5\text{ nm}$），关键层强制绑定 | 打破并行池化效应，裂解为孤立单路径队列；单机宕机即引发“局部大塞车 + 邻机饿死”并存 |
| **PED 极短窗口与 SAW / 返工** | 化学放大胶 PED 严控 **<60 s**（波动 1 min 致 5–15 nm CD 漂移）；光刻返工单次耗 **5–6 h**（失当达 8–12 h+） | 盲目塞片致滞留 STK 超时返工；SAW 原地阻塞等待吃光瓶颈机时；R2R APC 线程被打散反向推高返工率 |

### 站内联机流与上下游微循环

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>增粘 / BARC / 涂胶</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>前烘 PAB</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Scanner 曝光</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>后烘 PEB</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>显影 / 坚膜</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>ADI 量测</strong></div>
  </div>
  <div class="flowloop-return">曝光在 Scanner，其余五步在 Track；上游清洗出槽起计 Q-time，下游衔接 Etch/IMP 与 Metrology，超标触发去胶返工</div>
</div>

### 四大核心运筹治理抓手

1. **三层防饥饿闭环（TOC / DBR）**：投料入口以 **SA（Starvation Avoidance）** 核算瓶颈前物理 WIP + 上游提前期虚拟库存控制投料；上游非瓶颈站在瓶颈缓冲告急时切换 **SA+ 导向派工**精准输血；光刻站内以复合派工规则（CDR）统筹急件、CR/Slack、换罩与线平衡。
2. **光罩双/三资源仲裁与预取**：共享光罩/Pod 须满足跨机搬运非重叠约束：
   $$et_j + f_{m_1, m_2} \le st_{j'}$$
   工程上按品项混杂度与自动化深度分层演进：家族式派工（SDA-F）→ 联动 SEMI E87/E109 预取至机台内置库（IRL $\le 13\text{ s}$）并优化 Stocker 热冷槽位 → 两阶段 **MIP + RTD**（Ham & Cho, *IEEE TSM* 2015 实证：500 批/800 罩/30 机 2–4 min 求解，低混杂实例削减光罩搬运 **40.5%**、CT 缩 ~3%）→ **约束规划（CP）**显式求解机台+光罩+Pod 三资源（Deenen et al., *IEEE TSM* 2023）。
3. **机台绑定四模式治理**：按图层套刻预算分层采用「完全自由池化（非关键层）→ **分组匹配子池（2–4 机匹配池 + 非线程化 Kalman APC）** → 严格单机绑定（严把首层入口前瞻负载均衡，统筹当前队列 + 上游在途绑定 WIP + 机台健康度）→ 长期宕机触发动态破例重分配并自动挂载 SAW」。
4. **SAW 解耦、返工 Rw-DR 与 R2R APC 线程保护**：1 片 SAW 曝光完毕立即切跑成熟大批并给 SAW 最高急件权限疾驰量测，同时通过 R2R APC 精准预测首片 8 项套刻参数安全缩减 SAW 频次；对返工子批采用 **Rw-DR** 规则（急件优先 + 兼顾母批进度与高完工比例权重）；将 SEMI E109 光罩累计曝光计数接入排程，杜绝“无预警抽罩检视/清洗”卡死产线。

---

## 2 专有派工功能谱系（6 组 21 项）

21 项专有功能按决策流水线分为六组：先定**能上哪台机、配哪条 Track**（Equipment Matching），再管**光罩与 Pod 稀缺辅助资源**（Reticle Management），然后过**工艺与时间两道硬红线**（Process / Time Constraint），最后执行**多目标排序与指令下发**（Dispatch Optimization / Execution）。类型口径与通用层一致：**校验**改可派性、**约束**改候选集、**策略**只改顺序、**接口**传状态与动作。

| 分组 | 条数 | 决策阶段 | 管什么 |
| :--- | :---: | :--- | :--- |
| [2.1 Equipment Matching](#equip) | 5 | P0 候选过滤 | 哪个 Lot 物理上能上哪台 Scanner、配哪条 Track（含管路/杯体/热板） |
| [2.2 Reticle Management](#reticle) | 6 | P0/P1 辅助资源 | 光罩与 Pod 的在位校验、检视资质、预约、预取列表与换罩优化 |
| [2.3 Process Constraint](#process) | 3 | P0 工艺红线 | Recipe/PPID 校验、R2R APC Block 拦截与路径约束 |
| [2.4 Time Constraint](#time) | 2 | P0 时间红线 | 曝光后延迟（PED <60 s）、涂胶后延迟（PCD）与跨站 Q-time 窗口 |
| [2.5 Dispatch Optimization](#dispatch-opt) | 4 | P2 排序优化 | 在合法解里权衡优先级、换罩/温区 Setup、群组负载与防小批留白 |
| [2.6 Dispatch Execution](#dispatch-exec) | 1 | P3 指令执行 | 把 Lot–机台–顺序决策下发至 EAP/MES 并记录不可派原因 |

### 2.1 Equipment Matching {#equip}

同型号机台绝非等效并行机：一方面加工时间随曝光剂量、Shot Count 与步进速度可差数倍（例如 High-NA EUV 在 20 vs 50 mJ/cm² 下 WPH 相差 40%）；另一方面资格非对称且受前端 Track 药液管路与热板温区硬锁定。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Tool Qualification** | 约束 | 按光源世代、图形精度等级、剂量/Shot 能力与 MES 认证矩阵过滤候选 Scanner | 防止把高阶层派到低精度机台，或用静态名义 WPH 算错负荷 |
| **Layer Matching** | 约束 | 同一 Lot 的强关联关键层及多重曝光层（LELE / SADP）固定在同一机台或匹配子池 | 防止层间跨机 MMO 误差累积击穿 2 nm 级套刻预算 |
| **Track Matching** | 约束 | 按 Track 药液管路（Resist/BARC/PTD/NTD 显影杯）与锁定热板温区过滤可用联机单元 | 防止派到缺少对应化学管路或温区的 Track 导致现场报错卡料 |
| **Track–Scanner Coordination** | 策略 | 按联机单元（CPT）整条链节拍派货，统筹 16 片 STK 缓存与下游健康态，保证前烘 → 曝光 → 后烘连续走完 | 杜绝 Track 与 Scanner 各自为政导致晶圆滞留 STK 触发 PED 超时 |
| **Machine Dedication** | 约束 | 支持 1/2/3 级绑定（严格单机绑定 / 2–4 机匹配子池 / 自由池化）；关键层与返工回原机，严把首层入口均衡 | 平衡套刻良率、R2R APC 线程纯净度与单路径宕机排队风险 |

### 2.2 Reticle Management {#reticle}

六项里有五项围着光罩与保护盒转——**Litho 区的核心差异点不仅在设备，更在双/三资源耦合**。依托 SEMI E109 状态机与 IRL 内置库，漏管一项就会出现“有料无罩”假性空转。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Reticle Availability** | 校验 | 派工前实时校验目标光罩及配套 Pod（E111/E112/E152）在位、未被他机锁定且不在搬运途中 | 杜绝罩未到先派片导致的机台假性 Idle 与 OHT 拥堵 |
| **Reticle Qualification** | 校验 | 查 SEMI E109 光罩资质、Haze 周期检视（Starlight / Printdown）及累计曝光计数上限，超限连同 Lot 拦截 | 防止使用雾化或超期光罩批量印毁晶粒，并支持错峰预警防无预警抽罩 |
| **Reticle Reservation** | 策略 | 按未来排程窗口提前预约光罩与多罩盒，锁定期间其他机台不可抢占 | 防止稀缺唯一光罩被高柔性普通机台抢走，导致关键机台断粮 |
| **Reticle List Management** | 接口 | 联动 SEMI E87 完工预测，提前下发各机未来 1–2 批光罩需求列表至 MCS/ARHS 预取至机台 IRL | 将分钟级跨库/耦合搬运掩蔽在当前曝光内，兑现 IRL $\le 13\text{ s}$ 极速换罩 |
| **Reticle Change Optimization** | 策略 | 量化 Stocker 热区/冷区耦合（~1 min）、跨机 OHT 距离、Pod 切换与静电损伤风险成本，优选低代价组合 | 替代人工拍脑袋换罩，在多品种高混杂厂大幅压降光罩搬运频次 |
| **Reticle Train** | 策略 | 追踪上一批在机光罩，同光罩批次聚合连跑（Family-Based / SDA-F），并设上限防急件饥饿 | 最小化跨罩切换与重整定次数，拉升瓶颈有效 WPH |

### 2.3 Process Constraint {#process}

三道工艺红线，过不去就是整批返工或报废。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Recipe Validation** | 校验 | 派工前校验 Recipe / PPID 状态、光刻胶瓶保质期与机台/批次属性匹配，不匹配直接剔除 | 防止未认证配方或超期胶液上机造成整批白跑 |
| **APC / R2R Check** | 校验 | 校验 R2R APC 是否 Block 该 Lot（如首片 SAW 尚未回传或套刻漂移超限），并协同维护 APC 线程活跃度 | 防止参数未更新硬派致 CD/Overlay 偏移，及避免机台高频打散稀释 APC 样本 |
| **Process Validation** | 校验 | 校验 Domapath、Term-Interlock（超期互锁）与 MES 常规约束，异常自动 Hold 或触发 SAW 拆批 | 防止路径错误或长期未跑层的机台未经首片验证直接量产 |

### 2.4 Time Constraint {#time}

两条时间红线夹紧曝光环节：PED 决定光酸扩散与 CD 漂移，Q-time 决定整条跨站走廊能否安全走完。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **PED Management** | 校验 | 卡控曝光结束到 PEB 开始时限（联机 <60 s）；放行涂胶前双重确认 Scanner 与 PEB 热板健康就绪 | 防止 Scanner 报警致已涂/已曝晶圆滞留 STK 产生 T-topping 与整批返工 |
| **Q-time Management** | 校验 | 管控清洗出槽 → PCD → 曝光 → 下游 Etch/IMP 的全段 Q-time 走廊，下游全堵时将 Lot 拦截在安全站 | 杜绝明知下游走不完仍盲目投料酿成 Overdue 报废 |

### 2.5 Dispatch Optimization {#dispatch-opt}

候选集全部通过 P0 红线后，四项策略叠加计算综合得分，在保产能与保交付间动态权衡。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Lot Priority** | 策略 | 综合 MES 优先级、Hot/Bullet Lot、CR/Slack 老化度、Stage Target 与返工 **Rw-DR** 权重排序 | 统筹全厂 40+ 层重入队列，防止急件与返工母子批超期 |
| **Setup Optimization** | 策略 | 将换罩、Track 前段排空（4–7 min）、高低温热板降温与 Chuck 切换折算为非对称 Setup Cost | 避免高低温配方高频震荡与无谓排空，保护瓶颈有效机时 |
| **Group Load Balancing** | 策略 | 统筹机台群组内当前 WIP、上游在途绑定 WIP、SA+ 防饥饿水位与机台健康度摊平负荷 | 防止某台绑定机被特定层堵死而同型邻机空转饿死 |
| **Lot Sequence Optimization** | 策略 | 禁止连续派发 1–3 片小批（SAW/工程批/返工小批），采用“大-小-大”穿插（Interleaving）排布 | 消除 Scanner 流水线“留白（White Space）”损耗，防产能碎片化 |

### 2.6 Dispatch Execution {#dispatch-exec}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Dispatch Execution** | 接口 | 将 Lot–Scanner–Track–Reticle–顺序决策下发至 EAP/MES（SEMI E40/E94/E109），回传执行结果与过滤原因码 | 确保派工闭环可追溯，现场与 IE 可精准诊断每批未派根因 |

---

## 3 分幅导航与落地资料

- [00 · 结论速览](00-结论速览.md) — Litho 调度核心结论与一页纸决策地图
- [01 · 八重约束](01-八重约束.md) — 机台能力、绑定、光罩、Track、PED/Q-time 等八重硬约束拆解
- [02 · 九类问题](02-九类问题.md) — 瓶颈防缺料、光罩冲突、绑定失衡、SAW 与返工等九类实战问题
- [03 · 技术谱系](03-技术谱系.md) — 从启发式规则、SDA-F 到两阶段 MIP+RTD、CP 与 Deep RL 演进
- [05 · 指标体系](05-指标体系.md) — SEMI E10/E79 四维 OEE、有效 WPH、光罩等待、返工率与天/层 CT
- [06 · 落地路线图](06-落地路线图.md) — Phase 0–4 分阶段上线与演进顺序
- [08 · 避坑清单](08-避坑清单.md) — 上线前最小检查与典型踩坑复盘
- [09 · 附录](09-附录.md) — 公式骨架与权威学术/SEMI/原厂参考来源
- 前置工艺原理：[Litho 光刻工艺基础](../basics/litho.md)
