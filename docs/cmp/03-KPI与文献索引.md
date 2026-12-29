---
title: CMP 五维 KPI、Shadow Mode 避坑清单与文献索引
description: CMP 区域完整五维验收 KPI 基准、RTD Shadow Mode 灰度上线避坑清单、多耗材寿命错配打包维护策略及核验无幻觉的分级权威文献与 SEMI 标准索引。
doc_type: "reference"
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
  - "SEMI C79"
  - "SEMI C89"
---

# CMP 五维 KPI、Shadow Mode 避坑清单与文献索引

<div class="keyline" markdown>

**CMP RTD 项目的成败，不取决于演示时有多少条规则，而取决于上线验收能否用客观的五维 KPI 闭环、能否避开 Shadow Mode 切换盲区、以及能否用量化规则统筹寿命错配的多耗材打包维护。** 本页提供可直接用于验收评审与工程对标的参数口径与权威依据。 <span class="badge badge--done">3.0</span>

</div>

---

## 1 CMP 五维运营与验收 KPI 基准

> [!WARNING] 警惕物理不可能的 KPI 指标
> 300mm CMP 属于强湿法耗材密集区，频繁换垫（4–12 h 复机窗）、Break-In 磨合、化学隔离切分与闲置润垫共同锁定了可用率上限。**严禁在项目验收书中使用“CMP 稳态 OEE > 95%”等混淆了 Uptime 与 OEE 的失真指标**；以下五维基准供上线前基线对齐与厂内标定参考。

| 维度 | KPI 名称 | 计算口径 | 参考目标 / 改善幅度 | 证据等级 |
| :--- | :--- | :--- | :--- | :--- |
| **1. 产能与效率** | 区域有效 OEE | $\text{Availability} \times \text{Performance} \times \text{Quality}$（SEMI E10/E79） | **60%–75%**（依工艺层与混流度） | <span class="ev ev--c">C 案例/估算</span> <span class="ev ev--d">D 厂内标定</span> |
| **1. 产能与效率** | 换型可用率损失率 | 换浆料/稀释比/配方验证耗时 ÷ 总计划生产时长 | Campaign 聚合后由 ~10% 压至 **3%–4%** | <span class="ev ev--c">C 案例/估算</span> |
| **1. 产能与效率** | 区域流动因子（X-Factor） | 实际周期时间 ÷ 理论纯加工周期时间 | 负荷 <85% 稳态 **4–6**；避开 >90% 曲棍球棒区 | <span class="ev ev--a">A 文献/SEMI</span> <span class="ev ev--d">D 厂内标定</span> |
| **2. 质量与良率** | 片内/片间均匀性（WIWNU / WTWNU） | 多点膜厚标准差 ÷ 均值（$1\sigma$） | 量产最优 **1%–2%**；红线：Oxide >3% / Cu >5% | <span class="ev ev--b">B 原厂规格</span> <span class="ev ev--d">D 厂内标定</span> |
| **2. 质量与良率** | Split-Pad Lot 批数 | 因耗材残余寿命校验缺失致同批跨新旧垫批数 | 严格 **= 0** | <span class="ev ev--d">D 厂内标定</span> |
| **2. 质量与良率** | 补抛返工率（Re-Polish Rate） | 欠抛返工批数 ÷ 总投入批数 | 涡流/光学 EPD 闭环较纯定时削减 **50%–80%** | <span class="ev ev--a">A 文献/SEMI</span> |
| **2. 质量与良率** | 过抛报废率（Over-Polish Scrap） | 击穿停止层/损伤 low-k 或 $\text{HfO}_2$ 报废批数 ÷ 总批数 | 成熟节点基线 0.5%–1.2%，上线后持续收敛 | <span class="ev ev--c">C 案例/估算</span> |
| **3. 耗材与成本** | 耗材寿命榨取率 | 实际加工片数 ÷ 额定 EOL 寿命（Pad/Conditioner/Ring） | CBM 打包优化提升 **15%–25%** | <span class="ev ev--c">C 案例/估算</span> |
| **3. 耗材与成本** | 非必要 PM 削减率 | 打包维护后减少的独立停机换件次数 ÷ 原次数 | 典型收益 **~30%**（压低计划外停机 30%–50%） | <span class="ev ev--c">C 案例/估算</span> |
| **3. 耗材与成本** | Dummy Wafer 消耗比 | （暖机 + Break-In + 控片）片数 ÷ 正片产出片数 | 通过 Idle-Timeout 拉动与 Partial Reset 显著压降 | <span class="ev ev--d">D 厂内标定</span> |
| **4. 时间窗与合规** | Post-Cu Q-time 违约率 | Cu-CMP → CVD Cap 超时批数 ÷ 总 Cu-CMP 批数 | **→ 0%**（Start Gating + 量测站抢占） | <span class="ev ev--d">D 厂内标定</span> |
| **4. 时间窗与合规** | 跨污染误派拦截次数 | 违规触发 Cu/Non-Cu、$\text{Fe}^{3+}$ 或磨粒混用的派工事件 | 实际放行严格 **= 0** | <span class="ev ev--a">A 文献/SEMI</span> |
| **5. 自动化与稳健性** | Post-PM Qualification 复机时长 | 换垫开始至首片正片验证放行总时长 | **4–12 h** 内压缩（Partial Reset + OHT 预置 Dummy） | <span class="ev ev--b">B 原厂规格</span> <span class="ev ev--d">D 厂内标定</span> |
| **5. 自动化与稳健性** | FDC 异常检出-锁机时延 | 扭矩/LPC/漏压越限至 MES `Tool_Hold`/`Auto-Hold` 时延 | **秒级闭环**（阻断滞后数小时雪崩扩散） | <span class="ev ev--d">D 厂内标定</span> |

