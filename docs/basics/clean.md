---
title: "Clean / Wet 湿法清洗工艺基础"
description: "半导体 300mm 湿法清洗与选择性湿法刻蚀（Clean/Wet）工艺原理、SPM/SC1/SC2/DHF/BOE/热磷酸精确化学反应机理、IPA/Marangoni 到超临界 CO2 干燥演进、Batch 与 Single-Wafer 架构对决及向 RTD 调度约束的完整映射。"
doc_type: "zone_process"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E79", "C28", "C30", "C44", "C90", "F63", "F75", "S17", "S21"]
---

# 00 · Clean / Wet 湿法清洗工艺基础

<div class="keyline" markdown>

**湿法清洗与选择性刻蚀（Clean / Wet, WET）是贯穿前道（FEOL）、中道（MEOL）与后道（BEOL）全流程的最高频工序枢纽与全厂 Q-time 咽喉。** 它以 $\le 10\text{ ppt}$ 级痕量金属与亚 20 nm 颗粒控制守卫器件电学良率，并在晶圆脱水干燥完成的那一秒，按下了全厂一半以上 Q-time 走廊的物理倒计时起点。 <span class="badge badge--done">3.0</span>

</div>

<div class="spec-grid">
  <div class="spec-card">
    <span class="spec-label">先进节点湿法步骤</span>
    <span class="spec-val">200–400 步 / 批</span>
    <span class="spec-sub">成熟制程 50–100 次，全厂重入最高频</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">前道药液金属与 UPW</span>
    <span class="spec-val">≤ 10 ppt</span>
    <span class="spec-sub">SEMI Grade 5 · UPW ~18.18–18.2 MΩ·cm (25°C极限，预警 18.05–18.1)</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">热磷酸选择比与硅窗</span>
    <span class="spec-val">Si₃N₄ : SiO₂ &gt; 80:1</span>
    <span class="spec-sub">165 °C 量产 60–100 ppm（超 120 ppm 析硅爆粒）</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">超临界 CO₂ 临界点</span>
    <span class="spec-val">31.1 °C / 7.38 MPa</span>
    <span class="spec-sub">表面张力 γ 归零，根除高深宽比图案倒塌</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页作为 `00 · 工艺物理与机台机理` 底座，聚焦 **WET 化学反应动力学、干燥毛细力学、Batch vs Single-Wafer 设备拓扑、CDS/Bath 退化与 Q-time 物理根源**；如需查看 Bath 四段门控与机会换液 SVG、五级污染池撕裂排队量化、无等待机械臂（HSP）、异步 QMS 门控与水化 KPI 文献索引，请前往 **[Clean / Wet 清洗区派工档案](../clean/index.md)**。

---

## 1 工艺定位与全流程三大物理属性

在 300 mm 晶圆厂中，热氧化、外延（Epi）、ALD/CVD 沉积、光刻、干法刻蚀、离子注入与 CMP 的前后几乎都紧贴湿法清洗或选择性湿法剥离。成熟制程全流程经历 **50–100 次**湿法工序，3nm/2nm GAA 逻辑与 200+ 层 3D NAND 更攀升至 **200–400 道**（占总工序步数的 25%–35%） <span class="ev ev--a">A 文献/SEMI</span>。

湿法化学体系的**三大第一性物理属性**直接塑造了 WET 区在 RTD 中的全部约束形态：
1. **化学自衰变与无等待过刻红线**：双氧水（$\text{H}_2\text{O}_2$）与氨水（$\text{NH}_4\text{OH}$）在高温槽内即使空载也会快速热分解挥发（100 °C 未补液 SPM 寿命仅 **~4 小时**），且晶圆在酸碱槽内多滞留数十秒即过刻损伤图形；
2. **强热力学与润槽惯性**：165–180 °C 热磷酸或高温 SPM 整槽排空换液（Dump & Fill）伴随漫长的注液、蒸发脱水升温、硅饱和润槽与控片复机，单次停机长达 **1–4+ 小时**；
3. **ppt 级洁净度单向排他性**：痕量 Cu、Fe、碱金属一旦回流前道栅氧界面即诱发栅击穿（GOI 失效）与结漏电，迫使机台群与载具按五级污染带刚性割裂。

