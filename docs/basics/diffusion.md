---
title: Diffusion 扩散与热处理工艺基础
description: 半导体前道扩散、热氧化、退火与批处理 LPCVD（Diffusion & Furnace）工艺原理、Deal-Grove 与 Fick 热预算模型、立式炉管 vs 单片 RTP 架构、石英舟与滑移位错机理及其向 RTD 调度约束的完整映射。
lab: diffusion
---

# Diffusion 扩散与热处理工艺基础

<div class="keyline" markdown>

**扩散与热处理（Diffusion & Furnace, DIFF）是晶圆厂内单步耗时最长、热预算最高、最具代表性的并行批处理（p-batch）制造区域。** 立式炉管巨大的热容与防硅片滑移位错的慢速升降温物理约束，迫使机台以 100–150 片（4–6 FOUP）为批次同进同出，由此决定了 Diff 区几乎所有 RTD 调度难题：合批博弈、温区阶梯、槽位与控挡片映射、自然氧化 Q-time 及出炉波峰。 <span class="badge badge--done">1.0</span>

</div>

<div class="spec-grid">
  <div class="spec-card">
    <span class="spec-label">单炉装载容量</span>
    <span class="spec-val">100–150 片</span>
    <span class="spec-sub">4–6 FOUP 批处理（部分新一代可达 200 片）</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">单步整炉周期</span>
    <span class="spec-val">4–12 小时</span>
    <span class="spec-sub">为单片工序的 5–10 倍，进舟后不可抢占</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">工艺温度跨度</span>
    <span class="spec-val">400–1,200 °C</span>
    <span class="spec-sub">升温 ~1–1.5 h，降温受 1–3 °C/min 约束常超 2–3 h</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">Pre-Clean 前窗</span>
    <span class="spec-val">2–4 小时</span>
    <span class="spec-sub">HF 清洗后 10 min 即可再生 ~1.3 Å 自然氧化层</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页聚焦 **Diffusion 与炉管工艺物理、热预算模型、立式炉管与 RTP 设备架构及劣化机理**；如需直接查看 SRB/DBH/NACH 动态组炉算法、Wet-Diff Q-time 联动、温区阶梯 Campaign、Boat 槽位映射与避坑清单，请前往 **[Diffusion 区派工档案](../diffusion/index.md)**。

---

## 1 工艺定位与五大核心工艺

在现代 300 mm 晶圆厂中，Diffusion 区早已不仅承担传统的杂质热扩散，而是统筹了前道（FEOL）及部分后道（BEOL）中绝大多数**高热预算、长周期、高均匀性**的热生长、热处理与热壁批处理薄膜沉积工序。

### 1.1 五大工艺分类与 LPCVD 归属扩散区的物理原因

