---
title: Sorter 晶圆分选与载具流转工艺基础
description: 300mm 晶圆分选机（Wafer Sorter）六大作业模式、端拾器与 OCR/SEMI T7 物理机理、EFEM/Load Port 拓扑与主流 OEM 平台、Cu/Non-Cu 隔离、N2 Purge 微环境及向 RTD 调度约束的完整映射。
lab: sorter
---

# Sorter 晶圆分选与载具流转工艺基础

<div class="keyline" markdown>

**晶圆分选/倒片机（Wafer Sorter）虽不改变硅片电学结构，却是 300mm 全自动晶圆厂维系批次重组、微环境换盒、挡控片配片与单片级血缘追溯的隐形交通枢纽。** 它在物理上打破了 300mm Fab 默认的“整盒 FOUP 原子搬运”假设，将单载具作业转化为受多端口同步、空盒水位与污染红线严格约束的多载具协同问题。 <span class="badge badge--done">1.0</span>

</div>

<div class="spec-grid">
  <div class="spec-card">
    <span class="spec-label">300mm 满载 FOUP 重量</span>
    <span class="spec-val">7.3–9.0 kg</span>
    <span class="spec-sub">空盒 4.2–5.4 kg，超人工高频搬运上限</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">纯传输 vs 分选 WPH</span>
    <span class="spec-val">300–550 vs 250</span>
    <span class="spec-sub">叠加对准（4–6.5 s）与 OCR 后节拍折半</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">微环境洁净等级</span>
    <span class="spec-val">ISO Class 1–3</span>
    <span class="spec-sub">内置 FFU + 化学滤网 + Ionizer + N₂ Purge</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">协议免倒片杠杆</span>
    <span class="spec-val">-12.5% AMHS</span>
    <span class="spec-sub">SEMI E94-1107 重定向消除测试片独立倒片</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页聚焦 **Sorter 六大作业物理机理、EFEM/OEM 硬件架构、Cu/Non-Cu 隔离与 $\text{N}_2$ Purge 微环境**；如需深入学习多 FOUP 同步与 Load Port 死锁防治、FOUP 空盒水位与 Stocker 分区联动、以及免倒片调度范式，请前往 **[Sorter / Stocker 区派工档案](../sorter/index.md)**。

---

## 1 工艺定位与隐形交通枢纽作用

从 200mm 迈向 300mm 世代，硅片直径扩大 50%（标准尺寸 $300 \pm 0.2\text{ mm}$、厚度 $775 \pm 20\text{ }\mu\text{m}$），单片重量翻倍；以 Entegris Spectra（26 槽）为例，空盒重 4.2 kg、满载达 7.3 kg，主流 25 槽 eFOUP300 空盒即达 5.4 kg，均远超人工高频搬运的人体工学极限。因此，全厂任何需要改变晶圆的**FOUP 物理归属、槽位次序、缺口朝向或洁净微环境**的操作，都必须在 ISO Class 1–3 级封闭微环境内由全自动 Wafer Sorter 完成。

在 400–800 道重入式制程中，Sorter 承担全厂三大枢纽职能：
1. **物料重组枢纽**：响应良率异常扣留、先导片（SAW）拆出、工程实验小批、以及按片厚/电阻率分级均质化（Homogeneous Grouping）需求，执行跨盒拆合批；
2. **单晶圆信息对齐枢纽**：载具级 RFID 仅追踪整盒去向，唯有 Sorter 通过正背面视觉读取激光刻号（OCR / SEMI T7），将物理硅片与 MES 单片血缘（SEMI E90）锚定对齐；
3. **污染与微环境切换闸口**：在 FEOL（非铜）与 BEOL（铜）边界、清洗周期届满节点以及防潮防氧化 $\text{N}_2$ 敏感层之前，执行受控换盒隔离。

---

## 2 站内工序流与上下游微循环

