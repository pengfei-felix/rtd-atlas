---
title: Thin Film 薄膜沉积工艺基础
description: 半导体前道与后道薄膜沉积（Thin Film, TF）四大技术机理（PVD/CVD/ALD/ECP）、核心工艺指标与法拉第镀铜方程、300mm Cluster Tool 物理拓扑与非线性降级、易损件与金属污染隔离及其向 RTD 调度约束的完整映射。
doc_type: "zone_process"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm"
semi_standards:
  - "SEMI E10"
  - "SEMI E79"
  - "SEMI E116"
  - "SEMI E157"
lab: tf
---

# Thin Film 薄膜沉积工艺基础

<div class="keyline" markdown>

**薄膜沉积（Thin Film, TF）是先进制程中工序道次最多、硬件拓扑最异构的增材制造区域。** 它涵盖 PVD、单/多站 CVD、ALD 与电化学镀铜（ECP），通过靶材 kWh 寿命、累计膜厚原位干洗、加热盘热惯性与 FEOL/BEOL 金属污染隔离从物理层锁死能力矩阵；其派工核心不是“找一台空闲机”，而是围绕复杂 Cluster Tool 拓扑求解**非线性降级、防批中干洗换靶、腔室匹配与跨区 Q-time 门控**。 <span class="badge badge--done">3.0</span> <span class="ev ev--a">A 文献/SEMI</span>

</div>

<div class="spec-grid">
  <div class="spec-card">
    <span class="spec-label">先进节点重入道次</span>
    <span class="spec-val">&gt;100 道</span>
    <span class="spec-sub">覆盖 FEOL / MOL / BEOL 全链路薄膜</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">沉积速率物理跨度</span>
    <span class="spec-val">0.3 Å/cyc – 200 nm/min</span>
    <span class="spec-sub">ALD 比 PECVD 慢 10–100 倍，瓶颈截然不同</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">CVD 原位干洗间隔</span>
    <span class="spec-val">1–5 µm（15–30 min）</span>
    <span class="spec-sub">NF₃ RPS 替代湿洗（4–8 h）提可用率 10%–20%</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">PVD 平面靶利用率</span>
    <span class="spec-val">25%–40%</span>
    <span class="spec-sub">沟槽深达 ~75% 须换靶，新靶烧靶耗时 ~4 h</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页聚焦 **TF 四大沉积机理、300 mm 主流 Cluster Tool 拓扑、非线性降级规律、耗材劣化与污染隔离物理**；如需直接查看腔体级调度、Dedication 与靶材寿命卡控、R2R/VM/FDC 闭环与跨区 Q-time 门控，请前往 **[TF 薄膜区派工档案](../tf/index.md)**。

---

## 1 工艺定位与四大沉积技术机理

薄膜沉积在晶圆表面构建纳米至微米级的**导体**（金属互连、阻挡层、功函数金属、接触插塞）与**绝缘体**（High-k 栅介质、侧墙、层间介质 ILD/Low-k、硬掩模）。与刻蚀（减材）相反，薄膜是**增材工艺**——厚度、均匀性或应力一旦失控，返工往往意味着整层剥离重做且可能损伤下层结构。

### 1.1 四大沉积技术机理全景

1. **物理气相沉积（PVD / 溅射 Sputtering）**
   - **机理**：在 1–10 mTorr 工艺气压与超高真空本底（先进 300 mm Endura 传输腔需维持 **$10^{-8}\text{–}10^{-9}\text{ Torr}$** 防 Ti/Ta 氧化）下，磁场约束的 $\text{Ar}^+$ 等离子体轰击 5N–6N 超高纯固态金属靶材（如 ≥99.999% Ti、≥99.9998% Ta、≥99.9999% Cu），将金属原子撞击溅射并凝结于晶圆；通入 $\text{N}_2$ 等反应气可实现反应溅射（如 Ta 靶沉积 TaN 阻挡层）。
   - **高深宽比演进**：常规溅射属视线传输（Line-of-Sight），深孔侧壁覆盖率差；现代机台普遍采用离化金属等离子体（IMP）或自离化等离子体（SIP）叠加晶圆射频偏压，垂直牵引带正电金属离子覆盖深沟槽底部并调节内应力。