| 工艺大类 | 典型细分工艺 | 典型温度范围 | 核心气氛与气压 | 典型速率 / 耗时参考 | 核心器件用途 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **热氧化（Thermal Oxidation）** | 干氧（Dry Ox）、湿氧/氢氧合成（Wet / Pyrogenic Ox）、原位水汽生成（ISSG） | Dry: 850–1,200 °C<br>Wet: 800–1,100 °C<br>ISSG: 单片低压高温 | Dry：纯 $\text{O}_2$（常压）<br>Wet：$\text{H}_2\text{O}$ 或 $\text{H}_2+\text{O}_2$ 燃烧<br>ISSG：低压 $\text{H}_2/\text{O}_2$ 自由基 | 1,000 °C 下（100 nm 膜）：<br>Dry 约 8–15 nm/hr<br>Wet 约 60–100 nm/hr | 栅氧（Gate Oxide, 2–20 nm）、隧穿氧化层、STI/LOCOS 场氧（300–800 nm）、牺牲氧化层 |
| **热扩散推阱（Drive-in）** | 预淀积 + 高温推结（Two-step Diffusion） | 预淀积：775–850 °C<br>推阱：825–1,200 °C | 预淀积：$\text{POCl}_3$ 等杂质源<br>推阱：惰性 $\text{N}_2$（常压） | 恒温段常达数小时，结深随时间推移显著加深 | 深结形成、阱区推进（Well Drive-in）、降低表面掺杂浓度梯度 |
| **退火（Anneal）** | 炉管退火（Furnace Anneal）、致密化（Densification）、尖峰退火（Spike RTA）、毫秒退火（MSA） | 炉管：600–1,200 °C<br>Spike RTA：900–1,100 °C<br>MSA：近熔融表层瞬间加热 | 惰性气体（$\text{N}_2$、$\text{Ar}$）或氧化/氮化气氛 | 炉管：数十分钟至数小时<br>Spike RTA：<1.5 s<br>MSA：毫秒/微秒级 | 注入晶格损伤修复、杂质激活、介质膜致密化、应力调节 |
| **低压化学气相沉积（LPCVD）** | a-Si / Poly-Si、$\text{Si}_3\text{N}_4$（SiN）、LTO / TEOS / HTO（$\text{SiO}_2$） | LTO ~425 °C；a-Si 500–550 °C；Poly 580–650 °C；TEOS ~650 °C；SiN 700–850 °C；HTO 800–900 °C | 低压 0.1–10 Torr（典型 0.25–2 Torr）；$\text{SiH}_4$、DCS+$\text{NH}_3$、TEOS、DCS+$\text{N}_2\text{O}$ | a-Si 1–3 nm/min；Poly 6–20 nm/min；SiN 1.5–8 nm/min；HTO 5–10 nm/min | 栅电极、深沟槽保形填充、侧墙（Spacer）、氧化掩蔽层与刻蚀阻挡层 |
| **合金（Alloy / FGA）** | 合成气退火（Forming Gas Anneal） | 400–450 °C | $\text{N}_2/\text{H}_2$ 混合气（典型含 5%–10% $\text{H}_2$），常压 | 恒温典型 30–60 分钟 | BEOL 金属化后欧姆接触烧结，用氢原子钝化 $\text{Si}/\text{SiO}_2$ 界面悬挂键（降低 $D_{it}$） |

> [!NOTE] 为什么 LPCVD 归属 Diffusion 区而非 Thin Film（TF）区？
> 表面上看 LPCVD 长的是薄膜，但在晶圆厂组织与调度边界上它牢牢属于 DIFF 区，核心源于三条物理与设备同源性：
> 1. **激活能源与热预算同源**：LPCVD 纯粹依赖 550–900 °C 高温热分解（而非 TF 区 PECVD 的低温射频等离子体），因此只能用于金属互连形成前的 FEOL 高热预算段；
> 2. **机台形态完全同源**：LPCVD 在 0.1–10 Torr 低压下极大地拉长了气体分子平均自由程，抑制气相均相成核，使表面反应成为限速步骤（Reaction-Rate Limited），从而允许 100–150 片晶圆紧密排布在**立式热壁炉管**中同时沉积并获得接近 100% 的保形性；
> 3. **调度范式完全同源**：与热氧化/炉管退火一样，LPCVD 面临相同的合批（p-batch）、慢速升降温、槽位控挡片与 Pre-Clean Q-time 约束，而与 TF 区的单片/多腔 Cluster Tool 截然不同。

---

## 2 站内工序流与上下游微循环

立式炉管处于典型的 **「Pre-Clean 湿法清洗 → Diffusion 炉管批处理 → 冷却出舟 → Metrology 控片量测 / 下游刻蚀光刻」** 循环中。单炉必须依次穿越五个不可跳过、不可中途抢占的刚性物理阶段：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>Pre-Clean</strong><span class="zf-meta">RCA+HF 剥自然氧化</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>装舟与吹扫</strong><span class="zf-meta">Slot Map / O₂&lt;10ppm</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>分段升温</strong><span class="zf-meta">防滑移位错爬坡</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>恒温反应</strong><span class="zf-meta">氧化/推阱/LPCVD</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>慢降与冷却</strong><span class="zf-meta">1–3°C/min + N₂ 冷却</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>卸舟放行</strong><span class="zf-meta">控片 SPC + 波峰释放</span></div>
  </div>
  <div class="flowloop-return">Pre-Clean 出槽即启动 2–4 h Q-time 倒计时 · 出炉瞬间向 AMHS 与下游倾倒 4–6 FOUP（100–150 片）</div>