Sorter 跨越 MES（工单与血缘）、RTD（机台候派）、MCS（OHT 与 Stocker）、EAP（GEM300）与底层硬件 **SEMI E84**（光电并行握手）五层控制栈，其标准站内作业微循环如下：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>成套调盒</strong><span class="zf-meta">源盒 + 空/目标盒</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>E84 / E87 装门</strong><span class="zf-meta">读 RFID · 槽位映射</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>逐片搬运</strong><span class="zf-meta">对准 · OCR · 翻转</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>建新账实</strong><span class="zf-meta">E90 更新 · 闭门</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>分流回库</strong><span class="zf-meta">OHB / Stocker / 下站</span></div>
  </div>
  <div class="flowloop-return">必须同步协调多盒到达；前沿 Fab 正通过机台端 S16F11 洗牌与 E94-1107 重定向从源头削减独立倒片</div>
</div>

### 站内核心协议节拍
1. **E84 光电交接与 E87 载具校验**：OHT 与 Load Port 通过脱离 Host 独立运行的 16 信号（8 入 8 出）红外并行 I/O 完成交接（受 TP1–TP6 超时监控）；随后读取 FOUP RFID 并向 Host 校验污染等级与工单绑定。
2. **对接开门与光学槽位映射（Slot Map）**：门体打开同时扫描 25 槽位，实时检出有无片、斜插（Cross-slot）、叠片（Double-slot）或凸片（Protrusion），并上报 Host 校验。
3. **机械手逐片执行配方**：依据 SEMI E40/E94 Process Job 与 Control Job，按需经由预对准器（Notch 对准）、正背面读码器（M12/M13/T7）与翻转站，将晶圆准确落入目标 FOUP 指定槽位，每步同步刷新 SEMI E90 基板追踪状态（`AT SOURCE` → `AT WORK` → `AT DESTINATION`）。
4. **闭门脱扣与空盒回流**：完成全部晶圆搬运后关闭盒门，释放的空 FOUP 经 OHT 退回对应污染分区的 Stocker 或清洗站，重组后的批次进入下道工艺或量测站。

---

## 3 六大核心作业模式与物理机理

Sorter 的六类作业模式在机械路径、光学识别与微环境控制上存在本质差异，直接决定了其物理耗时与调度约束：

### 3.1 Split / Merge（拆合批）
- **Split（拆批）** 需 1 个源 FOUP 与 $k$ 个空 FOUP 同时在位，常见于异常片剔除、SAW 先导片拆出或小批并行加速；
- **Merge（合批）** 需 $m$ 个源 FOUP 与 1 个目标 FOUP 协同，常见于先导片回收、小批凑满批式炉管/清洗机以提升装载率。

### 3.2 Randomize / Shuffle（随机换槽）与精益随机化
若同一批 25 片晶圆连续多道工序按相同槽序（1→25）进腔，机台首尾片漂移会在固定晶圆上不断叠加，拉大晶圆间良率离散度。传统做法是进 Sorter 物理洗牌，但会显著推高 Cycle Time。ASMC 2010 提出的**精益随机化（Lean Randomization）** 借助工艺机台自身 EFEM 与 GEM300 `S16F11 // PRJobCreateEnh` 指令动态指定随机取放序：
- **模式 1**（顺序取、随机放回）、**模式 2**（随机取、顺序放回）、**模式 3**（随机取且随机放回）均以**近乎零额外周期和零 Sorter 产能**实现工艺序解耦；
- **模式 4**（加工完毕后再调用机台前端机械手单独洗牌）既拉长周期又阻塞并行取片，缺乏实用价值。
先进 Fab 通常在核心沉积机群落地模式 1–3，仅在未改造的跨模块边界保留 Sorter 物理换槽。