2. **单 / 多站化学气相沉积（PECVD / HDP-CVD / SACVD / FCVD）**
   - **PECVD（等离子体增强 CVD）**：用射频等离子体裂解前驱体，将工艺温度压低至 **200–400 °C**（适应 BEOL 金属层热预算上限），沉积速率跃升至 **10–100 nm/min**（$\text{SiO}_2$ 典型 500–2,000 Å/min，$\text{SiN}_x$ 300–1,500 Å/min）。通过高频（13.56 MHz，偏张应力）与低频（100–400 kHz，增强离子轰击偏压应力）双频混频，可将 $\text{SiN}_x$ 应力宽范围调节于 **-1,000 MPa 至 +500 MPa**。多孔超低介电常数 Low-k（SiCOH, $k < 2.5$）沉积后常串联约 400 °C 的 **UV Cure（紫外热固化）**提升机械模量。
   - **HDP-CVD（高密度等离子体 CVD）**：运行在 200–450 °C、1–10 mTorr 并施加 300–1,000 W 晶圆偏压，依托**“边沉积边离子反溅射”**削平沟槽顶角悬垂（Overhang），在深宽比 **AR > 5:1** 的 STI/PMD/IMD 中实现无空洞填隙，但等离子体损伤风险最高。
   - **SACVD（次常压 CVD）与 FCVD（流动性 CVD）**：SACVD（TEOS/$\text{O}_3$）具自平坦化填隙能力；20 nm 以下面对 **AR ≥ 10:1–15:1** 极窄沟槽，FCVD 在 **<100 °C**（部分 <25 °C）低温下生成液态流动低聚物自底向上无缝填充，随后再经 300–550 °C 湿/干热退火与 UV 固化转化为致密氧化硅。

3. **原子层沉积（Thermal ALD / PEALD）**
   - **机理**：将 CVD 共流反应拆解为四个时间或空间隔离的自限制半反应循环：`前驱体脉冲（单分子化学吸附）→ 惰性吹扫 → 反应物脉冲（热 ALD 用 H₂O/O₃，PEALD 用等离子体自由基）→ 再次吹扫`。
   - **边界**：具备近 **100% 保形性**（可覆盖 AR > 50:1 乃至 100:1 三维结构）与 300 mm 全片 **<1% 非均匀性**；但常规介质速率仅 **0.5–2 Å/cycle**（金属亚单层可低至 ~0.3 Å/cycle），长 100 nm 需 500–2,000 循环、单腔耗时 **2–8 小时**（比 PECVD 慢 10–100 倍），故工程上严格限定于 <10–20 nm 超薄膜、High-k/Metal Gate、SADP/SAQP 侧墙，或中段（MOL）的**“ALD 钨成核 + CVD 钨体填充（$\text{WF}_6 + \text{H}_2$）”**混合路线。

4. **电化学镀铜（ECP / ECD）**
   - **机理**：在酸性硫酸铜镀液中将 $\text{Cu}^{2+}$ 还原沉积于连续导电的 PVD 铜种子层（Cu Seed）上。通过**曲率增强加速剂覆盖机理（CEAC）**精准配比三种有机添加剂——抑制剂（PEG + $\text{Cl}^-$）、加速剂（SPS，在凹面沟槽底部富集加速生长）与整平剂（Leveler，钝化顶部削减过镀起伏）——实现亚微米大马士革沟槽的无空洞自底向上超填充（Bottom-up Superfilling）。

### 1.2 TF 区域 CVD 与 DIFF 炉管 LPCVD 的工程边界