---

## 2 站内工序流与上下游微循环 {#process-flow}

经典前道 RCA 衍生清洗序列在每两步酸碱化学槽之间均强制穿插高纯超纯水（UPW）快排溢流漂洗（QDR / OFR），防止强酸强碱直接中和暴沸或析出盐类结晶：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>装篮 / 入腔</strong><span class="zf-meta">50–100 片批 / 单片</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>去有机 / 剥氧化</strong><span class="zf-meta">SPM / DHF / BOE</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>UPW 隔离漂洗</strong><span class="zf-meta">QDR / OFR 冲酸</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>SC-1 / SC-2</strong><span class="zf-meta">去颗粒 + 螯合金属</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>终漂洗监测</strong><span class="zf-meta">电阻率 + 在线 TOC</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>无水印干燥</strong><span class="zf-meta">Marangoni / scCO₂</span></div>
  </div>
  <div class="flowloop-return">干燥完成（Dry-Complete）瞬间裸硅暴露空气，Pre-Gate / Pre-Diff / Pre-Epi 等硬 Q-time 走廊正式开始倒计时</div>
</div>

- **上游输入耦合**：承接干法刻蚀氟碳聚合物、铝刻蚀残余 $\text{Cl}^-$（吸潮即电化学断线）、高剂量注入 ~100 nm 碳化胶壳及 CMP 纳米磨粒浆料（Post-CMP 干涸硬化窗仅 **30–60 min**）；
- **下游输出耦合**：HF-last 疏水裸硅必须在 **1–8 小时**（极紧层 15–60 min）内进入炉管、外延或原子层沉积，且天然面临 **批量湿法槽（2–4 Lot）向大批量立式炉管（4–6 Lot）供料的容量错配**。

---

## 3 核心湿法化学机理与干燥毛细力学 {#chemistry}

### 3.1 六大主流湿法化学体系与反应边界

| 化学体系 | 配比与工作温区 | 核心去除机理 | 关键工艺劣化与调度痛点 |
| :--- | :--- | :--- | :--- |
| **SPM（Piranha 硫酸双氧水）** | $\text{H}_2\text{SO}_4 + \text{H}_2\text{O}_2$（2:1 至 4:1），**90–130 °C** | 强氧化消解重度有机物与碳化胶壳，生成 1.0–1.2 nm 亲水化学氧化层 | $2\text{H}_2\text{O}_2 \to 2\text{H}_2\text{O} + \text{O}_2\uparrow$ 剧烈热分解，未补液寿命 **~4 h**；高黏度硫酸漂洗不净吸潮会生成硫酸铵 **Haze 雾化缺陷** <span class="ev ev--a">A 文献/SEMI</span> |
| **SC-1（APM 氨水双氧水）** | $\text{NH}_4\text{OH}:\text{H}_2\text{O}_2:\text{H}_2\text{O}$（稀配 0.05–0.25:1:5），**45–75 °C** | 氧化-微刻蚀抬离颗粒，碱性 pH 下硅片与颗粒同带负 Zeta 电位靠**静电排斥**防再吸附；常辅以兆声波（Megasonic） | $\text{NH}_3$ 挥发与 $\text{H}_2\text{O}_2$ 分解致配比漂移（氨偏高恶化表面粗糙度伤 GOI）；**脆弱纳米鳍片/栅线必须禁开兆声波防图形击碎** |
| **SC-2（HPM 盐酸双氧水）** | $\text{HCl}:\text{H}_2\text{O}_2:\text{H}_2\text{O}$（1:1:5–6），**65–80 °C** | 强酸环境形成可溶性氯络合物溶解碱金属及 Fe/Cu/Al 过渡金属离子 | 酸性下颗粒与硅表面呈静电吸引，须依赖 $\le 0.05\text{ }\mu\text{m}$ PTFE 循环过滤，不可替代 SC-1 |
| **DHF / BOE（稀氢氟酸 / 缓冲液）** | DHF 5:1–1000:1；BOE 为 $\text{NH}_4\text{F}+\text{HF}$，室温 **20–25 °C** | 选择性剥离自然氧化层与牺牲 $\text{SiO}_2$；BOE 恒定 $\text{F}^-/\text{HF}_2^-$ 浓度保刻蚀均匀性（片内 $<1\%$） | HF-last 形成高活性 $\text{Si-H}$ 疏水表面，易吸附气液界面微粒并启动最严苛 **Native Oxide Q-time** |
| **热磷酸（Hot $\text{H}_3\text{PO}_4$）** | 80–85 wt% 浓磷酸，**160–180 °C** 回流沸腾 | STI 硬掩模与 3D NAND 牺牲层 $\text{Si}_3\text{N}_4$ 高选择比各向同性剥离（65–105 Å/min，对 $\text{SiO}_2$ 选择比 **>80:1**） | 见下述精确水解方程、沸点-水分耦合与 **60–100 ppm 量产硅浓度窗口（>120 ppm 背镀析出红线）** |
| **功能水与 BEOL 半水基溶剂** | $\text{DIO}_3$（臭氧水）、$\text{CO}_2\text{W}$；ST250 / EKC / 有机溶剂 **40–70 °C** | $\text{DIO}_3$ 环保去胶；$\text{CO}_2\text{W}$ 降电阻防静电腐蚀；半水基剥离 $\text{CF}_x/\text{CuF}_x$ 聚合物（Cu/Low-k 损 $<5\text{ Å/min}$） | BEOL 必须严控溶解氧（DO $<10\text{ ppb}$）与避光，防止**电偶腐蚀与光致铜离子迁移（Photo-assisted Cu Corrosion）** |