</div>

### 站内五大刚性节拍
1. **装片、进舟与吹扫检漏（Wafer Transfer, Boat-In, Purge & Leak Check）**：机械手按 Boat Map 将 100–150 片晶圆（含产品、Filler 与 Monitor）移载至石英舟，升入反应管后通高纯 $\text{N}_2$ 吹扫（典型将含氧量压至 **<10 ppm**）；LPCVD 还需抽真空与保压检漏。
2. **受控分段升温与热稳定（Controlled Ramp-Up & Thermal Stabilization）**：从进舟/待机温度（500–650 °C）缓慢爬升至目标温区并等待整舟边缘与中心达到热平衡。研究实测显示，传统 PID 从 650 °C 升温并稳定至 1,000 °C 仅此阶段即需约 **92 分钟**（先进模型温控 MBTC 可压至 **~47 分钟**）。
3. **恒温工艺段（Process Soak Time）**：通入反应气执行氧化、推阱、退火或气相沉积，耗时从数十分钟（薄氧、合金）到数小时（厚场氧、深推阱、高保形 SiN）。
4. **反应后吹扫与慢速降温（Post-Purge & Controlled Ramp-Down）**：排空反应气并以 **1–3 °C/min** 慢速降温至安全出舟温度（约 600 °C）。降温段同样贡献热预算且极易诱发滑移位错，因此耗时常长于升温。
5. **出舟、氮气冷却与卸片（Boat-Out, Wafer Cooling & Unload）**：石英舟降入底部低氧氮气装载腔，冷却至 FOUP 聚合物可承受的安全取片温度后由机械手分拣归盒。

### 上下游物理衔接与自然氧化前窗
- **上游（Wet Bench Pre-Clean）**：经稀 HF 氢钝化的裸硅脱离清洗槽后，会迅速与含氧超纯水及湿空气反应再生非晶态**自然氧化层（Native Oxide）**。Morita & Ohmi 与 Balazs 的经典实测表明：在含氧超纯水冲洗中仅 **10 分钟**即可长出 **~1.3 Å**（约半个单原子层）；暴露于常规湿空气 15 小时可达 **~5.1 Å**（干燥空气仅 0.2 Å）；仅超纯水溶氧差异（6 ppm vs 50 ppb）引发的亚单层变化就足以令后续 Poly-Si 沉积失效。因此 `Pre-Clean Track-Out → Furnace Boat-In` 通常强制锁定 **2–4 小时** Q-time（超敏感栅氧/化合物界面甚至收窄至 15–60 分钟）。
- **下游（Metrology / Etch / Litho）**：出炉后必须先将随炉上/中/下三点控片送量测（膜厚、方块电阻、颗粒），全部落入 SPC 限内整炉方可放行；同时单炉 4–6 FOUP 集中释放，若多炉同点出炉将瞬间击穿下游量测、清洗与 AMHS 天车缓冲。

---

## 3 核心工艺参数、热动力学与热预算模型

理解 Diff 区的调度硬约束，必须从三条经典热物理方程出发：氧化生长动力学、杂质扩散方程与热预算积分。

### 3.1 Deal–Grove 热氧化动力学模型

氧化过程包含氧化剂气相传输、穿过已有 $\text{SiO}_2$ 层的扩散以及在 $\text{Si}/\text{SiO}_2$ 界面的化学反应三步。氧化层厚度 $x_o$ 随时间 $t$ 的演进遵循 **Deal–Grove 方程**：

$$x_o^2 + A x_o = B (t + \tau)$$