### 3.3 Notch Alignment（缺口对准）、Flip（翻转）与端拾器物理机制
300mm 硅片采用标准化 V 形缺口（Notch，深 $1.0^{+0.25}_{-0.00}\text{ mm}$、夹角 $90^\circ$）。预对准器（如 RORZE RA321）在补偿搬运偏心（$\pm 0.05\text{–}0.1\text{ mm}$）同时将 Notch 旋转至目标角度（$\pm 0.05^\circ\text{–}0.2^\circ$），单次耗时 **4–6.5 s**；高端机型还可在线筛查边缘崩边（Chipping）与微裂纹。晶圆翻转模块（Flip / Supinator Axis）用于背面读码或工艺翻面。搬运中四类端拾器（End-Effector）的物理边界如下：

| 端拾器抓取机制 | 物理固持原理 | 核心优势 | 颗粒/破片风险与约束 | 典型适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| **真空吸附式（Vacuum）** | 背面负压差大气压紧 | 固持力强，支持高速高加减速 | 接触背面有颗粒转移风险；依赖 -80 至 -90 kPa 真空源 | 背面接触容忍度较高的常规高速搬运 |
| **边缘夹持式（Edge-Grip）** | 外周边缘精密指夹（符合 SEMI E1.9 禁入区） | 极大减少表面接触与背面颗粒；支持洁净/脏片双夹位与翻转 | 边缘承受局部应力；对槽距净空与定位精度要求极严 | 先进节点高洁净度 Sorter 与预对准器 |
| **无真空被动式（Passive）** | 高洁净 PEEK 垫片或低接触机构（如 RECIF ACT）托举 | 零真空管路污染、低破片风险、维护简便 | 水平加减速上限受静摩擦力制约，需平滑伺服曲线 | 主流 300mm 低发尘 Sorter / EFEM |
| **伯努利/涡流非接触式** | 高速气流悬浮与吸附 | 几乎无物理接触，极适超薄（低至 $50\text{ }\mu\text{m}$）、大翘曲（$<8\text{ mm}$）或透明片 | 机构气路复杂，常需 SoftTouch 边缘辅助定位 | 先进封装 3D-IC、TSV、Taiko 减薄片、SiC |

### 3.4 OCR / SEMI T7 晶圆激光刻号读取
单片追溯依赖两套互补 SEMI 激光标识标准：人类可读的 **SEMI M12**（大字号）与专为 300mm 窄边设计的 **SEMI M13**（字高 1–2 mm，12 位总长约 16.431 mm，支持 5×9 单点或 10×18 双点密度）；以及背面机读二维矩阵码 **SEMI T7**（完整读取视场需 **31.0 mm**）。主流读码器（Cognex In-Sight 1740 系列、IOSS WID120）集成于预对准器上下双侧，按表面镀膜反射率差异化选型：如 IS-1740/1741 采用 622–633 nm 红光读常规 OCR/T7，而覆盖氧化物、氮化物或聚酰亚胺涂层的复杂反射层则需 **880 nm 红外 LED**（如 IS-1742）配合 0.10–127 ms 宽曝光提升首读率。

### 3.5 Dummy / Monitor / SAW 先导片配片与回收
- **Test / Monitor / Dummy 拼盒**：传统模式下，分散在不同 FOUP 的控片/挡片需经独立 Sorter 抽拼成“测试片套组（Test Wafer Kits）”，监控完毕再拆回原盒。前沿 Fab 沿双路径演进：硬件端引入**裸片存储分选一体机（Bare Wafer Stocker, BWS）**（如 RORZE BWS600 存 600 片、N2-BWS 最高存 3,200 片充氮裸片，Muratec CDWX），在封闭微环境内直接按需装盒归库；软件端则采用 **SEMI E94-1107 `MtrlOutSpec` 重定向模式** 在量测机台端直接动态合盒，彻底免除独立倒片。
- **SAW 先导片闭环**：本质为高优先级的“Split 拆 1–2 片先导子批 → 先行工艺与量测验证 → 与滞留 23–24 片母批在 Sorter 端 Merge 合批”闭环。