#### 热磷酸选择性剥离氮化硅的精确水解方程与溶解硅双边窗口 {#hot-phosphoric}
高温浓磷酸中，真正破坏 $\text{Si-N}$ 键的是水分子在质子催化下的亲核水解反应，生成精确配平的**磷酸铵**与**偏硅酸（硅酸水合物）**，同时伴随对 $\text{SiO}_2$ 的可逆副反应 <span class="ev ev--a">A 文献/SEMI</span>：

$$3\text{Si}_3\text{N}_4 + 27\text{H}_2\text{O} + 4\text{H}_3\text{PO}_4 \longrightarrow 4(\text{NH}_4)_3\text{PO}_4 + 9\text{H}_2\text{SiO}_3$$

$$\text{SiO}_2 + 2\text{H}_2\text{O} \rightleftharpoons \text{Si(OH)}_4$$

根据勒夏特列化学平衡原理，溶液中积累的溶解硅（偏硅酸/原硅酸）会强力抑制第二个副反应，从而大幅拉高 $\text{Si}_3\text{N}_4 : \text{SiO}_2$ 刻蚀选择比。该槽体因此成为全厂调度刚性最强的湿法单元：
1. **水分-沸点强耦合**：85 wt% 新鲜磷酸常压沸点约 158 °C，整槽换液后必须长时间加热蒸发脱水并自动微量补水（DIW Spiking）才能精准锁定 165 °C 沸点；
2. **石英槽壁 180–200 °C 热蚀上限**：内壁超 180 °C 磷酸会沿石英微裂纹加速腐蚀导致穿孔漏酸；
3. **溶解硅浓度双边窗口（量产安全窗 vs 饱和析出红线）** <span class="ev ev--a">A 文献/SEMI</span> <span class="ev ev--d">D 厂内标定</span>：
   - **下限（防咬穿氧化硅）**：新酸溶解硅 ~0 ppm 时对 $\text{SiO}_2$ 选择比极低（仅 ~30:1），严禁直跑产品，必须先投硅片假片**润槽（Seasoning）**或定量注入硅添加剂；
   - **量产稳态安全窗 vs 专利极限峰值**：在 165 °C 标准工况下，**量产线常规将溶解硅稳态控制在 `60–100 ppm` 安全操作窗**（靠 Bleed-and-Feed 排旧补新维持）；部分高选择比专利或 3D NAND 深层剥离配方会推高至 **`110–120 ppm` 极限峰值区**获取 >100:1 选择比，但 **165 °C 磷酸中硅的饱和溶解度极限就在 `~120 ppm`**——一旦越过 **120 ppm**（或局部温度跌落），硅酸即发生不可逆过饱和聚合与**氧化硅背镀析出（Silica Redeposition）**，在晶圆沟槽内沉积海量纳米胶体颗粒导致整槽报废！