| 划分维度 | DIFF 炉管 LPCVD | TF 单片 / 多站 CVD（PECVD / HDP / FCVD） |
| :--- | :--- | :--- |
| **激活能源与温度** | 纯热能分解：**550–850 °C**（高热预算） | 射频等离子体 / 低温化学：**20–450 °C**（受 BEOL 400 °C 金属红线约束） |
| **制程位置** | 主要用于 **FEOL** 耐高温层（Poly-Si、高温 SiN、硬掩模） | 横跨 **FEOL / MOL / BEOL**（尤其金属互连后的介质与 Low-k） |
| **设备形态与节拍** | 立式热壁批处理炉管（100–150 片/炉，4–12 h） | 300 mm 多腔 Cluster Tool（单片并行或 4 站 MSSD，分钟级） |
| **膜质与速率** | 极致密、含氢极低、近 100% 保形、双面沉积；速率慢（1–10 nm/min） | 单面高速沉积（10–100 nm/min），应力/折射率可双频灵活调控 |

---

## 2 站内工序流与上下游微循环

TF 区域上下游紧邻湿法清洗（WET）、干法刻蚀（ETCH）、退火（DIFF/RTP）与平坦化（CMP），且存在三条全厂最严苛的跨区表面敏感 Q-time 走廊：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>Load Lock</strong><span class="zf-meta">抽真空入缓冲腔</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Degas / Pre-Clean</strong><span class="zf-meta">除水汽与原位去氧化</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>真空串联沉积</strong><span class="zf-meta">PVD/CVD/ALD/ECP</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Cooldown</strong><span class="zf-meta">控温冷却防应力</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>IM / Metrology</strong><span class="zf-meta">膜厚/应力/方阻闭环</span></div>
  </div>
  <div class="flowloop-return">三大跨区时间窗：Wet→ALD/CVD/PVD（防自然氧化） · PVD Cu Seed→ECP（防铜氧化空洞） · ECP→Anneal→CMP（防自退火失控）</div>
</div>

### 三条决定良率的跨区 Q-time 走廊
1. **Wet / Pre-Clean → ALD / CVD / PVD（防自然氧化再生）**：HF-last 清洗后的裸硅或金属接触面在空气中数十分钟至数小时即再生自然氧化层与有机污染，直接恶化栅氧可靠性与接触电阻，须依靠上游门控与 $\text{N}_2$ Purge FOUP 管控。
2. **PVD Cu Seed → Cu ECP（防铜种子层氧化致空洞） <span class="ev ev--a">A 文献/SEMI</span>**：超薄铜种子层极易氧化，导致方阻攀升与电镀润湿劣化，最终在细沟槽与 TSV 中形成致命空洞（Voids）。专利实测显示：无氮气保护的铜种子层暴露 12 h 方阻即由 **38.98 $\text{m}\Omega/\text{sq}$** 骤升至 **45.5 $\text{m}\Omega/\text{sq}$**，而持续 $\text{N}_2$ 吹扫或 $\text{H}_2/\text{N}_2$ 等离子体还原可将稳定窗口延展至 20–48 h。
3. **Cu ECP → Anneal → Cu CMP（防铜晶粒自退火离散） <span class="ev ev--a">A 文献/SEMI</span>**：电镀铜膜在室温下即发生自发再结晶——**自退火（Self-Annealing）**（数小时内电阻率可下降 ~23%，24 h 内晶粒显著长大）。实验证实：退火粗晶与随机织构铜的 CMP 去除率比强 `<111>` 织构铜高出约 **50%**。若电镀后静置时间离散直接进 CMP，将引发严重碟形凹陷（Dishing）失控，详见 [CMP 化学机械抛光工艺基础](cmp.md) 与 [TF 02 · 跨区 Q-time](../tf/02-膜厚反馈与返工.md)。

---

## 3 核心工艺参数与产能 / 质量权衡模型

### 3.1 核心物理参数与调度约束映射