### 3.6 FOUP 换盒与 $\text{N}_2$ Purge 微环境动力学
先进节点中气态分子污染（AMC，如 HF、VOCs）、水汽（RH%）与 $\text{O}_2$ 会直接诱发晶圆缺陷与光刻胶漂移。Entegris（2017）针对 9.2 ppmv HF 污染对比了聚碳酸酯（**PC**）、碳粉填充聚碳酸酯（**PCCP**）与碳纳米管防潮阻隔材质（**EBMCNT/EBM**）的吹扫与水洗动力学，证实普通 PC 壳体单纯靠水洗已难以压制交叉污染，敏感层须升级低吸湿壳体（LMA+CF / EBM）并配四口扩散器 $\text{N}_2$/XCDA Purge FOUP。CIM/MCS 依据四项时间门限参数闭环调度自动充氮：
- **$T_1$**：单次标准氮气吹扫时长；
- **$T_2$**：FOUP 在非吹扫货架停留触发重吹扫的阈值；
- **$T_3$**：等待进入氮气吹扫的最大排队上限；
- **$T_4$**：超期后的重吹扫时长。

需高度警惕流体力学揭示的**开盖返潮效应**（JJAP 2006 / IEEE TSM 2018, 2026）：预充氮 FOUP 在 Load Port 开门瞬间，EFEM 顶部 FFU 下吹的洁净室潮湿气流会卷吸侵入盒内破坏低湿低氧环境；因此先进 Sorter 必须在 Load Port 集成**可升降在线 $\text{N}_2$ 吹扫气嘴**并严格限制敏感 FOUP 的开盖暴露时长。

---

## 4 吞吐量分化模型与核心能力约束

RTD 构建 Sorter 产能模型时，严禁套用厂商标称的单一“最高 WPH”，必须显式建模三项硬件物理约束：

1. **配方功能引起的吞吐断崖分化**：厂商公开 300mm 纯传输标称能力为 **300–550 WPH**（约 6.5–12 s/片），但以 InnoLas IL 2600 为例，纯传输达 **550 WPH**，切入分选模式即骤降至 **250 WPH**（200mm C&D 参考亦从 750 WPH 跌至 >350 WPH）。一旦叠加单次 4–6.5 s 预对准、曝光读码重试与晶圆翻转，有效节拍成倍拉长；虽有双预对准器交替掩盖部分延迟，RTD 仍须按“纯换盒 / 带 OCR 对准 / 含翻转”分档标定标准工时。
2. **多片并行手臂（5-Wafer Batch Hand）与滑轨拓扑边界**：无滑轨固定底座机械手可消除导轨发尘并覆盖 4–5 个端口，扩展至 6–8 端口或对接 BWS 裸片仓则须采用线性导轨。至于工业界常提及的“5 片并行手臂”，其机构须严格匹配 FOUP 的 $10 \pm 0.5\text{ mm}$ 槽距公差，物理适用范围仅限于**连续 5 槽纯换盒（FOUP-to-FOUP Swap）**，无法执行逐片 OCR/T7 读码、随机洗牌或离散抽片。
3. **Load Port 装卸校验开销（Overhead-Bound）**：每盒 FOUP 上机均须串联执行 E84 交接、RFID 校验、开门、光学槽位映射与闭门卸载。单次 Sorter 任务的总占用时长满足：

$$T_{\text{job}} = \sum_{c=1}^{M} T_{\text{E84/E87}}(c) + N_{\text{wafers}} \cdot t_{\text{cycle}}(\text{mode}) + T_{\text{sync\_wait}}$$

其中 $M$ 为涉及载具数（如 1 拆 2 时 $M=3$），$T_{\text{sync\_wait}}$ 为多盒异步到达引发的端口干等时间。当仅拆出 1–2 片先导片或测试片时，固定装卸开销 $\sum T_{\text{E84/E87}}$ 远超机械手倒片时间，机台陷入典型的“端口开销受限”状态。