---

## 2 RTD 上线 Shadow Mode（影子模式）避坑清单

在 CMP 将 RTD 从人工/静态规则切换为自动派工前，必须经历至少 **2–4 周 Shadow Mode 并行验证**，逐项排空以下高危盲区：

1. **串行 vs 并行寿命计数口径校验**：核对 Reflexion LK（`serial_3_platen` 按整批 `wafer_count` 扣减）与 F-REX（`parallel_multi_table` 按 $\lceil N_w / m_{\text{table}} \rceil$ 分摊）在 MES/RTD 中的残余寿命预测是否与现场 EAP 实时值一致。
2. **SEMI E116 子模块状态对齐**：验证“单头禁用”“单盘离线”“联机 PVA 刷故障”三种场景下，RTD 是否能在 5 秒内自动降级能力矩阵并重算 ECT，而非仍按满配 WPH 派工。
3. **换垫 `PM_Pad_Change` 与 Partial Reset 联调**：实测一次真实换垫，确认 APC 未出现错误 `Carry All`（首批过抛）或粗暴 `Reset All`（多烧 6+ 片验证片），且 RTD 严格在 `Break-In` 段拦截关键层。
4. **Post-Cu Q-time 全链路压测**：模拟下游 CVD Cap 单台计划外宕机 2 小时，检验 CMP 上游 `Start Gating` 是否正确拦住新批投料，而非放行后堵死在量测站。
5. **低 WIP 班次 Dummy 消耗审计**：在周末或产品切换低负荷班次观察 RTD 派工分布，确认已启用“集中连跑 + 主动休眠”策略，未触发全群机台轮流触碰 ~15 min `Idle Timeout`。
6. **SDS 循环中断与刷子超寿硬拦截测试**：确认非生产态停机恢复前、PVA 滚刷或 0.5–1 µm POU 过滤器临期到限时，硬过滤 100% 生效且无权限绕过。
7. **Shadow → Active 分层灰度**：优先放开 Non-Cu 成熟介质层（ILD/PMD），再依次放开 W-CMP、STI，最后在稳态运行 2 周零事故后放开 Cu-CMP 与极小机台群 RMG。

---

## 3 多耗材寿命错配的打包维护（Bundled PM）决策策略

CMP 机台同时运行 6 类异步耗材（Pad / Conditioner / Retaining Ring / Membrane / Backing Film / PVA 滚刷与 POU 过滤器）。每次独立停机都伴随 **4–12 h 复机验证与 5–20 片 Dummy** 的固定开销，因此打包决策遵循**“主触发 + 附带窗口扫描 + 残值权衡”**三步法：

| 耗材角色 | 触发阈值区间 | 打包决策动作 |
| :--- | :--- | :--- |
| **主触发件（Anchor Item）** | 残余寿命 ≤ **5%–10%**，或 FDC 7 天失效概率 ≥ **50%**（红区） | 锁定即将进入 PM，触发机台其他耗材联合扫描 |
| **高风险附带件（Bundle Candidate）** | 处于 **Warning / 橙区**（失效概率 20%–50%）或残余寿命 ≤ **20%** | **强制纳入本次打包 PM**，一次性分摊 4–12 h 复机与 Break-In 成本 |
| **中风险可选件（Economic Evaluate）** | 处于 **黄区**（失效概率 5%–20%）或残余寿命 **20%–35%** | 比较“提前报废残余寿命成本” vs “未来独立停机复机产能损失（可见备件费用的 2–4 倍）”：后者更大即并入打包 |
| **健康件（Leave Running）** | **绿区**（失效概率 <5%）且残余寿命 > **35%** | 保持原位继续运行，避免无谓浪费 |

