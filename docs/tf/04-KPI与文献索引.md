---
title: TF 五维 KPI、上线避坑清单与文献索引
description: TF 薄膜沉积区域五维运营与验收 KPI 基准、RTD Shadow Mode 灰度上线避坑清单、以及经核验的权威学术文献与 SEMI E157 / EDA 标准分级索引。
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
  - "SEMI E125"
  - "SEMI E134"
  - "SEMI E157"
  - "SEMI E164"
---

# TF 五维 KPI、上线避坑清单与文献索引

<div class="keyline" markdown>

**TF 区域横跨百余道工序与四大异构集群拓扑，验收时必须按五维 KPI 同步检验“吞吐、膜质、耗材、跨区窗口与腔室级自动化稳健性”，切忌用单一整机 OEE 掩盖单腔故障死锁或跨区 Q-time 爆雷。** <span class="badge badge--done">3.0</span>

</div>

---

## 1 TF 五维运营 KPI 基准表

| 维度 | KPI 名称 | 计算口径与工程关注 | 参考目标 / 改善幅度 | 证据等级 |
| :--- | :--- | :--- | :--- | :--- |
| **1. 产能与效率** | 区域有效 OEE | $\text{Availability} \times \text{Performance} \times \text{Quality}$（SEMI E10/E79） | 随 PVD/CVD/ALD 分异标定（避免与 Uptime 混淆） | <span class="ev ev--d">D 厂内标定</span> |
| **1. 产能与效率** | 动态加工时长预测 MAE | 预测周期 vs 实测腔室占用时长平均绝对误差 | Attention-DL 较静态表降 **43%–51%**（CVD ~136 s / MDX ~184 s） | <span class="ev ev--a">A 文献/SEMI</span> |
| **1. 产能与效率** | 区域流动因子（Flow Factor） | 实际周期时间 ÷ 纯理论加工时间 | 高效上游门控仿真可压降高达 **25%** | <span class="ev ev--a">A 文献/SEMI</span> |
| **2. 质量与良率** | 片内非均匀性（WIWNU） | 多点膜厚/方阻标准差 ÷ 均值（$1\sigma$） | ALD **<1%**；PECVD **≤±3%**；IMP Ti ≤6% / SIP Cu ≤5% | <span class="ev ev--b">B 原厂规格</span> |
| **2. 质量与良率** | 批中干洗/换靶事件数 | 单批 25 片运行中途触发强制干洗或靶材耗尽的批数 | 严格 **= 0**（含 MSSD 整腔与 PVD kWh 硬卡控） | <span class="ev ev--d">D 厂内标定</span> |
| **2. 质量与良率** | VM 膜厚预测误差（MAPE） | 虚拟量测预测膜厚 vs 离线实测相对误差 | RBFN 案例参考 **0.34%**（最大 1.15%），配合 RI 动态抽检 | <span class="ev ev--a">A 文献/SEMI</span> |
| **3. 耗材与成本** | 高纯靶材节约率 | 引入 IM + R2R APC 预补偿后单万片靶材消耗降幅 | 薄靶材参考节约 **5%–10%** | <span class="ev ev--a">A 文献/SEMI</span> |
| **3. 耗材与成本** | 干洗可用率增益 | $\text{NF}_3$ RPS 干洗（15–30 min）替代传统湿洗（4–8 h） | 综合可用率提升 **10%–20%** | <span class="ev ev--b">B 原厂规格</span> |
| **3. 耗材与成本** | PM/换靶错峰波峰压降 | 同群多机错峰调度对维护人力与产能空洞波峰的削减 | GA-DES 仿真参考压降 **15.38%** | <span class="ev ev--a">A 文献/SEMI</span> |
| **4. 时间窗与合规** | 三条跨区 Q-time 违约率 | `Wet→ALD`、`PVD→ECP`、`ECP→Anneal→CMP` 超时批数 ÷ 总批数 | **→ 0%**（上游门控 + $\text{N}_2$ 吹扫 + 低温退火联动） | <span class="ev ev--d">D 厂内标定</span> |
| **4. 时间窗与合规** | 金属/化学跨污染误派数 | FEOL/BEOL、含氟/无氟违规派工放行次数 | 严格 **= 0** | <span class="ev ev--a">A 文献/SEMI</span> |
| **5. 自动化与稳健性** | Auto Chamber Hold 时延 | 微拉弧/RGA 微漏/RF 越限至 E157 单腔自动锁定耗时 | **秒级锁单腔，不锁整机健康腔** | <span class="ev ev--d">D 厂内标定</span> |

---

## 2 上线前 Shadow Mode 避坑清单