### 3.2 干燥毛细力学与超临界 $\text{CO}_2$ 演进
高深宽比（AR $\ge 10:1$，间距 $d < 30\text{ nm}$）纳米结构脱水时，气液弯月面按 **Young–Laplace 方程**产生横向毛细拉应力 $\Delta P = \frac{2\gamma \cos\theta}{d}$ <span class="ev ev--a">A 文献/SEMI</span>。纯水表面张力高达 $72.8\text{ mN/m}$（20 °C），足以拉塌 FinFET 鳍片与 DRAM 电容柱。工业干燥历经三代跨越：
- **Spin Dry → IPA Marangoni / 低压表面张力梯度干燥（STG / HiLPD）**：以 IPA 蒸汽（$\gamma \approx 21.7\text{ mN/m}$）构造表面张力梯度将水膜剥离，支撑至 1x nm 常规层；
- **表面改性（SMM）**：疏水硅烷化修饰使 $\theta \to 90^\circ$，增加腔内反应耗时；
- **超临界 $\text{CO}_2$ 干燥（$\text{scCO}_2$，$T_c = 31.1\text{ }^\circ\text{C},\ P_c = 7.38\text{ MPa}$）** <span class="ev ev--b">B 原厂规格</span>：用 IPA 置换水后转入高压腔注入超临界 $\text{CO}_2$，因超临界态**无气液相界面、表面张力 $\gamma \equiv 0$**，彻底根除图案倒塌，但引入了**常压湿洗腔向稀缺高压 $\text{scCO}_2$ 腔带液膜转移（防干涸零等待）**的机内瓶颈耦合。

---

## 4 Batch 批量湿法槽 vs. Single-Wafer 单片旋转清洗机对决 {#equipment}

| 对比维度 | Batch 批量浸泡湿法槽（Wet Bench） | Single-Wafer 单片旋转清洗机（Spin Cleaner） |
| :--- | :--- | :--- |
| **主流标杆机型** | **SCREEN**：FC-3100（HiLPD，650–1,000 WPH）、FC-821L；**TEL**：EXPEDIUS™ / i <span class="ev ev--b">B 原厂规格</span> | **SCREEN**：SU-3200（12 腔）、SU-3300/3400（24 腔）；**TEL**：CELLESTA™-i（20 腔）/ SCD（集成 $\text{scCO}_2$）；**Lam**：DV-Prime® / EOS® <span class="ev ev--b">B 原厂规格</span> |
| **物理拓扑与装量** | 线性串联化学/漂洗槽 + 2–3 台龙门机械臂（Hoist）；单篮 **50–100 片（2–4 Lot）** | 塔式叠层 8–24 腔并行 + 旋转卡盘 + 多层升降分流杯（Multi-Cup） |
| **标称峰值 vs 实测产能** | **30 min 长刻蚀（热磷酸）仍稳出 200–400+ WPH**，单位化学品与纯水 CoO 低 | 24 腔目录峰值标称达 **800–1,200 WPH** <span class="ev ev--b">B 原厂规格（极短配方目录峰值）</span>（常规多步药液+干燥配方实测约 300–650 WPH；若跑 30 min 长刻蚀上限跌至 **48 WPH**） |
| **交叉污染与背面保护** | 整篮共享循环药液，存在背面→正面颗粒/金属扩散及槽液记忆风险 | 单片喷淋新鲜药液（Single-Pass 或溶剂精馏），可单面保护背面/斜角，**零片间交叉污染** |
| **局部故障降级弹性** | **串联木桶效应**：唯一干燥槽、主 Hoist 或关键酸槽故障即整机 100% 停摆 | **并行优雅降级**：12/24 腔屏蔽 1 腔仍保 **91.7% / 95.8%** 产能（唯独稀缺 $\text{scCO}_2$ 高压腔坏 1 腔会腰斩产能） |
| **RTD 调度核心矛盾** | BATC-II 组批等待 vs 利用率、机内无等待 HSP 死锁、双维度 RBL 与换液停机 | 腔室 4 路 CDS 管线与 Multi-Cup 匹配、跨药液冲杯开销、**兆声敏感图形禁入**、$\text{scCO}_2$ 内瓶颈 |