- **沉积速率与瓶颈归属**：单片理论周期等于目标膜厚除以沉积速率，再叠加抽真空、稳温、吹扫与机械手传输开销。高速 PECVD（500–2,000 Å/min，市场评估基准可达 **~200 WPH**）常受限于机械手节拍与腔室并行度（Transport-Bound）；时间序列单腔 ALD（0.5–2 Å/cycle）则长期处于刚性工艺受限（Process-Bound）。
- **电化学镀铜法拉第时间方程**：ECP 单片镀槽驻留时间由法拉第电解定律线性锁定：

$$t = \frac{h \cdot n \cdot F \cdot \rho}{\eta \cdot J \cdot M}$$

式中 $h$ 为目标铜厚（cm），$n = 2$ 为 $\text{Cu}^{2+}$ 转移电子数，$F = 96{,}485\text{ C/mol}$ 为法拉第常数，$\rho = 8.96\text{ g/cm}^3$ 为铜密度，$\eta$ 为阴极电流效率，$J$ 为电流密度（$\text{A/cm}^2$），$M = 63.55\text{ g/mol}$ 为摩尔质量。

> [!WARNING] 量纲换算防错提示（易错 100 倍！）
> 电镀工艺卡通常以 $\text{A/dm}^2$（ASD）给出电流密度，代入 CGS 单位公式前**必须除以 100**：
> **$2\text{ A/dm}^2 = 0.02\text{ A/cm}^2$**（因为 $1\text{ dm}^2 = 100\text{ cm}^2$）。
> 按此换算，在 $2\text{ A/dm}^2$（$0.02\text{ A/cm}^2$）、95% 效率下镀 $10\text{ }\mu\text{m}$（$10^{-3}\text{ cm}$）铜约需 **23.9 分钟（~24 min）**；若误代为 $2\text{ A/cm}^2$ 则结果会缩水 100 倍。提高电流密度虽可提速，但会破坏添加剂超填充平衡并诱发空洞，故只能靠多镀槽并行提升 WPH。

- **均匀性（WIWNU / WTWNU）与腔室匹配**：先进 ALD 要求全片非均匀性 **<1%**，PECVD 基准通常 **≤±3%**，Endura 300 mm 工艺指标显示 IMP Ti 与 SIP Cu 片内分别控在 **≤6%** 与 **≤5%（1σ）**。由于各腔喷淋头老化、射频阻抗漂移与靶材刻蚀沟槽不同步，腔间差异直接迫使产线引入 **Chamber Dedication** 与腔级 R2R 预补偿。
- **应力、折射率与方阻**：残余张应力过高致薄膜龟裂，压应力过高致晶圆翘曲（冲击下游光刻套刻）；折射率（$\text{SiO}_2$ $n=1.45\text{–}1.47$，$\text{SiN}_x$ $1.8\text{–}2.1$，Low-k ≈1.37）与电阻率（退火电镀 Cu ~1.85 µΩ·cm，PVD Cu ~3.0 µΩ·cm）对气配比与真空微漏极度敏感，要求高频控片与 FDC 实时熔断。

### 3.2 典型工艺层工程量级与调度复杂度对照

