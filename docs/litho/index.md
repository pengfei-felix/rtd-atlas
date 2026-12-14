---
title: Litho 区派工档案
---

# Litho 区派工档案

**Litho 是全厂的物流配送中心。** 同一片晶圆要回到这里 18~40 次，队列来自所有层、所有产品；真正稀缺的不是设备本身，而是 Reticle 和机台的温层状态。 <span class="badge badge--done">1.0</span>

## 1 工艺与工序流

### 工艺内容

涂胶 → 曝光 → 显影，把 Reticle 上的图形转印到光刻胶上，成为下一道刻蚀或注入的掩膜。光刻不增材也不减材，只决定图形的形状与位置，精度是纳米级套刻。

一片晶圆在量产里要回到这里 18~40 次；先进节点同一层还可能采用多重图形化技术——例如 **LELE**（光刻-刻蚀-光刻-刻蚀，同一层多次曝光）或 **SADP**（自对准双重图形化，核心是芯轴曝光+侧墙自对准，并非简单二次曝光），都会放大层内重入或相关工艺负荷。早期/部分 8 寸线仍可见接触式/接近式曝光或 i-line 步进，Track 也有手动与半自动形态；12 寸主流为步进扫描（Scanner）配全自动 Track。

### 工序

除曝光外，其余五步都在 Track 上：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>增粘/涂胶</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>前烘</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>曝光</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>后烘</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>显影</strong></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>坚膜</strong></div>
  </div>
  <div class="flowloop-return">曝光在 Scanner；其余五步在 Track</div>
</div>

- **增粘 / 涂胶**：先做 HMDS 气相增粘，再旋涂光刻胶。转速与胶黏度一起决定胶厚。
- **前烘（PAB）**：把胶里的溶剂烘掉、稳定胶膜，温度和时间会影响后续感度。
- **曝光**：Scanner 按 Reticle 图形曝光，剂量与焦深决定最后能画出多细的线。
- **后烘（PEB）**：对化学放大胶（CAR，如 KrF/ArF）通过加热驱动光酸扩散以控制 CD（线宽）；部分 8 寸 i-line 非化学放大胶则主要用于降低驻波效应。
- **显影**：碱液洗掉曝光过的区域（正胶），图形成形。
- **坚膜（Hard bake）**：视工艺层需求选择性执行（并非所有层必做），用于固化胶膜、提高抗刻蚀能力；部分离子注入层会避免过度坚膜，以防注入后光刻胶硬化难以去胶。

量测在显影之后插入（CD / 套刻 / 缺陷），归 Metrology 区。

### 派工特点

| 特点 | 落在哪一步 | 不管会怎样 |
|---|---|---|
| **曝光后延迟（PED）** | 曝光 → 后烘 | 酸扩散过深、CD 漂移；超时只能返工，而返工要重走一遍涂胶曝光 |
| **涂胶后延迟** | 前烘 → 曝光 | 溶剂残留、感度漂移，胶厚和 CD 一起偏 |
| **Reticle 独占** | 全程 | Reticle 锁在别的机台、还在搬送途中，本机只能空转；报表上表现为假性 idle |
| **换层 setup** | 曝光 | 换 Reticle 与照明条件要重新整定，matching 不到的机台上不了，候选集被压窄 |
| **层内重入** | 同层多次曝光 | 队列来自全厂所有层，排完一轮又回来；按单站算负荷会失真 |
| **CD 反馈（R2R）** | 量测 → 下一批曝光 | 参数没跟着上一批的量测结果改，整批 CD 偏移，返工也救不回来 |

### 上下游

- **上游**：清洗出槽 → 本区。全厂大部分 Q-time 走廊从出槽那一刻开始计时。
- **下游**：刻蚀或注入，各自再带一段 Q-time。
- **横切**：Metrology 在显影后取数（CD / 套刻 / 缺陷）；Sorter / Stocker 管载具。

## 2 专有派工功能