---

## 5 EFEM 子系统拓扑与主流 300mm OEM 平台

在机电架构上，300mm Wafer Sorter 本质是一台**“去除工艺腔、强化多装载口与检测/缓存扩展能力的超洁净 EFEM”**，由五大模块紧密耦合：
- **微环境模块**：顶部 FFU 垂直层流 + 化学滤网 + Ionizer（维持 ISO Class 1–3）；
- **多端口 Load Port（2–8 口）**：符合 SEMI E15.1 / E57 / E62 FIMS 接口，选配可升降 $\text{N}_2$ 气嘴与集成光学槽位映射传感器；
- **双臂大气机械手**：无滑轨固定底座或线性导轨，配真空/边缘/被动/伯努利端拾器；
- **对准/读码/翻转模块**：单/双预对准器、正背面红光/880 nm 红外 OCR/T7 读码器与翻转站；
- **可选内部缓存仓（BWS）**：带隔离快门的 200–3,200 片充氮裸片库。

### 主流 300mm Sorter 与核心 EFEM/搬运 OEM 平台全景

| OEM 厂商 | 代表 300mm 平台 / 子系统 | Load Port 与载具兼容 | 机械手 / 对准 / 读码架构 | 微环境与特化能力 | 公开吞吐与关键规格 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RORZE（乐孜）** | **ACE Sorter (RSC132)**、**BWS600 (RSC172)**、**N2-BWS (RSC2E2)** | 3–4 Ports（四面灵活挂载），支持 FOUP (E47.1) / FOSB (M31) 与 Stocker 直连 | 双臂机械手 + 线性滑轨；**双预对准器**（RA321 边缘夹持 ±0.05°/4–6.5 s）；正背面双面 ID；可选翻转 | 选配 $\text{N}_2$/XCDA Purge；BWS600 存 600 片；N2-BWS 最高存 **3,200 片**（快门隔离，250–1200 L/min $\text{N}_2$） | 公开手册未标额定 WPH；功耗 4 kVA (ACE) / 14 kVA (BWS600) / 25 kVA (N2-BWS) |
| **Hirata（平田机工）** | **Freedom® 300** 系列 Sorter/EFEM、**KWF** Opener | 2 Port、4 Port 及 **2×2 对向配置**，可扩展底座 | AR-Wn180CL 机械手 + **免润滑齿条齿轮滑轨**；无电池 AC 伺服（标称 5 年免维护）；边缘预对准 | Load Port 在线 $\text{N}_2$ 快速换气；低振动层流；全面支持 GEM300 | 2 Port 厂商标称高达 **500 WPH** |
| **Brooks Automation（现 Azenta）** | **MapTrak Express** Sorter、**FixLoad 5/6M/25** LPM、**Razor / Marathon** 机械手 | 多盒 300mm FOUP 装载口，深度适配 AeroLoader OHT 与 Stocker 生态 | 高速大气机械手 + PRE-300B 预对准器；被动/边缘端拾器（支持 Film Frame） | 完整微环境与 RF/IR 载具追踪（AMHS 业务经历 Daifuku 整合） | 公开 SEC 文件未列统一 WPH |
| **RECIF Technologies** | **COMPACT** 与 **SMART** 300mm Sorter | 2–4 Ports（E15.1/E57/E62），兼容 FOUP/FOSB 及 380mm 框架 | 直驱机械手 + **ACT 无真空低接触端拾器**；内嵌对准与正背面 ID 读取 | **ISO Class 1**；内置自动晶圆隔离（Auto-Segregation），面向 3D-IC/TSV 先进基底 | 公开产品页未披露具体 WPH |
| **Sinfonia（神钢电机）** | **300mm Sorter**、**SELOP-7-N** / **SELOP-8** LPM | 灵活 **2×2 / 3×3 / 4×4** 矩阵布局；适配 Entegris 四口 $\text{N}_2$ FOUP | **无滑轨固定底座机械手**减少发尘；可选翻转与真空指夹 | **SELOP-7-N 可升降 $\text{N}_2$ 气嘴**（避让定位销，兼容非吹扫 FOUP，MFC 闭环） | 标注高吞吐与小占地，未给具体 WPH |
| **TDK / JEL / Kensington 等专精 OEM** | TDK **TAS300** LPM；JEL **4-Port Inline**；**Kensington Labs**（精密预对准器/大气机械手与 EFEM 平台）；InnoLas **IL 2600**；NADAtech **High-Speed** | TDK TAS300 为主流第三方 LPM；NADAtech 支持 **2–8 站**与 150/200/300mm 桥接 | JEL 高速臂 + 双面 ID；Kensington 专精高精度边缘/光学预对准与低发尘机械手；InnoLas 可集成**称重/测厚分选** | JEL 达 ISO Class 2；NADAtech 标称 **Sub-Class 1**，标配 UPS 与真空储气罐 | JEL 标称 **300 WPH**；InnoLas **550 WPH**（传输）/ **250 WPH**（分选）；H-Square **350 WPH** |