其中 $B$ 为抛物线速率常数（扩散控制，激活能约 **1.2 eV**），$B/A$ 为线性速率常数（界面反应控制，激活能约 **2.0 eV**），$\tau$ 为初始氧化层等效时间偏移：
- **薄氧线性区**（$t + \tau \ll A^2 / 4B$，约 <100 nm）：$x_o \approx \frac{B}{A}(t + \tau)$，受硅片晶向（`(111)` 比 `(100)` 快约 **1.7 倍**）与重掺杂浓度影响显著，对 Pre-Clean 自然氧化层极其敏感；
- **厚氧抛物线区**（$t \gg A^2 / 4B$，>100 nm）：$x_o \approx \sqrt{B t}$，生长速率随厚度呈平方根衰减。例如 1,100 °C 干氧长 210 nm 即需约 3 小时纯氧化，因此厚氧常采用湿氧或“干-湿-干”复合配方以兼顾界面质量与机台产能。

### 3.2 Fick 扩散定律与热预算（Thermal Budget）

杂质推阱与退火中的掺杂原子扩散服从 **Fick 第二定律**，扩散系数 $D(T)$ 随绝对温度呈指数级阿伦尼乌斯增长：

$$\frac{\partial C}{\partial t} = D(T)\frac{\partial^2 C}{\partial x^2}, \qquad D(T) = D_0 \exp\!\left(-\frac{E_a}{k_B T}\right)$$

整个升降温与恒温曲线累积的有效扩散特征长度由**热预算（Thermal Budget）**积分表征：

$$\mathcal{B}_{\text{thermal}} = \int_{t_{\text{in}}}^{t_{\text{out}}} D\bigl(T(t)\bigr)\,dt \propto L_D^2$$

> [!IMPORTANT] 热预算的物理与调度含义
> 1. **为什么不能随意混炉**：不同配方的温度曲线 $T(t)$、爬坡速率与恒温时长直接决定了结深 $L_D$ 与氧化厚度的累积积分，哪怕恒温温度相同、仅降温速率不同，最终热预算也完全不同——这构成运筹学中**不相容工艺族（Incompatible Job Families）**的物理根源。
> 2. **为什么退火向 Spike RTA / MSA 演进**：先进节点源漏超浅结需要高温度实现高电学激活（激活能高），同时又要将 $L_D = \sqrt{D t}$ 压到纳米级以下抑制短沟道效应；炉管分钟~小时级热预算过大，必须把高温激活切分给秒级 **Spike RTA** 乃至毫秒级 **MSA**。

### 3.3 LPCVD 温度窗口与滑移位错安全边界

- **LPCVD 反应控制窗**：以 Poly-Si 为例，工业界将沉积温度精准锁死在 **~620 °C**：低于 550 °C 转为无定形硅（a-Si）；高于 650 °C 虽提速，却落入质量传输受限区（Mass-Transport Limited），$\text{SiH}_4$ 在流经整舟晶圆前即被耗尽，引发严重的舟内轴向膜厚不均。
- **滑移位错（Slip Dislocation）与慢速升降温**：在密排上百片 300 mm 晶圆的石英舟内，炉体辐射热优先被边缘吸收再向圆心传导。若升降温过快，边缘与中心的径向热弹性应力超过硅单晶临界切应力（**>900 °C 尤为敏感**），将在硅片内产生滑移带与晶格位错，导致 p-n 结漏电与光刻散焦。常规立式炉管因此将爬坡速率限制在 **数 °C/min 至 15–20 °C/min**，高温段进一步分段降至 **2–4 °C/min**，降温段压至 **1–3 °C/min**。

### 3.4 炉管产能特征的三大数学属性

上述热物理机制赋予立式炉管三个决定 RTD 模型的刚性特征：
1. **极长单步 RPT**：单炉 4–12 小时，为普通单片工序的 5–10 倍；
2. **加工时长近似与批量无关**：装 1 个 Lot（25 片）与装 6 个 Lot（150 片）的升降温与恒温时间完全相同（仅机械手装卸片随片数微调），不满批开炉等于永久销毁空槽对应的机台产能；
3. **严格不可抢占（Non-Preemptive）**：一旦进舟升温，整炉完成冷却出舟前绝不可中途插队、加片或取片。

---

## 4 主流设备分类与机台谱系

现代 300 mm 晶圆厂早已全面淘汰占地大、颗粒难控、气相耗尽严重的卧式炉管，演化出以**立式批处理炉管（Vertical Batch Furnace）**为底座、**小批量快温控炉管（Mini-Batch）**为缓冲、**单片快速热处理（RTP/RTA）**与**闪光/激光退火（MSA）**为超低热预算尖兵的四类热处理机群：