| 典型工艺层 | 核心沉积路线 | 关键窗口与指标 | 产能与瓶颈特征 | RTD 调度核心约束 |
| :--- | :--- | :--- | :--- | :--- |
| **FEOL High-k / Metal Gate** | Thermal ALD / PEALD（$\text{HfO}_2$、TiN/TaN） | 膜厚 <2–10 nm；WIWNU <1%；近 100% 保形 | 0.5–2 Å/cycle，依赖 8 腔集群或空间 ALD；工艺受限 | **极高**：Wet→ALD 严苛 Q-time；FEOL Non-Cu 隔离；严格腔室匹配 |
| **Spacer & Hardmask** | PEALD（SADP/SAQP 侧墙）+ PECVD（SiON/a-C） | 应力 -1,000 至 +500 MPa；RI 匹配曝光波长 | PECVD 高产能（~200 WPH 级）；PEALD >20 nm 经济性急剧恶化 | **高**：多温区/多配方切换频繁，需强 Campaigning 与 $\text{NF}_3$ 干洗管控 |
| **STI / PMD / ILD 填隙** | HDP-CVD（AR >5:1）+ FCVD（AR ≥15:1）+ 固化 | 无空洞无缝填隙；FCVD <100 °C 后须 300–550 °C 固化 | HDP 同步反溅射、FCVD 串联后固化，依赖 Twin-Chamber 提效 | **高**：Twin-Chamber 双腔共享降级联动；FCVD→固化串行 Q-time |
| **MOL 接触孔与 W/Mo 插塞** | PVD/CVD Ti/TiN + ALD W 成核 + CVD W 体填充（前沿 Mo ALD） | 低氟残留、低张应力、高 HAR 无空洞 | MSSD 4 站单腔串联成核与体填充，显著压缩等效节拍 | **极高**：MSSD 首站宕机整腔停摆；含氟/无氟体系隔离；高频干洗 |
| **BEOL Low-k + CuBS + Cu ECP** | PECVD Low-k（+UV）→ 真空串联 PVD TaN/Ta/Cu Seed → ECP（+退火） | Low-k $k<2.5$；UHV 本底；Cu 防氧化；三添加剂超填充 | PVD 受瓶颈腔制约；ECP 按法拉第定律驻留，多槽并行 | **极高（全区最复杂）**：BEOL Cu 隔离；靶材 kWh 与烧靶错峰；双段跨区 Q-time |

---

## 4 主流 300 mm Cluster Tool 架构与非线性降级拓扑

300 mm TF 机台绝非均质的“平行单腔服务器”，而是演化出**四大物理拓扑**，直接决定了单腔宕机时的非线性产能折损规律：

| 主流厂商与核心平台 | 覆盖工艺 | 核心物理拓扑 | 单腔 / 单站宕机时的非线性降级规律 |
| :--- | :--- | :--- | :--- |
| **AMAT Endura / Endura2 / Endura iLB** | PVD（CuBS、Ti/TiN、Co/Ru）、PVD/ALD 集成 | **双级真空串联集群**：Load Lock + Buffer 腔（Degas/Preclean/Cool）+ Pass-Thru + UHV Transfer 腔（4–6 工艺腔） | **串行瓶颈骤降**：例如 1 Pre-Clean + 2 TaN + 2 Cu Seed 配置中，掉 1 个 Cu Seed 腔整机产能**直降 50%**；掉唯一 Pre-Clean 腔则对应工艺产能**瞬间归零（折损 100%）** |
| **AMAT Producer GT / SE**（Black Diamond / FCVD / HARP） | PECVD、Low-k、FCVD、SACVD、UV Cure | **Twin-Chamber 双腔共用**：最多 3 组双腔模块共 6 腔，同组两腔共享真空泵、气柜面板或热交换回路 | **成对联动折损**：单腔真空微漏或开腔维护常连带配对腔停机（3 组掉 1 组，产能**骤降 33.3%** 而非 16.7%），同组两腔须跑兼容配方并同步干洗 |
| **Lam Research VECTOR / ALTUS / SOLA** | PECVD（VECTOR）、W-CVD/ALD & Mo-ALD（ALTUS）、UVTP（SOLA） | **MSSD 四站顺序沉积**：单真空大腔内圆周排布 4 工位，中心旋转分度盘步进传片 | **强耦合整腔停摆**：ALTUS 非对称模式（1 站成核 + 3 站体填充）中，1 号站宕机令整腔 **100% 停摆**；对称 PECVD 屏蔽单站会破坏四站均化，多数厂禁 3 站降级跑货 |
| **ASM XP8**（Synergis / Eagle / JQCM / Dragon）& **AMAT Centura** | Thermal ALD / PEALD / PECVD / HDP-CVD | **独立多腔高并行集群**：XP8 最多 4 组双腔模块共 **8 个独立小容积反应腔**（每腔独立 8 路 MFC、双 RF、RPU）；Centura 为 4 独立腔 | **近似线性降级**：工艺受限时 8 腔掉 1 腔折损约 **12.5%**（高速薄层受机械手限制时折损更低）；但 8 腔独立温区、干洗与控片令 RTD 状态空间大幅膨胀 |
| **TEL NT333** & **AMAT Olympia** | 空间 ALD（Spatial ALD） | **空间分隔连续沉积**：Olympia 单腔空间气幕隔离（产能较时间型 ALD 提升 **>50%**）；**NT333 为半批量转盘**（每腔 6 片 × 2 腔 = 12 片同步） | NT333 引入 **6/12 片小批量组批（Mini-Batching）**权衡；空间气幕对前驱体隔离要求极高，通常高度专机专用 |
| **Lam SABRE / SABRE 3D** & **AMAT Raider** | 电化学镀铜（ECP / ECD） | **多镀槽并行 + 共享主镀液箱** + 在线 CVS 滴定 + 集成清洗/退火 | 单镀槽故障可软降级，但主循环镀液箱添加剂比例失衡波及整机；不同工艺镀液体系将机台群物理切分 |

