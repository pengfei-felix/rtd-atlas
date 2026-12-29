---
title: "Bath 寿命、微池排队、组批合流与 HSP 调度"
description: "Clean/Wet 区域 Bath 四段寿命模型与 Opportunity Dump & Fill 时序图谱、五级污染撕裂微池的 Kingman 排队惩罚量化、单腔跨药液冲杯与兆声敏感禁入、BATC-II 合流及无等待 HSP 内外耦合模型。"
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E87", "E90", "E94", "C30"]
---

# 01 · Bath 寿命、微池排队、组批合流与 HSP 调度

<div class="keyline" markdown>

**Bath 是“看不见的非线性化学退化资源”，五级污染带把大机群撕裂为脆弱的 2–4 台微池，而批量湿法槽更是“外部组批与内部无等待龙门机械臂（HSP）强耦合”的串行集群。** 脱离这三层物理骨架，任何只盯满篮率的组批策略都会在产线诱发微池爆仓、机械臂死锁、纳米图形兆声震碎与槽液末期缺陷爆发。 <span class="badge badge--done">3.0</span>

</div>

> 化学机理回链：SPM 双氧水热分解（~4 h）、热磷酸精确水解方程与 `60–100 ppm` 量产硅窗（`>120 ppm` 背镀析硅红线）详见 **[00 · Clean 工艺基础 §3.1](../basics/clean.md#hot-phosphoric)**。

---

## 1 Bath 四段寿命模型与 Opportunity Dump & Fill 时序协同

### 1.1 多源最保守有效剩余寿命（Tri-Source Conservative RBL）

与厚度可直接光学/机械测量的 CMP 抛光垫不同，湿法槽液同时遭受**空载时间热分解**（$\text{H}_2\text{O}_2$ 分解、$\text{NH}_3$ 挥发）与**过片负载污染累积**（颗粒、有机碳、溶解硅饱和）。工业级 Bath-Life Aware RTD 实时订阅 SECS/GEM 四路信号，强制取**最保守下界**做 P0 准入硬校验：

$$\text{RBL}_{\text{eff}}(b, t) = \min\!\Bigl(\text{RBL}_{\text{time}}(t),\; \text{RBL}_{\text{wafer\_cnt}},\; \text{RBL}_{\text{online\_conc}},\; \text{RBL}_{\text{particle\_gate}}\Bigr) \;\ge\; t_{\text{immersion}} + t_{\text{safety\_buf}}$$

| 寿命分段 | $\text{RBL}_{\text{eff}}$ 区间 | 质量特征与 RTD 派工门控动作 |
| :--- | :--- | :--- |
| **Stage 0：Seasoning（润槽期）** | 换液脱水升温中 / 硅 $<60\text{ ppm}$ | **P0 硬锁全部产品批**；仅热磷酸槽特有——升温尾声自动联动 OHT 预置硅假片润槽达 `60–100 ppm` 安全窗并跑通刻蚀率控片 |
| **Stage 1：Fresh（黄金鲜液期）** | **100% → 80%** | 洁净度最高、颗粒本底最低；**P3 高权重优先指派 Pre-Gate / Pre-Epi / 超薄栅前关键层**，“以调度优序换电学良率” |
| **Stage 2：Stable（稳态量产期）** | **80% → 30%** | 全量常规产品开放；后台依赖定量自动补液（Spiking）与 **Bleed-and-Feed（排旧补新）** 维持浓度与溶解硅平台 |
| **Stage 3：Warning（机会换液窗）** | **30% → 10%** | **P0 禁入 Level 1 极关键栅前层**；激活 **Opportunity Dump & Fill** 扫描器，寻找近期 WIP 波谷提前合并换液 |
| **Stage 4：EOL（寿命红线期）** | **$< 10\%$ 或浓度/颗粒越界** | 仅允许非关键剥膜或假片收尾，随即硬锁转入 `DUMP_FILL_HEATING`（停机 **1–4+ 小时**） |

<figure class="atlas-figure">
<svg viewBox="0 0 760 285" role="img" aria-label="Bath四段质量寿命门控曲线与被动归零换液对比Opportunity Dump and Fill机会窗口合并时序图">
  <defs>
    <style>
      .c-title { font: 600 13px var(--font-sans); fill: var(--fg); }
      .c-sub { font: 400 10.5px var(--font-sans); fill: var(--fg-muted); }
      .c-lbl { font: 600 11px var(--font-sans); fill: var(--fg); }
      .c-mono { font: 600 10px var(--font-mono); fill: var(--fg-secondary); }
      .c-small { font: 400 10px var(--font-sans); fill: var(--fg-secondary); }
    </style>
  </defs>
  <text x="16" y="21" class="c-title">Bath 四段寿命衰减曲线与 Opportunity Dump &amp; Fill（波谷合并换液 + OHT 假片预置）时序博弈</text>
  <text x="16" y="37" class="c-sub">反例（上）：被动等计数器归零恰撞上早高峰 Q-time 洪峰，停机 2.5h 引爆全走廊 · 正例（下）：Warning 段趁波谷提前合并换液</text>

  <!-- Upper Track: Naive Passive Dump at 0% hitting WIP Peak -->
  <rect x="24" y="52" width="716" height="84" rx="6" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1" />
  <text x="34" y="70" class="c-lbl" fill="var(--danger)">❌ 被动归零盲换（Passive EOL Dump）</text>
  <!-- Bath life blocks -->
  <rect x="34" y="80" width="110" height="26" rx="3" fill="var(--ok)" fill-opacity="0.24" stroke="var(--ok)" />
  <text x="89" y="97" text-anchor="middle" class="c-mono">Fresh 100→80%</text>
  <rect x="148" y="80" width="150" height="26" rx="3" fill="var(--primary)" fill-opacity="0.20" stroke="var(--primary)" />
  <text x="223" y="97" text-anchor="middle" class="c-mono">Stable 80→30%</text>
  <!-- Valley Idle burning H2O2 -->
  <rect x="302" y="80" width="96" height="26" rx="3" fill="var(--accent)" fill-opacity="0.18" stroke="var(--accent)" stroke-dasharray="3,2" />
  <text x="350" y="97" text-anchor="middle" class="c-mono">WIP波谷空烧22%→5%</text>
  <!-- Hits 0% right when Q-time wave arrives! -->
  <rect x="402" y="78" width="186" height="30" rx="3" fill="var(--danger)" fill-opacity="0.28" stroke="var(--danger)" stroke-width="1.6" />
  <text x="495" y="97" text-anchor="middle" class="c-lbl" fill="var(--danger)">换液+脱水升温+等假片 (2.5h 停摆!)</text>
  <rect x="592" y="80" width="136" height="26" rx="3" fill="var(--danger)" fill-opacity="0.12" stroke="var(--danger)" />
  <text x="660" y="97" text-anchor="middle" class="c-mono" fill="var(--danger)">6批Pre-Diff积压爆窗</text>
  <text x="495" y="125" text-anchor="middle" class="c-small" fill="var(--danger)">▲ 早高峰 Q-time 批次在 t=400 集中抵达，恰逢 RBL 耗尽锁槽，排队爆炸</text>

  <!-- Lower Track: Opportunity Dump & Fill during WIP Valley -->
  <rect x="24" y="148" width="716" height="102" rx="6" fill="var(--bg-subtle)" stroke="var(--primary-border)" stroke-width="1.3" />
  <text x="34" y="167" class="c-lbl" fill="var(--primary)">✅ RTD 机会窗口换液合并（Opportunity Dump &amp; Fill + OHT Pre-Staging）</text>
  <rect x="34" y="178" width="110" height="28" rx="3" fill="var(--ok)" fill-opacity="0.28" stroke="var(--ok)" stroke-width="1.3" />
  <text x="89" y="196" text-anchor="middle" class="c-mono">Fresh (优先栅前层)</text>
  <rect x="148" y="178" width="132" height="28" rx="3" fill="var(--primary)" fill-opacity="0.20" stroke="var(--primary)" />
  <text x="214" y="196" text-anchor="middle" class="c-mono">Stable (Bleed&amp;Feed)</text>
  <!-- Early trigger at 22% in WIP valley -->
  <rect x="284" y="176" width="134" height="32" rx="4" fill="var(--accent)" fill-opacity="0.26" stroke="var(--accent)" stroke-width="1.5" />
  <text x="351" y="191" text-anchor="middle" class="c-lbl" fill="var(--accent)">趁波谷提前合并换液</text>
  <text x="351" y="203" text-anchor="middle" class="c-mono">@RBL=22% 零排队代价</text>
  <!-- OHT Dummy Prestage -->
  <rect x="420" y="176" width="56" height="32" rx="4" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.3" />
  <text x="448" y="190" text-anchor="middle" class="c-mono" fill="var(--primary)">OHT预置</text>
  <text x="448" y="203" text-anchor="middle" class="c-mono" fill="var(--primary)">润槽控片</text>
  <!-- Fresh 100% ready right before Q-time peak! -->
  <rect x="480" y="176" width="248" height="32" rx="4" fill="var(--ok)" fill-opacity="0.26" stroke="var(--ok)" stroke-width="1.6" />
  <text x="604" y="196" text-anchor="middle" class="c-lbl" fill="var(--ok)">满血 Fresh (100% RBL · 80 ppm Si) 无缝吞吐早高峰洪峰</text>
  <text x="380" y="234" text-anchor="middle" class="c-small">同时合并同机台临期 SC-1/DHF 槽维护，并禁止夜间低谷过早配制高温 SPM 空槽白烧双氧水</text>

  <!-- Time Axis -->
  <line x1="34" y1="264" x2="728" y2="264" stroke="var(--fg-muted)" stroke-width="1" />
  <text x="34" y="278" class="c-mono">00:00</text>
  <text x="284" y="278" class="c-mono">04:30 (夜班WIP波谷)</text>
  <text x="480" y="278" class="c-mono">07:30 (Pre-Diff波峰到达)</text>
  <text x="728" y="278" text-anchor="end" class="c-mono">12:00</text>
</svg>
<figcaption>图 1 · Bath 四段寿命门控与机会窗口换液时序对比：牺牲波谷末期 15%–22% 残余槽液寿命主动合并换液，并由 OHT 提前在升温尾声把润槽假片与控片推抵 Load Port，即可彻底消灭早高峰 Q-time 撞车事故。</figcaption>
</figure>

---

## 2 五级污染隔离撕裂机台池的 Kingman 排队惩罚量化

生管与产能规划最常犯的算术错误，是把全厂 20 台湿法机台加总算“平均利用率 85%，产能充裕”。事实上，**五级金属/颗粒污染带**（Level 1 超洁净栅前 $\le 10\text{ ppt}$ 至 Level 4 BEOL Cu，见 [00 · §6.1](../basics/clean.md#6-五级洁净隔离native-oxide-生长与-q-time-走廊起点)）叠加 CDS 化学管路差异，将 20 台大池刚性撕裂为 **5–7 个仅含 $m = 2\text{–}4$ 台机台的独立微型专机池（Micro-Pools）**。

依据多服务台 $G/G/m$ **Kingman–Sakasegawa 排队近似方程** <span class="ev ev--a">A 文献/SEMI</span>：

$$\mathbb{E}[W_q(m)] \approx \left(\frac{c_a^2 + c_s^2}{2}\right) \cdot \frac{\rho^{\sqrt{2(m+1)} - 1}}{m(1 - \rho)} \cdot t_e$$

取典型高负载工况 $\rho = 0.85$、到达与服务变异系数 $c_a = c_s = 1.0$、平均批有效服务周期 $t_e = 25\text{ min}$，池规模撕裂带来的非线性排队惩罚对比惊人：

| 机台池拓扑形态 | 并行台数 $m$ | 稳态 $\rho=85\%$ 期望排队 $\mathbb{E}[W_q]$ | 1 台进入 3h 换液/宕机时的瞬时有效负载 $\rho_{\text{deg}}$ | 调度韧性与工程结论 |
| :--- | :---: | :---: | :---: | :--- |
| **理想无隔离共享大池** | $m = 20$ | **~2.9 min** | $0.85 \times \frac{20}{19} = \mathbf{89.5\%}$（平稳吸收） | 池化效应极强，几乎无排队感知 |
| **中等隔离池** | $m = 4$ | **~30.1 min（放大 10.4×）** | $0.85 \times \frac{4}{3} = \mathbf{113.3\%}$（队列持续发散） | 同池严禁两台重叠换液（必须 Staggering 错峰） |
| **超洁净/特种微型专机池** | **$m = 2$** | **~63.4 min（放大 21.9×！）** | $0.85 \times \frac{2}{1} = \mathbf{170.0\%}$（**瞬间爆仓崩盘**） | **1h Pre-Diff Q-time 必爆**；必须设计单向借机与 SW 溢流通道！ |

### 破解微池脆弱性的两条工业护栏
1. **同微池换液互斥锁（Intra-Pool Dump Mutex）**：同一 $m \le 4$ 微池内，RTD/MES 严禁两台机台同时进入 `DUMP_FILL` 或预防性 PM（强制拉开 $\ge 4\text{ h}$ 相位差）；
2. **高洁净向无金属次洁净受控单向借机（Controlled One-Way Borrow）**：当 Level 1 微池单机突发故障时，绝不允许 Level 3/4 含金属机台借入，但允许临时征用同无金属体系的 Level 2 机台**向上清洗升级**（执行整槽排空 + 过酸清洗 + TXRF/颗粒控片签核后临时挂入 Level 1，恢复后带 `valid_until` 自动退回）；反之若 Level 1 极空闲承接精选无胶无金属 Level 2 批次，亦须严守单向洁净审计。

---

## 3 单片多腔机的隐蔽约束：跨药液冲杯（Cross-Chemical Rinse）与兆声禁入

在 12–24 腔单片旋转清洗机（如 SCREEN SU-3400、TEL CELLESTA-i）上，整机高 WPH 依赖腔室级精细派工，RTD 必须显式管控三项腔室物理约束：

1. **兆声波敏感图形硬禁入（Megasonic-Free Qualification — P0 硬过滤）**：SC-1 配合兆声波（0.8–3 MHz 声空化微射流）对平坦晶圆去颗粒效率极高，但高能量空化气泡溃灭冲击波会直接震断 **先进 FinFET 薄鳍、EUV 高深宽比光刻/硬掩模细线、GAA 释放悬空纳米片及脆弱栅极堆叠** <span class="ev ev--b">B 原厂规格</span>。工艺主数据必须维护 `megasonic_damaged_sensitive = true` 标签，在 P0 层**硬性剔除配置兆声喷嘴或未切入二流体软雾化（Two-Fluid Soft Spray）安全模式的腔室**，绝不允许作为软权重折中！
2. **单腔多药液切换冲杯损耗（Cross-Chemical Cup/Line Rinse — P3 优化）**：通用腔室虽配 3–4 路升降回收杯（酸杯、碱杯、溶剂杯）与最多 4 路药液喷臂，但当同一腔室从酸性含氟配方切至碱性氨水配方（或有机半水基切水基）时，为防止杯沿残滴反应结晶生成盐雾微粒，机台控制器必须强制插入 **30–90 秒的自动冲杯与排风压差切换（Cup Rinse & Exhaust Purge）**。对于单步仅 60 秒的短清洗，频繁跨药液混派会隐性吞噬 **8%–15%** 的腔室有效产能——RTD 应在机台分配层引导同化学族批次成串入机。
3. **稀缺高压 $\text{scCO}_2$ 干燥腔内瓶颈同步**：在“前段 12 湿洗腔 + 后段 4–6 高压 $\text{scCO}_2$ 超临界干燥腔”异构机型（如 CELLESTA SCD）中，湿洗出片携带 IPA 润湿保护液膜移交高压腔**严禁等待超时（液膜挥发干涸即刻倒塌）**。一旦某高压腔屏蔽维修，整机瓶颈瞬间锁死在高压段，RTD 必须实时读取 EAP 活跃高压腔数动态下调该机有效 WPH 配额。

---

## 4 批量湿法槽 BATC-II 合流与无等待机械臂（HSP）内外耦合

### 4.1 外部组批：BATC-II“装不满可以走”准则
批量槽单篮装载 **2–4 Lot（50–100 片）**。不同于扩散炉欠载即永久损失 8 小时瓶颈机时，湿法槽单次流程仅 25–50 min，欠载主要多耗一份水电与槽液过片计数，远轻于拖爆 1–4 h Q-time 走廊。RTD 采用带在途就绪时间的 **BATC-II** 启发式，并硬嵌两条短路放行线：① 篮内任一已组合 Lot 的走廊松弛度不足以支撑等待下一同族 Lot 到达时，**立即欠载发篮**；② P2 Hot Lot 优先直切单片旋转清洗机快车道（`BT = 0`），仅在长刻蚀（如 30 min 热磷酸去 SiN，24 腔单片机上限仅 48 WPH 而批量槽达 200–400+ WPH）必须进批量槽时执行紧急半篮发车并拉同族普通批搭便车。

### 4.2 内部无等待机械臂调度（No-Wait HSP）与 Yang & Mönch (2025) 耦合逻辑
批次跨过 Load Port 进入批量湿法槽后，由 2–3 台同轨/分区龙门机械臂（Hoist）依次在 7–12 个串联酸槽、QDR 水洗槽与唯一干燥槽间抓篮移载。由于强酸刻蚀槽要求**严格无等待（No-Wait）或秒级驻留容差**（提篮晚 15 秒即过刻报废），这构成了运筹学著名的 **NP-hard 机械臂调度问题（Hoist Scheduling Problem, HSP）**（Leung et al. 2004 *Operations Research*；Liu & Jiang 2005；Lee et al. 2007 赋时事件图 TEG <span class="ev ev--a">A 文献/SEMI</span>）。

**Yang & Mönch（2025）** 针对并行批量湿法站的内外耦合研究揭示了外部 RTD 最易踩的建模盲区 <span class="ev ev--a">A 文献/SEMI</span>：
- **非静态三段式周期**：一篮晶圆在湿法槽内的实际占用节拍并非固定常数，而由与前后异构配方的槽位冲突交叠决定，必须分解为**启动填充段 $ts\_start_{j,k}$、稳态循环周期 $\pi_j$ 与收尾排空段 $ts\_close_{j,k}$**；
- **无等待周期可行域**：在赋时事件图（TEG）下，稳态最小系统周期受最慢关键回路（瓶颈槽浸泡 + 往返空驶搬运）支配，且机械臂在工步 $i$ 的松弛等待 $\omega_i^j$ 严受系统周期 $\pi_j$ 与下一无等待槽特征时间 $\theta_{i+1}^j$ 约束：

$$\pi_j \ge \max_{c \in \mathcal{C}_{\text{circuit}}} \frac{W(c)}{M(c)}, \qquad 0 \le \omega_i^j \le \gamma_{i+1}^j = \pi_j - \theta_{i+1}^j$$

- **RTD 侧三大解耦落地抓手**：
  1. **HSP 路径兼容簇连排（`hsp_recipe_cluster`）**：严禁按纯 FIFO 把“跳过第 2 槽短浸”与“占满第 2 槽长浸”的异构配方交替塞入同一台 Wet Bench，同簇连排可将交叠排空泡沫压缩 **20%–35%**；
  2. **瓶颈槽（Bottleneck Tank）节拍锚定**：将单步浸泡最长的热磷酸槽或唯一 HiLPD 干燥槽设为节拍鼓点（Drum），外部发篮间隔严格对齐 $\pi_{\text{bottleneck}}$，既不饿死瓶颈槽也不在槽内塞车死锁；
  3. **P0 禁止逆向回跳（No Backward Re-entry）**：物理固化的线性槽列中任何逆向跨槽回跳都会使同轨 Hoist 避碰窗口急剧塌缩，必须在配方认证阶段硬拦截。

---

## 5 WET 区机台与槽液核心数据契约 Schema（`wet_resource_state`）

| 字段名 | 类型 | 来源 | 工程含义与 P0–P3 派工用途 |
| :--- | :--- | :--- | :--- |
| `tool_id` / `arch_type` | `string` / `enum` | MES | 机台号；`BATCH_WET_BENCH` vs `SINGLE_WAFER_SPIN` vs `SW_SCCO2` |
| `cleanliness_tier` | `enum(L1..L5)` | MES | 五级污染隔离带标签（**P0 硬过滤**，跨级单向借机强绑 `valid_until` 与复机控片） |
| `bath_or_chamber_id` | `string` | EAP | 批量槽子槽号或单片机腔室号 |
| `cds_chem_mask` / `cup_types[]` | `bitmask` / `array` | 配置库 | 物理接入药液干线掩码与酸/碱/溶剂回收杯类型（**P0 硬匹配**） |
| `megasonic_mode` | `enum` | EAP/MES | `MEGA_ACTIVE / SOFT_TWO_FLUID_ONLY / DISABLED`（**P0 拦截纳米脆弱图形误入兆声腔**） |
| `rbl_eff_sec` / `rbl_pct` | `int` / `float` | EAP 聚合 | 时间、片数、在线浓度与颗粒四源取最小的有效剩余寿命及百分比 |
| `hot_phos_si_ppm` | `float` | 在线分析仪 | 热磷酸实时溶解硅浓度（**P0 硬守 `60–100 ppm` 量产窗，严禁 `>120 ppm` 过饱和析硅**） |
| `bath_stage` | `enum` | RTD 派生 | `SEASONING / FRESH / STABLE / WARNING / EOL / DUMP_FILL` |
| `intra_pool_dump_lock` | `bool` | RTD | 微池换液互斥锁（阻止 $m \le 4$ 微池内两台机同步排空换液） |
| `hsp_cluster_id` / `pi_steady_sec` | `string` / `int` | EAP/RTS | 当前批量槽活跃 HSP 配方兼容簇与稳态瓶颈发篮节拍 $\pi_j$ |
| `active_scco2_chambers` | `int` | EAP | 单片超临界机型当前健康高压干燥腔数（驱动整机有效 WPH 动态折算） |

---

相关：[Clean / Wet 清洗区派工档案](index.md) · [00 · Clean 工艺基础](../basics/clean.md) · [02 · Q-time 走廊起点与入口限流](02-走廊起点.md) · [03 · 水化指标与文献索引](03-水化指标与文献索引.md) · [辅助资源流转](../topics/support-resource.md) · [约束模型](../method/constraints.md)