21 项，按决策顺序分六组：先定**能上哪台机、配哪条 Track**（Equipment Matching），再管**光罩这个稀缺辅助资源**（Reticle Management），然后过**工艺与时间两道红线**（Process / Time Constraint），最后才是**排序与执行**（Dispatch Optimization / Execution）。类型口径与通用层一致：**校验**改可派性、**约束**改候选集、**策略**只改顺序、**接口**只给信息。

| 分组 | 条数 | 管什么 |
|---|---|---|
| [2.1 Equipment Matching](#equip) | 5 | 哪个 Lot 物理上能上哪台机、配哪条 Track |
| [2.2 Reticle Management](#reticle) | 6 | 光罩的可用性、检查、预约、列表与换罩代价 |
| [2.3 Process Constraint](#process) | 3 | 工艺红线：recipe、R2R、process 与路径 |
| [2.4 Time Constraint](#time) | 2 | 曝光后延迟与 Q-time 窗口 |
| [2.5 Dispatch Optimization](#dispatch-opt) | 4 | 在可行解里排序：优先级、setup、负载、序列 |
| [2.6 Dispatch Execution](#dispatch-exec) | 1 | 把决策下成 MES 认的动作 |

### 2.1 Equipment Matching {#equip}

同型号机台不是等效并行机：加工时间随 stepping speed、光照强度与每片 flash 数可以差到 4 倍，资格还是非对称的——高精度机台能跑低精度活，反过来不行。这一组把候选机台从「整个 Litho 区」收窄到「这台机确实能跑」。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
|---|---|---|---|
| Tool Qualification | 约束 | 按机台能力、图形精度等级与资格矩阵过滤候选机台，只留能跑本层的机 | 对应「换层 setup」：拿同型号机台当等效并行机，时间估算与可行性一起错 |
| Layer Matching | 约束 | 同一 Lot 的同一层固定在一台机上完成，多次曝光的层（LELE / SADP）整组匹配 | 对应「层内重入」：层内换机让套刻误差逐层累积，关键层直接报废 |
| Track Matching | 约束 | 按 Track 与 Scanner 的配对关系、Track 各单元能力（涂胶 / 烘烤 / 显影）约束可用组合 | 对应「涂胶后延迟」：Track 配错，曝光前的等待时间根本控不住 |
| Track–Scanner Coordination | 策略 | 同一组合内按整条链的节拍派货，让前烘 → 曝光 → 后烘在簇内连续走完 | 对应「曝光后延迟」：Track 与 Scanner 各派各的，批在两道之间干等 |
| Machine Dedication | 约束 | 关键层与 rework Lot 回原机台，非关键层放开；dedication 可配 1 / 2 / 3 级 | 对应「层内重入」：dedication 放开换柔性，但把宕机风险传导到更多批次 |

### 2.2 Reticle Management {#reticle}

六项里有五项围着光罩转——**这个区的差异点不在设备，在辅助资源**。光罩每张唯一、装在 Pod 里成组搬、上机即锁死整只 Pod，机台内置罩库典型只有 10 张。漏一项，机台就空转。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
|---|---|---|---|
| Reticle Availability | 校验 | 派工前确认所需光罩在位、未被别的机台锁定、不在搬送途中 | 对应「Reticle 独占」：罩不到就派，机台空转，报表上是假性 idle |
| Reticle Qualification | 校验 | 查 startlight 与 printdown inspection，wafer count 或使用时长到上限的罩不派，对应 Lot 一并剔除 | 对应「Reticle 独占」：用了不该用的罩，整批报废或返工 |
| Reticle Reservation | 策略 | 按未来窗口预约光罩与 Pod，预约期间别的机台不可抢 | 对应「Reticle 独占」：不预约，好罩先被柔性高的机台锁走 |
| Reticle List Management | 接口 | 提前给出每台机未来要用的光罩列表与顺序，便于操作员或搬送系统先送到位 | 对应「Reticle 独占」：开工才发现缺罩，机台白等 |
| Reticle Change Optimization | 策略 | 把光罩从 Stocker / BRS 到机台的搬送时间、距离与损伤风险折成成本，优先代价小的组合 | 对应「换层 setup」：罩在远处机台空等，没有交换比就只能凭现场拍 |
| Reticle Train | 策略 | 看上一批用的是哪块罩，同罩 Lot 优先，把换罩次数压到最低 | 对应「换层 setup」：每换一次罩是一次锁定加一次整定，队列全在等罩 |

### 2.3 Process Constraint {#process}

三道红线，过不去就是废片或白跑。前两道卡 Lot 能不能派，第三道卡路径与工艺参数对不对。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
|---|---|---|---|
| Recipe Validation | 校验 | 派工前校验 recipe / ppid 状态与 Lot 属性、机台是否匹配，不匹配的机台剔除 | 对应「换层 setup」：recipe 没整定好就派，现场白跑一趟 |
| APC / R2R Check | 校验 | 查 APC R2R 是否 block 该 Lot，被 block 的不派 | 对应「CD 反馈」：R2R 说这批参数要改，硬派就是一批废片 |
| Process Validation | 校验 | 校验 Domapath 与 MES normal constraint，路径算不出或约束不满足时 Hold 住 Lot 等工程师 | 数据约束，不属工艺特点：路径没算出来就派，现场跑错工序 |

### 2.4 Time Constraint {#time}

两条时间红线都夹着曝光：PED 决定 CD 会不会漂，Q-time 决定这条走廊走不走得完。Litho 的 Q-time 从清洗出槽开始，跨到下游刻蚀或注入，中间还夹着 Track 上的几段等待。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
|---|---|---|---|
| PED Management | 校验 | 按曝光结束到后烘开始的时限卡控派货，超时的不派；已在途的优先保后烘窗口 | 对应「曝光后延迟」：酸扩散过深、CD 漂移，超时只能整批返工 |
| Q-time Management | 校验 | 按 flow 的 Q-time 区间与下游机台状况管控投料，下游全堵时把 Lot 停在安全站 | 对应「涂胶后延迟」：明知走不完还往下送，等成 over due |

### 2.5 Dispatch Optimization {#dispatch-opt}

到这里候选集已经合法，剩下是在可行解里排序。四条都是策略，只改顺序、不改可派性；叠在一起才形成最终的派工序列。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
|---|---|---|---|
| Lot Priority | 策略 | 综合 MES priority、高等级 / Bullet Lot、老化程度与 stage target 算排序 | 对应「层内重入」：队列来自全厂所有层，不分优先级就是先到先做 |
| Setup Optimization | 策略 | 把换罩、升降温、Chuck 切换按温层差与 setup cost 折算，优先接不需整定的活 | 对应「换层 setup」：升降温与切 Chuck 是固定损失，报表上看不出来 |
| Group Load Balancing | 策略 | 在 Litho 机台群组内算 WIP、机台 / recipe / ppid 状态与 MES constraint，把 load 摊平 | 对应「层内重入」：不摊平就有机台被某一层堵死 |
| Lot Sequence Optimization | 策略 | 避免连续派小片数 Lot，按 Lot 大小与序列排，减少产能被切碎 | 对应「层内重入」：小批连排把产能切碎，大 Lot 被挤到后面 |

### 2.6 Dispatch Execution {#dispatch-exec}

决策出完还要落成 MES 认的动作：谁上哪台机、先后顺序、哪些没派以及为什么。这一组只有一项，但它是前五组的出口——派不下去的决策等于没做。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
|---|---|---|---|
| Dispatch Execution | 接口 | 把 Lot–机台–顺序决策下发到 EAP / MES，回传已派工单与不能派的原因 | 派了没派成无处可查，现场也不知道某批为什么没动 |

## 3 指标与落地

- [指标体系](05-指标体系.md) — 用哪几个数判断这个区跑得好不好
- [落地路线图](06-落地路线图.md) — Phase 0–4 的上线顺序
- [避坑清单](08-避坑清单.md) — 上线前的最小检查
- [附录](09-附录.md) — 公式骨架与参考来源