---

## 5 核心易损件、腔体清洗与金属污染隔离

即便两台 300 mm 机台型号完全一致，以下五大硬件闸门也会从物理层彻底锁死其能力矩阵：

1. **PVD 靶材 kWh 寿命、烧靶与挡片打底（Pasting）**
   - 靶材材质（Cu/Ta/Ti/Co/Ru/Al）及同材质线圈/挡板将腔室物理锁死于单一金属层；平面磁控溅射形成环形刻蚀沟槽（Racetrack），靶材利用率仅 **25%–40%**（旋转靶 70%–85%），沟槽逼近安全极限（示意参考约原始厚度 **75%**）必须换靶，防止击穿背板污染。
   - 经优化的 Endura 产线靶材寿命可达数千至上万 kWh；换新靶后须执行约 **4 小时**功率爬坡**烧靶（Burn-in）**清除表面氧化与脱气；日常则需周期性旋入内置挡片（Shutter Disc）执行**粘附打底（Pasting）**锁住内壁松散沉积膜防剥落。
2. **CVD / ALD 喷淋头、MFC 气路与前驱体供给**
   - 单腔 MFC 通道数（典型 6–8 路）硬性限定可跑化学配方；固态或低蒸汽压前驱体（如 Mo、High-k 金属有机源）需专用汽化器或 Sub-fab 升华柜。
   - 行业运维估算 PECVD 喷淋头每 **500–800 RF 小时**即需更换（单件约 8K–20K USD），是满产阶段最关键的备件节拍约束之一。
3. **AlN 加热盘热惯性与温区池**
   - 300 mm CVD/ALD 腔室采用大热容氮化铝（AlN）陶瓷加热盘维持全片 ±2 °C 均匀性。虽单晶圆热时间常数仅 ~25 s，但陶瓷盘跨温区升降温（尤其高温向低温自然冷却）热滞后极大，且在 Twin-Chamber/MSSD 中牵连整组腔室，因此 Fab 通常将腔室绑定至固定温区池。
4. **RPS $\text{NF}_3$ 原位干洗与润腔（Seasoning / Pre-coat）**
   - 内壁寄生沉积累积到 **1–5 µm**（高应力氧化硅可低至 **800 nm**，常规 PECVD 约 **1,000–2,000 片**）即会剥落爆粒。上游远程等离子体源（RPS）实现 >95% $\text{NF}_3$ 离解率，无需破真空仅需 **15–30 分钟**完成干洗（远优于传统 $\text{CF}_4/\text{O}_2$ 45–90 min 及拆腔湿洗 4–8 h + 4–12 h 抽真空复机，综合提升可用率 **10%–20%**）。
   - 干洗后裸壁残留氟元素且热辐射改变，必须执行**润腔预涂（Seasoning / Pre-coat，如预沉积 ~200 nm 同质膜）**消除首片效应（First-Wafer Effect）。