---

## 5 CDS 供液、UPW 极限监控与 ESHS 高温防爆沸红线 {#cds-upw}

1. **CDS 管线与 Multi-Cup 硬锁能力矩阵**：前道 ppt 级管路强制采用符合 **SEMI C90** 低析出规范的高纯 PFA 阀件 <span class="ev ev--a">A 文献/SEMI</span>。单片清洗机单腔物理仅接 3–5 路药液且多层回收杯按**酸 / 碱 / 有机溶剂 / 含氟废液**物理隔离（防废液管内酸碱反应或有机混合爆炸），故同型号机台只要管路配置不同在 MES 中即不可互替。
2. **UPW 25 °C 热力学电阻率极限与多维水质联锁**：25 °C 下纯水仅由 $\text{H}^+$ 与 $\text{OH}^-$ 本征电离决定的理论电阻率极限为 **~18.18–18.24 MΩ·cm**（SEMI F63 / ASTM D5127 Type E-1.2/1.3 标准 <span class="ev ev--a">A 文献/SEMI</span>），产线在线电阻率稳态运行于 **~18.18–18.2 MΩ·cm**，预警/联锁下限通常设于 **18.05–18.1 MΩ·cm** <span class="ev ev--d">D 厂内标定</span>。但非离子态有机物与胶体硅不导电——抛光混床树脂末期或 **185 nm UV 杀菌脱碳灯管**光强衰减 <70% 时，电阻率仍高于 18.05 MΩ·cm 却已爆发有机物污染，故必须联锁**在线 TOC（$<1\text{ ppb}$，高敏达 $0.02\text{ }\mu\text{g/L}$）**、溶解氧（DO）与液相颗粒计。
3. **批量槽 Hoist 卡死分级 ESHS 安全红线**（SEMI S17 / S21 <span class="ev ev--a">A 文献/SEMI</span>）：
   - **常温稀酸/稀碱槽（DHF/BOE/SC-1）**：快排酸并大流量 UPW 溢流淹没终止过刻；
   - **高温浓硫酸 SPM（90–130 °C）与沸腾热磷酸（165–180 °C）**：**绝对严禁向热浓酸槽直冲常温超纯水！** 水入热浓硫酸剧烈放热、入 165 °C 热磷酸瞬间汽化暴沸将炸裂石英槽喷溅强酸。必须断加热、锁防护门强排风，能垂直提篮则移入温水漂洗，机械彻底卡死则宁可报废槽内 50–100 片晶圆也绝不违规冲冷水。

---

## 6 五级污染隔离带与 Native Oxide 走廊起点 {#6-五级洁净隔离native-oxide-生长与-q-time-走廊起点}

### 6.1 五级交叉污染物理与 MES 硬隔离带
1. **Level 1（FEOL Ultra-Clean）**：Pre-Gate / Pre-Oxide / Pre-Epi，SEMI Grade 5（单金属 $\le 10\text{ ppt}$ <span class="ev ev--a">A 文献/SEMI</span>），严禁任何金属、光刻胶或 CMP 浆料历史晶圆进入；
2. **Level 2（FEOL Standard / Strip）**：常规 SPM 去胶、STI 热磷酸剥 SiN，与 Level 1 物理分槽；
3. **Level 3（MEOL Contact / Refractory Metal）**：TiN / W / Co / Ru 接触孔清洗，严控电偶腐蚀，死锁隔离 Cu/Au；
4. **Level 4（BEOL Cu / Low-k）**：双大马士革刻蚀后与 Cu Post-CMP 清洗，与前道实行机台 + FOUP 双重物理死锁；
5. **Level 5（Backside / Bevel / Reclaim）**：背面薄膜剥离与控挡片再生，严防大颗粒污染正面图形。