| 对比维度 | 立式大批量炉管（Vertical Batch） | 小批量炉管（Mini-Batch） | 单片快速热处理（Single-Wafer RTP / RTA） | 闪光灯 / 激光退火（Flash / Laser MSA） |
| :--- | :--- | :--- | :--- | :--- |
| **主流厂商与机型** | **TEL**：TELINDY PLUS™ / EVAROS™<br>**KE（国际电气）**：QUIXACE / AdvancedAce®-300 / Zestone<br>**ASM**：A412™ / SONORA®<br>**NAURA**（北方华创） | **TEL**：TELFORMULA™（短 TAT 架构） | **AMAT**：Vantage® Radiance® Plus<br>**Mattson**：Helios / Millios RTP | **SCREEN**：Flash Anneal<br>**AMAT / Veeco**：Laser Anneal |
| **单次装载容量** | 100–150 片（4–6 FOUP；EVAROS 最高 200 片） | ≤50 片（1–2 FOUP） | 1 片/腔（量产常配双并行腔） | 1 片/腔 |
| **加热架构与壁温** | 电阻丝热壁式（Hot-Wall），多温区辐射加热 | 低热容快速响应电阻加热器（Fast Ramp） | 高强度卤素/红外灯阵，冷壁式（Cold-Wall） | 毫秒闪光灯 / 微秒激光扫描，仅加热表层微米级 |
| **升降温速率** | 极慢：1–3 °C/min（降温）至 15–20 °C/min | 显著快于大炉管（低热容小舟） | 极快：50–250 °C/s（感应热壁型达 1,000 °C/min） | 瞬间近熔融态加热 + 体硅毫秒自冷却 |
| **典型周期与热预算** | 整炉 4–12 小时；**高热预算** | 显著缩短 TAT；中高热预算 | 秒级（Spike 峰宽 <1.5 s）；**极低热预算** | 毫秒至微秒级；**超低热预算** |
| **测温闭环方式** | 多点热电偶（Thermocouple）串级闭环 | 热电偶 + 快速温控模型（MBTC） | 多点红外高温计（如 7 点 100 Hz 闭环 + 发射率补偿） | 高速光学辐射测温与能量密度校准 |
| **典型产能（WPH）** | ~8–38 WPH（100–150 片 ÷ 4–12 h，随配方跨度极大） | 绝对 WPH 低于大炉管，以短周期换取低 X-Factor | 双腔 300 mm 机台可超 100 WPH | 高单片节拍，取决于扫描面积与腔数 |
| **核心工艺分工** | LPCVD（Poly/SiN/TEOS）、厚氧化、深推阱、批处理 ALD、合金 | 先进节点短 TAT 氧化/退火/CVD、高混合小批与 Hot Lot 分流 | 注入后 Spike 激活、硅化物（Silicide）、超薄 RTO / ISSG | 超浅结无扩散激活、3D 器件与背面低热预算激活 |
| **RTD 调度范式** | **并行批处理（p-batch）**：合批权衡、温区阶梯、槽位/控挡片、双舟提前锁批 | **轻量化批处理**：1–2 FOUP 即满，极适合承接急单压低尾延迟 | **单片串行/双腔调度**：零合批等待、冷壁低热记忆、关注连续供料 | **高节拍单片流**：类似光刻/刻蚀，关注能量校准周期 |

---

## 5 关键硬件子系统与物理劣化机理

解剖 300 mm 立式炉管的五大硬件子系统，就能看清每一条现场红线（满槽补挡片、双舟锁批、清管验机、出炉错峰）背后的物理与自动化根源：