5. **金属污染硬隔离与化学体系切分**
   - Cu、Co、W 等金属杂质一旦交叉扩散将毒化前段晶体管栅氧与沟道，因此全厂强制执行 **FEOL Non-Cu 与 BEOL Cu** 物理隔离（机台、FOUP、传输路径、备件全隔离）；CVD/ALD 内部还须对含氟（$\text{WF}_6$）与无氟、掺杂（PSG/BPSG）与本征介质、Low-k 与 SiN 分腔或分机隔离，造成可用机台池高度碎片化。

---

## 6 工艺特征 → RTD 调度约束总映射

下表将 Thin Film 区域的物理与拓扑特征完整翻译为 CIM/RTD 调度约束，可直接跳转对应派工分幅深入学习建模与闭环治理：

| 工艺 / 物理特征 | 转化出的 RTD 调度约束 | 约束性质 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| Endura 串联 / Producer 双腔 / VECTOR MSSD / XP8 独立多腔 | 拓扑感知的非线性降级产能矩阵 + 驻留时间约束（RTC）校验 + 深度学习动态加工时长预测 | 能力模型 / 动态 WPH | [TF 薄膜区派工档案](../tf/index.md) · [Dedication 与靶材寿命](../tf/01-dedication与靶材.md) |
| FEOL Non-Cu vs BEOL Cu 及含氟/掺杂化学隔离 | 污染分区硬过滤 + 有限度同配方/同温区聚合（Bounded Campaigning + 防饿死上限） | 准入硬过滤 + 策略优化 | [Dedication 与靶材寿命](../tf/01-dedication与靶材.md) |
| 腔间喷淋头/射频/靶材沟槽差异导致的 WIWNU 偏移 | 三层 Dedication（工艺锁定 / Matching 组 / 软偏好）+ 软绑定配合 R2R 腔级预补偿 | 准入矩阵 + 软硬权衡 | [Dedication 与靶材寿命](../tf/01-dedication与靶材.md) |
| 靶材 kWh 寿命（含 4 h 烧靶）与 CVD 1–5 µm 累计膜厚干洗 | 批前剩余寿命硬卡控（防批中干洗/换靶）+ 残余寿命短批/薄层拼凑 + 同群错峰换靶（PM Staggering） | 准入硬卡控 + 错峰策略 | [Dedication 与靶材寿命](../tf/01-dedication与靶材.md) |
| 干洗后首片效应（200 nm 润腔）与周期性控片校验 | Seasoning 状态互锁 + 控片到期预警窗自然空隙穿插 + AMHS 提前预送挡控片盒 | 状态联锁 + 辅助调度 | [膜厚反馈与返工回路](../tf/02-膜厚反馈与返工.md) |
| 靶材/腔壁慢漂移、微拉弧与 O 型圈微漏 | R2R APC（d-EWMA/ADRC）+ IM/VM 闭环 + SEMI E157/EDA 腔室步骤级 FDC Auto Chamber Hold | 实时闭环 / 自动熔断 | [膜厚反馈与返工回路](../tf/02-膜厚反馈与返工.md) |
| Wet→ALD、PVD Cu Seed→ECP、ECP→Anneal→CMP 三条时间窗 | 跨区上游门控（Upstream Gating）+ 剩余宽裕度动态提权 + 下游腔室预留 | 硬时间窗 / 跨区协同 | [膜厚反馈与返工回路](../tf/02-膜厚反馈与返工.md) |
| 增材工艺返工需剥离重镀（占用 2–3× 资源） | 返工批资源系数建模 + Feedback Freshness 按事件重置 + 调参防批量放大护栏 | 产能扣减 / 风险控制 | [膜厚反馈与返工回路](../tf/02-膜厚反馈与返工.md) |

---

相关：[区域工艺基础总览](index.md) · [TF 薄膜区派工档案](../tf/index.md) · [ECP 与半批量 ALD 调度](../tf/03-ECP与半批量ALD调度.md) · [TF KPI 与文献索引](../tf/04-KPI与文献索引.md) · [CMP 化学机械抛光工艺基础](cmp.md)