全厂 AMHS 层由 **Muratec（村田）**、**Daifuku（大福）** 与 **Fabmatics** 提供 Stocker（如 Muratec CDWX/TW3、Fabmatics MaxStocker）与 OHT，使 Sorter 可直接耦合在 Stocker 端口构成“存储—分选一体化”节点。

---

## 6 Cu/Non-Cu 绝对污染隔离、FOUP 载具池与异常机理

### 6.1 Cu / Non-Cu 刚性污染隔离与载具池约束
铜（Cu）在硅中扩散系数极高，即便低温也可由正面迁移至背面；痕量铜一旦侵入 FEOL 晶体管有源区即形成深能级陷阱导致整批漏电报废。因此 300mm 逻辑厂必须执行物理到系统的刚性隔离：
- **三层防呆标识**：FOUP 壳体/提手颜色编码 + 底部 Info Pad 物理识别槽 + RFID 电子标签；
- **载具独立定级**：污染等级绑定在 **FOUP 载具本身**而非 Lot 上，严禁 Cu 晶圆进入 Non-Cu Sorter 或 Non-Cu FOUP；跨等级复用的载具必须先经全自动 FOUP 清洗机（如 DMS M300 自动水洗周期约 **34 分钟**）并重判等级；
- **空盒水位约束**：FOUP 池按 `(污染等级 × N2 壳体规格)` 切分为独立子池，任何单一子池空盒枯竭都会造成工艺机台“有片无框”的假性 Idle。

### 6.2 现场四大高频物理与协议异常机理
1. **槽位映射致命异常（Cross-Slot / Double-Slot / Protrusion）**：开门扫描检出斜片、叠片或凸片时，必须立即受控停机并上报 E87 故障，严禁机械手伸入以免多片碎裂；须人工开盖核查并按 E90 履历校准账实。
2. **SEMI M13 双点密度（Double-Dot）OCR 误读**：多层镀膜/CMP 后对比度衰减，且双点密度刻写小字号 M13 字符时，相邻点间未分离灰阶易被误判为多余笔画；须启用读码器低通滤波固件（如 Cognex Ver 4.2.x+），并平衡 31.0 mm T7 视场与字符分辨率。
3. **SEMI E84 硬件交接超时（TP1–TP6）**：载具在位传感器异常（典型触发 **TP3 超时**）、安全光幕被遮挡或急停（`ES`）拉低时，被动端拉低 `HO_AVBL` 中止交接；若中止发生在 `BUSY ON` 阶段，OHT 车辆将挂死在上方轨道，迅速诱发整条 Bay 闭环轨道连锁拥堵。
4. **瞬时掉电与真空失压**：高速搬运时断电或负压（-80 至 -90 kPa）跌落将致硅片脱手破碎；产线标配 **UPS + 本地真空储气罐**，确保机械手安全回位并将 E90 晶圆位置快照完整落盘。