### 5.1 石英舟 / 碳化硅舟与 Slot Mapping 物理边界
- **物理槽位冗余**：额定 100–150 片产品的立式炉管，实际石英舟物理槽位数通常略多（如某型 100 片 TELINDY PLUS 实配 **117 槽**），高温易蠕变工艺则改用**碳化硅（SiC）舟**并配合**舟旋转（Boat Rotation）**消除周向流场与辐射不均。
- **四类晶圆精密编排**：
  1. **端头挡片（End / Side / Baffle Dummy）**：常驻舟顶与舟底吸收炉口热散失边界效应。实证表明：900 °C 扩散时若装片端仅放 1 片挡片，虽然单片内方块电阻均匀性仍在 7% 以内，**整舟片间均匀性却恶化至 13%**；
  2. **补空挡片（Filler / Product Dummy）**：存放在内部缓存架专用 Dummy FOUP 中。不满批开炉时（如 100 片炉仅凑 75 片产品），必须自动填满空槽，防止空槽处表面积骤减引发局部气相耗尽畸变与辐射失衡；
  3. **随炉控片（Monitor / Control Wafer）**：按工艺规范单片精准插入石英舟**上、中、下（Top / Center / Bottom）**代表性温区（典型 3 片），出炉送量测确认均值与片间均匀性（典型 ±1%–2%）达标后整炉放行；
  4. **产品晶圆（Production Wafer）**：由 1+4 机械手以 **5 片并行（5-by-5）**高速移载，控片则自动切为 **1-by-1** 精准插槽。

### 5.2 多温区加热器与侧向进气（Multi-Zone & Side Injection）
- 反应炉沿轴向分为 **3–5 个及以上独立加热区**，采用内外热电偶串级闭环（如 Kokusai DJ-1206 配 5 组加热区热电偶 + 5 组超温保护 + 1 支 5 点串级热电偶）；
- LPCVD 炉管（如 ASM A412）配合**多高度侧向进气嘴（Side Gas Injectors）**抵消轴向气体浓度耗尽。这一硬件特性决定了跨温区切换存在显著**非对称热惯性**：升温可借电阻加热器与 MBTC 在 47–92 分钟收敛，而从 1,000 °C 降回 650 °C 受限于 1–3 °C/min 冷却速率（即便开启强冷风门 RCU Damper）常需 **2–3 小时以上**。

### 5.3 内部缓存架（Internal Stocker）与 GEM300 预备料
- 300 mm 炉管正面内置旋转式 FOUP 缓存架，典型容量 **10–22 个 FOUP**（TELFORMULA 10、Kokusai DJ-1206 16、TELINDY PLUS 18、EVAROS 22），用于解耦 OHT 天车搬运与炉管节拍；
- 主机通过 **SEMI GEM300 标准簇**实施全自动备料与槽位追踪：**SEMI E87**（载具扫描校验缺片/歪片）、**SEMI E40**（Process Job 绑定晶圆槽位与配方）、**SEMI E94**（Control Job 编排整炉执行与出炉分拣归盒）、**SEMI E90**（Substrate Tracking 单片轨迹追踪）。

### 5.4 双舟交替（Dual-Boat）与“提前锁批”隐蔽边界
- **单管双舟**（TELINDY PLUS 双舟版、Kokusai Zestone）与**双管双舟**（ASM A412 / SONORA）让 A 舟在炉内高温反应的同时，B 舟在底部低氧氮气腔（$\text{O}_2 < 10\text{–}100\text{ ppm}$）并行完成冷却、卸片与下一炉装片——只要配方耗时超过约 80 分钟，装卸与冷却开销即可被完全掩盖；
- **调度隐蔽约束**：双舟架构强制要求 RTD 实施**提前锁批（Advance Batch Commit）**。一旦机械手已开始向备用 B 舟装片，突发 Hot Lot 强行插队会触发耗时的退舟（De-boat）并增加颗粒与破片风险。