---

## 4 权威文献与 SEMI 标准分级索引

> [!NOTE] 文献核验声明
> 本索引仅收录经核验的公开权威标准、经典学术论文、国际会议与公开数据集，**严禁引入任何未证实、未来年份或虚构引用**。实际阈值与工艺参数落地时均须执行厂内标定。

### A 级：SEMI 行业标准、经典论文与公开数据集 <span class="ev ev--a">A 文献/SEMI</span>

| 类别 | 文献 / 标准编号 | 核心贡献与本区应用 |
| :--- | :--- | :--- |
| **SEMI 标准** | **SEMI E10 / E79** | 半导体设备可靠性、可用率、可维护性（RAM）与 OEE 标准定义 |
| **SEMI 标准** | **SEMI E116** | Equipment Performance Tracking（EPT）：模块级（Platen/Head/Cleaner）状态上报与降级派工数据契约 |
| **SEMI 标准** | **SEMI C98** | CMP 浆料粒径分布（PSD）与出厂检验报告（CoA）指南 |
| **SEMI 标准** | **SEMI C79 / C89** | 亚 30 nm 液体化学过滤与 POU 过滤器性能评估标准 |
| **经典模型** | Luo, J., & Dornfeld, D. A. (2001). *Material removal mechanism in chemical mechanical polishing: theory and modeling*. **IEEE TSM**, 14(2), 112–133. | 揭示磨粒-垫微凸体-晶圆三体接触与 Preston 系数物理本质 |
| **R2R 控制** | Chen, A., & Guo, R.-S. (2001). *Age-based double EWMA controller and its application to CMP processes*. **IEEE TSM**, 14(1), 11–19. | 垫龄漂移跟踪的经典 dEWMA 控制器 |
| **集群调度** | Yi, J. (2004). *Modeling and throughput analysis of chemical mechanical planarization cluster tools*. **Winter Simulation Conference (WSC)**. | CMP 集群机台基本周期（Fundamental Period）与 WPH 瓶颈分析 |
| **排队变异** | **WSC 2024** 机台群可用率变异研究 | 证明并行机台数 $m < 5$（微型机台群）时变异池化丧失与 X-Factor 剧增规律 |
| **公开数据集** | **PHM Society 2016 Data Challenge (CMP Dataset)** | 真实 300mm CMP 工业抛光多传感器时序与 MRR 实测公开数据集，适合离线验证退化与软测量模型 |

### B 级：主流设备原厂公开架构与技术资料 <span class="ev ev--b">B 原厂规格</span>

- **Applied Materials (AMAT)**：Reflexion LK（3-Platen / 4-Head）、Reflexion LK Prime（4-Platen / 6-Head）、Reflexion GT（2-Platen / 双头同抛 42 英寸大垫）、Desica 联机清洗与 RTPC/FullScan 原位 EPD 公开技术规格。
- **Ebara（荏原）**：F-REX300X / F-REX300XA（4-Table 一盘一头、双模块物理隔离）、S-OPM 光学与 R-ECM 涡流原位 EPD 公开技术规格。

### C / D 级：市场估算与厂内标定项 <span class="ev ev--c">C 案例/估算</span> <span class="ev ev--d">D 厂内标定</span>

- **TECHCET (2024)**：全球 CMP 耗材市场规模（约 34 亿美元：浆料约 20 亿、抛光垫约 13.9 亿）与单机年耗材支出估算。
- **须厂内标定项（D 级）**：具体垫型的 Preston 磨损系数（$k_p, k_d, k_{pd}$）、Idle-Timeout 临界分钟数、各化学族 Post-CMP Q-time 上限（含酸刷/BTA 钝化衰减）、R2R Feedback Freshness 阈值与 `MAX_OPEN_LOOP_LOTS`。

---

相关：[CMP 研磨区派工档案](index.md) · [Pad 状态、耗材耦合与 R2R 反馈](01-pad与R2R.md) · [Post-CMP 接续、污染隔离与异常治理](02-postCMP与污染隔离.md) · [CMP 化学机械抛光工艺基础](../basics/cmp.md) · [方法论 · 指标体系](../method/metrics.md) · [方法论 · APS-RTS-RTD 闭环](../method/aps-rts-rtd-loop.md)