---

## 7 工艺特征 → RTD 调度约束总映射

下表将本页所有物理、微环境与协议特征翻译为 CIM/RTD 调度约束，可直接跳转对应派工分幅深入学习派工算法与治理方案：

| 工艺 / 物理特征 | 转化出的 RTD 调度约束 | 约束性质 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| 多 FOUP 协同（Split 1 拆 $k$ / Merge $m$ 合 1）与有限 2–4 个 Load Port | 基于 SEMI E87 的**原子端口组预留与成套绑定（Atomic Port-Tuple Reserve & Bind）** + OHT ETA 到达对齐 + 超期看门狗退避，根治循环等待死锁 | P0 防死锁硬约束 | [Sorter / Stocker 区派工档案](../sorter/index.md) · [载具池与污染分区](../sorter/01-载具池与污染分区.md) |
| Cu/Non-Cu 绝对隔离 + $\text{N}_2$ 壳体分级 + 34 min 清洗周期 | 载具三维可用性校验（物理状态 × 污染等级 × 位置），按子池维护 Stocker/OHB 动态 LWM/HWM 空盒水位，跨区调拨计入清洗工时 | P0 污染硬过滤 / 水位策略 | [载具池与污染分区](../sorter/01-载具池与污染分区.md) |
| 纯传输（300–550 WPH）vs 分选/OCR（250 WPH）+ E84/E87 固定装卸开销 | 按配方模式分档核算机时；High WIP 时执行**大小批穿插**与 Function 负载均衡（Loading Balance），禁以 Load Port 利用率考核（避 Goodhart's Law） | 产能建模 / 负载均衡 | [Sorter / Stocker 区派工档案](../sorter/index.md) |
| $\text{N}_2$ FOUP 开门返潮效应与 $T_1\text{–}T_4$ 自动吹扫门限 | 匹配带可升降气嘴的 $\text{N}_2$ 端口；严控开盖暴露时长，避开非吹扫货架超时重吹 | 硬能力匹配 / 时间窗 | [载具池与污染分区](../sorter/01-载具池与污染分区.md) |
| 独立 Sorter 衍生的 OHT 往返负荷 vs Stocker 集成 Sorter/BWS 零 OHT 消耗 | 高频测试片拼盒/Dummy 回收/换盒路由至 **Stocker 集成 Sorter / BWS**；在线紧急 Split/Merge 路由至本 Bay 独立 Sorter；就近 OHB 阶梯入库 | 路由分流 / 物流协同 | [Sorter / Stocker 区派工档案](../sorter/index.md) · [载具池与污染分区](../sorter/01-载具池与污染分区.md) |
| SAW 先导片 / Hot Lot 急需拆合批且机械手不可在运动中途强行中断 | 仅在 **SEMI E90 单片边界安全挂起**（或设 4-Port 快道端口），并实施 **RTD 与 MCS 同步提权**，防空 FOUP 低优排队引发优先级反转 | 抢占策略 / 跨系统协同 | [载具池与污染分区](../sorter/01-载具池与污染分区.md) |
| 独立 Sorter 换槽与测试片拼盒对全厂 Cycle Time 与 AMHS 的双重吞噬 | 源头消减优先于扩产：在主工艺机群落地 `S16F11` **精益随机化**，在量测/测试片流落地 **SEMI E94-1107 重定向模式**（减 12.5% AMHS 搬运） | 架构级优化 | [Sorter / Stocker 区派工档案](../sorter/index.md) · [载具池与污染分区](../sorter/01-载具池与污染分区.md) |

---

相关：[区域工艺基础总览](index.md) · [Sorter / Stocker 区派工档案](../sorter/index.md) · [载具池与污染分区](../sorter/01-载具池与污染分区.md)