### 5.5 LPCVD 累积膜厚剥落与两级清管（Tube / Boat Clean）
- 热壁式 LPCVD 会在晶圆正反面、石英管内壁与石英舟表面同步堆积薄膜。以化学计量比 $\text{Si}_3\text{N}_4$ 为例，残余拉应力可达 **1,000–1,250 MPa**；当**累积沉积厚度（Cumulative Deposition Thickness）**越过工艺红线，膜层会因热膨胀失配龟裂剥落，引发爆片级颗粒污染甚至石英舟开裂；
- 产线依托两级闭环治理：
  1. **原位干法气相清管（In-Situ Dry Clean）**：通入 $\text{ClF}_3$（常用于 Poly-Si）或 $\text{NF}_3$ / 氯基气体在线刻蚀清管，MES/EAP 逐炉扣减剩余累积膜厚预算；
  2. **离线湿法拆换（Ex-Situ PM / Tube & Boat Swap）**：大保养降温拆出石英件送酸洗/HF 剥离并换装洁净备件；
  3. **严禁清洗后直跑产品**：必须经空管检漏 + 挡片润管 + 随炉控片验证（膜厚、方阻、颗粒全部落入 SPC），方可由 `PM/ENG` 释放回 `PRD`。

---

## 6 工艺特征 → RTD 调度约束总映射

下表将 Diffusion 区域的物理与硬件特征完整翻译为 CIM/RTD 调度约束，可直接跳转对应派工分幅深入学习建模与算法：

| 工艺 / 物理特征 | 转化出的 RTD 调度约束 | 约束性质 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| 100–150 片 p-batch、4–12 h 不可抢占、80% 负载曲棍球杆拐点 | 动态 MBS + MWT 超时强开 + Look-Ahead（DBH / NACH / BATC）合批决策；Hot Lot 强制拼炉（Piggybacking） | 策略优化 / 动态阈值 | [组炉与 SRB 规则](../diffusion/01-组炉与SRB.md) |
| Deal–Grove / Fick 积分决定不相容工艺族 | 严格 `Batch_ID` / Recipe Family 兼容性校验 + 专机优先（Least-Flexible Tube First） | P0 硬过滤 + 保护策略 | [Diffusion 区派工档案](../diffusion/index.md) · [组炉与 SRB 规则](../diffusion/01-组炉与SRB.md) |
| HF 清洗后分钟级自然氧化（10 min 长 ~1.3 Å，2–4 h 窗口） | Wet-Diff 上游门控（DBCTC WIP Cap）、虚拟预组批与上游重排（NACH+ / NARCH）、CQT 最高抢占 | 硬时间窗 / 跨区联动 | [Q-time 与温区 Campaign](../diffusion/02-Qtime与温区.md) |
| 1–3 °C/min 防滑移降温致非对称温度换型（升温 1 h vs 降温 2–3 h） | 机台温区预绑定 + 同温 Campaign + 锯齿状温度阶梯排序（Temperature Ladder）+ MBTC 矩阵同步 | 序列相关换型优化 | [Q-time 与温区 Campaign](../diffusion/02-Qtime与温区.md) |
| 端头/补空挡片防流场畸变、控片三点插入与双舟预装 | Slot Mapping 自动编排、Filler/Monitor 库存与复用寿命前置拦截、双舟提前锁批边界 | P0 辅助资源校验 | [Boat 与出炉波峰](../diffusion/03-Boat与出炉波峰.md) |
| LPCVD 高应力累积膜厚剥落（SiN 1,000–1,250 MPa） | 剩余累积膜厚硬卡控（防中途超限）、薄膜收尾吃干榨净、多炉清管窗口错峰（Staggering） | 硬上限 + 维护错峰 | [Boat 与出炉波峰](../diffusion/03-Boat与出炉波峰.md) · [避坑清单](../diffusion/04-避坑清单.md) |
| 单炉出舟 4–6 FOUP（100–150 片）集中倾倒 | 同配方炉管最小开炉间隔、出炉时刻下游负载与 AMHS 搬运能力前置预测 | 下游削峰协同 | [Boat 与出炉波峰](../diffusion/03-Boat与出炉波峰.md) |
| 单炉耗时极长 vs 突发宕机实时纠偏矛盾 | 后台 APS 滚动排程（统筹温区/清管/Wet 联动）+ 前端秒级 RTD（瞬时切机与 CQT 急救）双层架构 | 系统架构边界 | [Diffusion 避坑清单](../diffusion/04-避坑清单.md) |

---

相关：[区域工艺基础总览](index.md) · [Diffusion 区派工档案](../diffusion/index.md) · [Thin Film 薄膜沉积工艺基础](tf.md)