### 6.2 Native Oxide 生长动力学与走廊起点
DHF/BOE 剥离氧化层后的 **HF-last Si(100)** 表面由 $\text{Si-H}$（及少量水洗 10 min 即水解脱落的 $\text{Si-F}$）钝化，暴露于洁净室湿空气数十分钟后即吸附水氧再生自然氧化层（详见 [Diffusion 工艺基础 §2.2](../basics/diffusion.md#native-oxide)）；低温选择性外延前表面残氧剂量更须严控在 **$\le 5\times 10^{13}\text{ atoms/cm}^2$** <span class="ev ev--a">A 文献/SEMI</span>。因此，**晶圆脱离干燥腔/干燥槽触发 `Dry_Complete` 硬件事件的精确毫秒，即为全厂 Pre-Diff / Pre-Epi / Pre-Gate 硬时间窗的法定零点**。

---

## 7 工艺特征 → RTD 调度约束总映射（对齐 P0–P4 仲裁序列）

| 工艺 / 物理特征 | 转化出的 RTD 调度约束 | P0–P4 仲裁层级 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| 五级污染带、CDS 管线/Multi-Cup 分流及纳米脆弱图形怕兆声空化击碎 | 五级洁净度死锁、腔室管路匹配与 **Megasonic-Free 敏感层禁入硬过滤** | **P0 硬约束过滤** | [Clean 派工档案](../clean/index.md) · [01 · Bath 寿命与合流](../clean/01-bath寿命与合流.md) |
| SPM ~4h 分解、热磷酸 60–100 ppm 量产硅窗（>120 ppm 析硅爆粒） | 时间/片数/在线浓度三源最保守 RBL 硬校验 + 升温尾声 OHT 预置润槽假片 | **P0 硬过滤 / P1 护栏** | [01 · Bath 寿命、组批合流与 HSP](../clean/01-bath寿命与合流.md) |
| HF-last 自然氧化（1–8 h）、Post-CMP（30–60 min）与 WET(2–4 Lot)→DIFF(6 Lot) 错配 | 虚拟 Pre-Gate + 异步 QMS（Kanban/MILP/RL）入口限流（P0/P1）；已入环濒危批 QTCR **P1 救窗** | **P0 门控 / P1 救窗** | [02 · Q-time 走廊起点与入口限流](../clean/02-走廊起点.md) |
| Hot Lot / 极紧 Q-time 批进批量槽面临凑批与换液长等待 | **P2 受控急单**直切 24 腔单片清洗机快车道（零凑批等待）或触发批量槽紧急半批放行 | **P2 受控战略急单** | [01 · Bath 寿命与合流](../clean/01-bath寿命与合流.md) |
| 批量槽 50–100 片浸泡 + 机内龙门机械臂无等待 HSP + 单腔跨药液冲杯 | BATC-II 前瞻合流、HSP 路径兼容簇连排（护瓶颈槽）、单腔同化学连跑减 Cross-Chemical Rinse、机会换液合并 | **P3 区域效率优化** | [01 · Bath 寿命与合流](../clean/01-bath寿命与合流.md) |
| 批量槽 Hoist 卡死 ESHS 红线 + UPW 水质波动（~3,181 L/片高水耗） | EAP 超刻自动 Hold、`Tool_Hold` 停派并**即时释放下游炉管 Kanban 令牌**；厂务水质预警联动关键层熔断 | **异常熔断与厂务闭环** | [02 · 走廊起点](../clean/02-走廊起点.md) · [03 · 水化指标与文献](../clean/03-水化指标与文献索引.md) |

---

相关：[区域工艺基础总览](index.md) · [Clean / Wet 清洗区派工档案](../clean/index.md) · [03 · 水化指标与文献索引](../clean/03-水化指标与文献索引.md) · [约束模型](../method/constraints.md)