1. **四大拓扑非线性降级逐一演练**：在 Shadow Mode 期间人工注入模拟单腔故障（Endura 掉 Cu Seed/Pre-Clean、Producer 掉共享泵对腔、ALTUS 掉 1 号成核站、XP8 掉单腔），确认 RTD 能力矩阵与有效 WPH 瞬时切换且无“幽灵产能”。
2. **MSSD 累计膜厚公式校验**：核对 Lam VECTOR 对称 4 站（每站 $h/4$，整腔核总厚）与 ALTUS 非对称站（成核 vs 体填充）是否配置正确，杜绝 4 倍偏差。
3. **ECP 共享镀液箱 vs 单槽隔离验证**：确认单镀槽报障仅降 WPH，而主镀液箱/CVS 报警触发整机 `Hard Tool Hold`。
4. **半批量空间 ALD 尾数与超时发车测试**：验证 TEL NT333 队列在 `Wet → ALD` 紧窗口下能否按 Slack 自动截断组批等待并补 Dummy 发车。
5. **非关键厚介质层补镀白名单审计**：在 MES/RTD 中硬锁**仅非关键厚介质层**允许偏薄 Top-up 追加沉积，确认先进金属、阻挡层与 High-k 路径已彻底关闭直接补镀权限。
6. **铜种子层与 CMP 联调验证**：核对 `PVD Cu Seed` 至 `ECP` 方阻保护窗（$\text{N}_2$ 吹扫延展策略）及 `ECP → 低温退火 → Cu-CMP` 全程时钟连续性。
7. **RTD 与 R2R APC 解耦审计**：确认派工引擎仅校验准入资格与 Freshness（不直接篡改配方功率/时间参数），避免排程与工艺归因混杂。

---

## 3 权威文献与 SEMI 标准分级索引

> [!NOTE] 文献核验声明
> 本索引仅收录经核验的 SEMI 正式标准、经典同行评审论文与主流原厂公开架构资料，**零虚构、零未证实未来引用**。

### A 级：SEMI 标准与经典同行评审文献 <span class="ev ev--a">A 文献/SEMI</span>

| 类别 | 标准编号 / 文献 | 核心贡献与本区映射 |
| :--- | :--- | :--- |
| **SEMI 标准** | **SEMI E10 / E79** | 设备状态机、可靠性可用率与 OEE 定义基线 |
| **SEMI 标准** | **SEMI E116** | Equipment Performance Tracking（EPT）：多腔集群模块级状态采集契约 |
| **SEMI 标准** | **SEMI E157** | Module Process Tracking：精准锚定 `ModuleID + StepID + SubstrateID` 实现单腔 FDC 溯源与自动锁腔 |
| **SEMI 标准** | **SEMI E125 / E134 / E164** | Equipment Data Acquisition（EDA / Interface A）高频传感器采集标准体系 |
| **集群 RTC 调度** | **Wu, N., & Zhou, M.** — *Resource-Oriented Petri Net (ROPN)* 系列研究 | 真空串联集群机台驻留时间约束（RTC）、基本周期（FP）调度与单腔故障过渡态防死锁经典理论 |
| **动态时长预测** | **GlobalFoundries (WSC 2023)** | 注意力机制深度学习（Attention-DL）预测沉积区动态加工时长（MAE 较静态表降 **43.1% CVD / 50.8% MDX**） |
| **PVD FDC 监控** | **Chang et al. (2023, *IEEE TSM*)** | TaN PVD 靶材全生命周期 FDC 监控（微拉弧与靶电压畸变检出） |
| **IM 节能与良率** | **Fraunhofer IISB 综述** | 集成量测（IM）赋能沉积 APC 在薄靶材场景节约 **5%–10%** 靶材消耗 |
| **上游时间窗门控** | **WSC**（58 台 PVD 规模时间窗仿真研究） | 论证上游投料门控在牺牲微量短期利用率下压降 Flow Factor 高达 **25%** |

### B 级：主流 300 mm 设备原厂公开规格 <span class="ev ev--b">B 原厂规格</span>

- **Applied Materials (AMAT)**：Endura / Endura2 / Endura iLB（双级真空串联集群）、Producer GT / SE（Twin-Chamber 双腔共享与 FCVD / Black Diamond）、Centura（4 独立腔）、Olympia（空间 ALD）、Raider（ECP）。
- **Lam Research**：VECTOR（MSSD 4 站 PECVD）、ALTUS（非对称 W/Mo-ALD）、SOLA（UVTP）、SABRE / SABRE 3D（ECP 多槽并行 + 共享镀液箱）。
- **ASM International**：XP8（最多 4 组双腔模块 / 8 独立小容积腔）。
- **Tokyo Electron (TEL)**：NT333（半批量空间 ALD，6 片 × 2 腔 = 12 片转盘）。

### C / D 级：工程估算与须厂内标定项 <span class="ev ev--c">C 案例/估算</span> <span class="ev ev--d">D 厂内标定</span>

- 须厂内标定项：PVD 靶材 `Break-in / Stable / Warning / EOL` 具体 kWh 分段阈值、各 CVD 配方 $T_{\max}$ 累计膜厚干洗上限、AlN 加热盘跨温区切换惩罚权重、ECP 安培小时（Ah）门控阈值、TEL NT333 最大组批等待时间与 `Wet→ALD / PVD→ECP / ECP→Anneal→CMP` 三条跨区 Q-time 上限。

---

相关：[TF 薄膜区派工档案](index.md) · [Cluster 拓扑降级、Dedication 与靶材寿命](01-dedication与靶材.md) · [膜厚 R2R/VM 闭环、跨区 Q-time 与返工治理](02-膜厚反馈与返工.md) · [ECP 与半批量 ALD 调度](03-ECP与半批量ALD调度.md) · [Thin Film 薄膜沉积工艺基础](../basics/tf.md) · [CMP 研磨区派工档案](../cmp/index.md) · [方法论 · 指标体系](../method/metrics.md)
