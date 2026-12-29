---
title: SEMI 300mm 派工标准栈与协议级事件流
description: 12 寸全自动晶圆厂 CIM/RTD 底层 SEMI 标准全栈解析：从 E84 光耦交握、E87 载具管理、GEM300 (E40/E90/E94)、E109/E152 光罩与双层真空盒、E116/E157 腔体性能追踪、EDA (E120-E134) / E133 APC 闭环到 E187 网络安全隔离边界。
doc_type: "foundation"
maturity: "stable"
version: "3.0"
evidence_tier: "standard"
calibration_required: false
wafer_scope: "300mm"
semi_standards: ["E5", "E10", "E30", "E37", "E40", "E58", "E79", "E82", "E84", "E87", "E88", "E90", "E94", "E109", "E116", "E120", "E125", "E132", "E133", "E134", "E152", "E157", "E187", "E188", "E191"]
---

# SEMI 300mm 派工标准栈与协议级事件流

<div class="keyline" markdown>

**12 寸（300mm）全自动化晶圆厂的实时派工（RTD）绝不是悬在空中的排序脚本，而是建立在 SEMI 国际标准协议栈之上的确定性状态机闭环。** 从 OHT 天车红外对准 Load Port 的毫秒级光耦交握，到单片晶圆进出 12 腔集群机台的轨迹追踪，再到设备阻塞根因回写，每一条派工约束的生效都对应着明确的 SEMI 标准信号与状态跃迁。 <span class="ev ev--a">A 文献/SEMI</span>

</div>

## 1. 为什么 RTD 架构师必须吃透 SEMI 标准栈

在 200mm 半自动时代，派工指令的终点往往是终端屏幕上的待办列表，允许操作员用肉眼确认载具、手工选配方兜底；而在满载 FOUP 重达 **7.3–9.0 kg**、全线由 OHT 天车与 EFEM 机械手无缝交接的 300mm 暗灯车间中 <span class="ev ev--b">B 原厂规格</span>，任何状态语义失配都会直接表现为物理卡死：

- 不懂 **SEMI E84 / E87**，就会在 Load Port 尚未完成 Slot Map 核验或端口预约（Reservation）冲突时盲目下发调车指令，诱发 OHT 空中排队拥堵甚至 Sorter 多盒死锁；
- 不懂 **SEMI E40 / E94 / E90 / E157**，就只能把多腔室 Cluster Tool 当成整机黑盒，无法捕捉单腔降级、片级驻留时间（RTC）风险与 `MtrlOutSpec` 免倒片重定向；
- 不懂 **SEMI E10 / E58 / E79 / E116**，就会把“缺光罩 / 等 R2R 参数 / 下游端口阻塞”全部糊涂记作设备 Idle，导致白空间（White Space）归因全面失真；
- 不懂 **SEMI E120–E134（EDA）与 E187**，就会在高频传感数采接入与 OT/IT 网络隔离边界上踩入架构红线。

---

## 2. SEMI 300mm 派工相关核心标准全景分类矩阵

下表按 **设备绩效状态、通信与 GEM300 执行控制、自动化物流与载具/光罩、高频数采与过程控制、Fab 网络安全** 五大支柱，系统梳理与 RTD 强耦合的 SEMI 标准族 <span class="ev ev--a">A 文献/SEMI</span>：

| 协议域 | SEMI 标准号 | 标准全称与核心定义 | 对 RTD 实时决策的工程赋能与约束边界 |
| :--- | :--- | :--- | :--- |
| **设备状态与 OEE 度量** | **SEMI E10 / E58** | *Specification for Definition and Measurement of Equipment Reliability, Availability, and Maintainability (RAM)* & *ARAMS* | 定义互斥的**六大设备基础状态**（Non-Scheduled、Unscheduled Down、Scheduled Down、Engineering、Standby、Productive）与自动可靠性状态机（E58 ARAMS），划定 RTD **P0 设备可用性硬过滤**的唯一基准。 |
| **设备状态与 OEE 度量** | **SEMI E79** | *Specification for Definition and Measurement of Equipment Productivity (OEE)* | 将设备综合效率严格拆解为 **可用率（Availability）× 运行效率（Operational Efficiency）× 速率效率（Rate Efficiency）× 质量效率（Quality Efficiency）**，揭示光刻等瓶颈机台“95%+ 可用率却仅 42%–58% 有效 OEE”的调度损耗黑洞（UC Berkeley CSM 基准） <span class="ev ev--a">A 文献/SEMI</span>。 |
| **设备状态与 OEE 度量** | **SEMI E116** | *Specification for Equipment Performance Tracking (EPT)* | 在模块/任务级实时上报 `Busy / Blocked / Idle (Starved)` 细分状态及阻塞根因，是 RTD 精准剥离**无料饥饿、缺辅助资源、端口堵塞与故意空等（`HOLD_IDLE`）**的底层真值源。 |
| **基础通信会话** | **SEMI E5 / E30 / E37** | *SECS-II*（消息语义）、*GEM*（通用设备模型）与 *HSMS*（基于 TCP/IP 的高速消息服务） | 构成 EAP 与机台间的神经元总线：机台通过 **`S6F11`（Event Report Send）** 毫秒级推送采集事件（CEID），Host/EAP 通过 **`S2F41` / `S2F49`（Host Command Send）** 下发远程控制指令。 |
| **GEM300 作业与片级追踪** | **SEMI E40** | *Specification for Processing Management (PJM)* | 定义 **Process Job（PJ）** 状态机，将指定槽位晶圆与具体工艺配方（PPID）及在线覆盖参数（如 APC 剂量/研磨时间微调）绑定。 |
| **GEM300 作业与片级追踪** | **SEMI E94** | *Specification for Control Job Management (CJM)*（含 E94-1107 增强） | 定义 **Control Job（CJ）** 生命周期（`QUEUED → SELECTED → WAITINGFORSTART → EXECUTING → COMPLETED`），统筹单盒或多盒载具在机台的排队顺序与出盒规则（`MtrlOutSpec` 重定向可源头免除测试片 Sorter 倒片，实证削减 12.5% AMHS 搬运量 <span class="ev ev--a">A 文献/SEMI</span>）。 |
| **GEM300 作业与片级追踪** | **SEMI E90** | *Specification for Substrate Tracking* | 追踪 FOUP 内每一片 300mm 晶圆在 EFEM、Load Lock、VTM 机械手与各工艺腔室（PM）间的精确位置与进出时间戳，支撑片级驻留时间（RTC）、PED `< 60 s` 卡控与 Sorter 单片落槽边界安全抢占。 |
| **GEM300 作业与片级追踪** | **SEMI E157** | *Specification for Module Process Tracking (MPT)* | 进一步将追踪粒度下沉至 **“单工艺腔室 + 配方子步（Recipe Step）+ 单片晶圆”**，配合 FDC 在微拉弧或端点异常瞬间实现**秒级锁单腔而不锁整机**。 |
| **物流、载具与光罩管理** | **SEMI E82 / E88** | *IBSEM*（工程间/内 AMHS 接口）与 *Stocker SEM* | 规范 MCS 对 OHT 天车跨 Bay / 同 Bay 搬运任务及 Stocker 立体库存取队列、货架容量与 Crane 负载的标准状态上报，支撑 RTD 实时计算 `FOUP_ETA` 与 `PRE_POSITION`。 |
| **物流、载具与光罩管理** | **SEMI E84** | *Specification for Enhanced Carrier Handoff Parallel I/O Interface* | 脱离 Host 独立运行的 16 路（8 入 8 出）红外光耦硬件握手协议，通过 **TP1–TP6 六段硬件超时计时器**保障 OHT 天车与机台 Load Port 升降交接载具的绝对防坠落安全。 |
| **物流、载具与光罩管理** | **SEMI E87** | *Specification for Carrier Management (CMS)* | 定义 Load Port 移载状态机、Carrier ID 读写校验、25 槽光学 Slot Map 核验、端口预留绑定（Port Reservation & Bind）及**接近完工预测事件**（触发 RTD `What's Next` 与 JIT 提前调车）。 |
| **物流、载具与光罩管理** | **SEMI E109 / E152** | *Reticle & Pod Management (RPMS)* 与 *EUV Dual Pod Mechanical Specification* | **E109**（对标 E87）管控光罩与光罩盒位置、装载口状态机、累计曝光计数与 Haze 检视资质；**E152** 规范 EUV 反射式光罩专用的**内外双层真空保护盒**（外盒对接 OHT、内金属盒直入高真空腔），构成光刻三资源（Scanner + Reticle + Dual Pod）调度约束。 |
| **高频数采与 APC 闭环** | **SEMI E120 / E125 / E132 / E134** | **EDA / Interface A**（设备数据采集标准族：E120 CEM 通用设备模型、E125 设备自描述、E132 认证授权、E134 数据采集管理） | 独立于 SECS/GEM 控制通道的高带宽订阅式数采接口（现代 Freeze II/III 基于 HTTP/2 + Protobuf/gRPC），以 **10 Hz–100 Hz** 旁路采集腔体射频/气压/温度波形供给 FDC 与虚拟量测（VM），绝不阻塞 E30 主控通道。 |
| **高频数采与 APC 闭环** | **SEMI E133** | *Specification for Automated Process Control (APC) Systems Interface* | 规范 R2R 控制器、量测设备、FDC 与 MES/EAP 之间的互操作契约，驱动上下文有效期校验与 **R2R Context Inhibit（触发 RTD `BLOCK_FOR_R2R`）** 自动闭环。 |
| **Fab 设备与 CIM 网络安全** | **SEMI E187 / E188 / E191** | *Cybersecurity of Fab Equipment*（E187）、*Malware-Free Equipment Integration*（E188）与 *Equipment Software SBOM/Security*（E191） | 确立晶圆厂 OT/IT 纵深防御红线：操作系统硬化、最小端口暴露、出厂无恶意软件审计与网络微隔离。**架构铁律：RTD 严禁跨网段直连机台底层端口，必须经由 DMZ 隔离的事件总线与 EAP/EDA 网关交互。** |

---

## 3. 端到端协议级派工时序拓扑图（从 E84 交握到 E116 回写）

下面这张时序拓扑图刻画了 300mm 产线一次完整的闭环派工在协议层发生的真实动作链——从上一批接近完工触发 JIT 调车、OHT 抵达执行 E84 光耦交握，到 `S6F11` 事件唤醒 RTD 亚秒级仲裁，再到 E40/E94 作业下发、E90/E157 腔体追踪与 E116 绩效回写：

<figure class="atlas-figure">
  <svg viewBox="0 0 980 510" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SEMI 300mm 端到端协议级实时派工事件流拓扑图">
    <defs>
      <marker id="semi-arr-pri" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--primary)" />
      </marker>
      <marker id="semi-arr-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--accent)" />
      </marker>
      <marker id="semi-arr-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ok)" />
      </marker>
      <marker id="semi-arr-mut" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--fg-muted)" />
      </marker>
    </defs>
    <rect x="8" y="8" width="964" height="494" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1" />
    <text x="28" y="34" fill="var(--fg)" font-size="13.5" font-weight="700">300mm 全自动晶圆厂 GEM300 / AMHS / RTD 协议级实时派工闭环（亚秒级响应链路）</text>
    <text x="952" y="34" text-anchor="end" fill="var(--fg-muted)" font-size="11" font-family="var(--font-mono)">SEMI E84 → E87 → E30/E37 → RTD → E40/E94 → E90/E157 → E116</text>
    <rect x="24" y="48" width="136" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--primary-border)" stroke-width="1.3" />
    <text x="92" y="67" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="700">MCS / AMHS (OHT)</text>
    <text x="92" y="83" text-anchor="middle" fill="var(--fg-muted)" font-size="10" font-family="var(--font-mono)">SEMI E82 / E88</text>
    <rect x="178" y="48" width="146" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--primary-border)" stroke-width="1.3" />
    <text x="251" y="67" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="700">Load Port / EFEM</text>
    <text x="251" y="83" text-anchor="middle" fill="var(--fg-muted)" font-size="10" font-family="var(--font-mono)">E84 (TP1-6) · E87 · E109</text>
    <rect x="342" y="48" width="146" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--primary-border)" stroke-width="1.3" />
    <text x="415" y="67" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="700">Cluster Tool &amp; PMs</text>
    <text x="415" y="83" text-anchor="middle" fill="var(--fg-muted)" font-size="10" font-family="var(--font-mono)">E10 · E90 · E157 · E116</text>
    <rect x="506" y="48" width="142" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--accent-border)" stroke-width="1.3" />
    <text x="577" y="67" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">EAP &amp; EDA Gateway</text>
    <text x="577" y="83" text-anchor="middle" fill="var(--fg-muted)" font-size="10" font-family="var(--font-mono)">E30/E37 · E120-E134</text>
    <line x1="661" y1="44" x2="661" y2="486" stroke="var(--danger)" stroke-width="1.4" stroke-dasharray="5 4" />
    <rect x="650" y="466" width="22" height="18" rx="4" fill="var(--bg-elevated)" stroke="var(--danger)" stroke-width="1" />
    <text x="661" y="478" text-anchor="middle" fill="var(--danger)" font-size="8.5" font-weight="700" font-family="var(--font-mono)">DMZ</text>
    <rect x="674" y="48" width="132" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.3" />
    <text x="740" y="67" text-anchor="middle" fill="var(--fg)" font-size="12" font-weight="700">MES / APC / FDC</text>
    <text x="740" y="83" text-anchor="middle" fill="var(--fg-muted)" font-size="10" font-family="var(--font-mono)">SoR · E133 · RMS</text>
    <rect x="822" y="48" width="134" height="44" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.6" />
    <text x="889" y="67" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="700">RTD 实时派工引擎</text>
    <text x="889" y="83" text-anchor="middle" fill="var(--fg-secondary)" font-size="10" font-family="var(--font-mono)">P0-P4 &lt;500ms 仲裁</text>
    <line x1="92" y1="92" x2="92" y2="462" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="3 3" />
    <line x1="251" y1="92" x2="251" y2="462" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="3 3" />
    <line x1="415" y1="92" x2="415" y2="462" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="3 3" />
    <line x1="577" y1="92" x2="577" y2="462" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="3 3" />
    <line x1="740" y1="92" x2="740" y2="462" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="3 3" />
    <line x1="889" y1="92" x2="889" y2="462" stroke="var(--primary-border)" stroke-width="1.6" />
    <line x1="251" y1="122" x2="883" y2="122" stroke="var(--primary)" stroke-width="1.6" marker-end="url(#semi-arr-pri)" />
    <rect x="440" y="107" width="330" height="18" rx="4" fill="var(--bg-elevated)" />
    <text x="605" y="120" text-anchor="middle" fill="var(--fg)" font-size="10.5" font-family="var(--font-mono)">① E87 PredictComplete / Port ReadyToLoad (S6F11 CEID)</text>
    <rect x="752" y="136" width="204" height="36" rx="6" fill="var(--primary-soft)" stroke="var(--primary-border)" stroke-width="1.2" />
    <text x="854" y="151" text-anchor="middle" fill="var(--primary)" font-size="10.5" font-weight="700">② RTD What's Next (P0-P4 漏斗)</text>
    <text x="854" y="165" text-anchor="middle" fill="var(--fg-secondary)" font-size="9.5" font-family="var(--font-mono)">核验 E10/E133/E109 + 锁 Port &amp; Reticle</text>
    <line x1="889" y1="188" x2="98" y2="188" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#semi-arr-acc)" />
    <rect x="295" y="173" width="360" height="18" rx="4" fill="var(--bg-elevated)" />
    <text x="475" y="186" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="600" font-family="var(--font-mono)">③ E82 IBSEM Pre-Position / TransferCmd + Commit Lock</text>
    <line x1="92" y1="224" x2="245" y2="224" stroke="var(--ok)" stroke-width="1.8" marker-end="url(#semi-arr-ok)" />
    <rect x="104" y="207" width="135" height="28" rx="5" fill="var(--bg-elevated)" stroke="var(--ok)" stroke-width="1" />
    <text x="171" y="219" text-anchor="middle" fill="var(--ok)" font-size="10" font-weight="700" font-family="var(--font-mono)">④ E84 并行光耦交握</text>
    <text x="171" y="231" text-anchor="middle" fill="var(--fg-muted)" font-size="9" font-family="var(--font-mono)">VALID→TR_REQ→BUSY (TP1-6)</text>
    <line x1="251" y1="262" x2="734" y2="262" stroke="var(--primary)" stroke-width="1.5" marker-end="url(#semi-arr-pri)" />
    <rect x="330" y="247" width="318" height="18" rx="4" fill="var(--bg-elevated)" />
    <text x="489" y="260" text-anchor="middle" fill="var(--fg)" font-size="10.5" font-family="var(--font-mono)">⑤ E87 CarrierIDRead → Clamp → 25-Slot Map Verify</text>
    <line x1="889" y1="300" x2="583" y2="300" stroke="var(--primary)" stroke-width="1.6" marker-end="url(#semi-arr-pri)" />
    <line x1="577" y1="300" x2="421" y2="300" stroke="var(--primary)" stroke-width="1.6" marker-end="url(#semi-arr-pri)" />
    <rect x="595" y="285" width="275" height="18" rx="4" fill="var(--bg-elevated)" />
    <text x="732" y="298" text-anchor="middle" fill="var(--primary)" font-size="10.5" font-weight="600" font-family="var(--font-mono)">⑥ E40 PJCreate (PPID+R2R) + E94 CJStart</text>
    <line x1="415" y1="342" x2="571" y2="342" stroke="var(--ok)" stroke-width="1.5" marker-end="url(#semi-arr-ok)" />
    <line x1="577" y1="342" x2="883" y2="342" stroke="var(--ok)" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#semi-arr-ok)" />
    <rect x="430" y="327" width="420" height="18" rx="4" fill="var(--bg-elevated)" />
    <text x="640" y="340" text-anchor="middle" fill="var(--fg-secondary)" font-size="10.2" font-family="var(--font-mono)">⑦ E90 片级轨迹 + E157 腔室步追踪 | E120-E134 EDA → FDC/VM (E133)</text>
    <line x1="415" y1="384" x2="883" y2="384" stroke="var(--fg-muted)" stroke-width="1.5" marker-end="url(#semi-arr-mut)" />
    <rect x="462" y="369" width="375" height="18" rx="4" fill="var(--bg-elevated)" />
    <text x="650" y="382" text-anchor="middle" fill="var(--fg)" font-size="10.5" font-family="var(--font-mono)">⑧ E116 EPT (Busy/Blocked/Starved) + E87 ReadyToUnload</text>
    <line x1="889" y1="422" x2="98" y2="422" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#semi-arr-acc)" />
    <rect x="305" y="407" width="370" height="18" rx="4" fill="var(--bg-elevated)" />
    <text x="490" y="420" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-family="var(--font-mono)">⑨ Where's Next 路由决策：直达下站 Port 或近端 OHB/Stocker</text>
    <text x="28" y="492" fill="var(--fg-muted)" font-size="10.2">安全红线（SEMI E187）：OT 设备侧（左四列）与 IT/CIM 决策侧（右两列）严格经 DMZ 事件网关隔离，RTD 零直连机台物理端口，EDA 10Hz+ 波形在 FDC 层降维后再入总线。</text>
  </svg>
  <figcaption>图 1：SEMI 300mm 端到端协议级派工时序拓扑——展示从 E87 完工预测触发 JIT 调车、E84 并行光耦交握（TP1–TP6）、E40/E94 作业启动到 E90/E157 腔体追踪与 E116 绩效归因回写的完整闭环。</figcaption>
</figure>

---

## 4. 四组最易踩坑的协议级工程细节深剖

### 4.1 SEMI E84 并行光耦交握与 TP1–TP6 超时恢复机制

很多算法工程师误以为“MCS 发了搬运指令，FOUP 就一定能落到 Load Port 上”。实际上，OHT 天车抵达机台上方后，必须脱离上层软件网络，通过 **SEMI E84** 定义的 16 路红外光耦并行信号（主动侧 OHT 8 路：`VALID, CS_0, CS_1, AM_AVBL, TR_REQ, BUSY, COMPT, CONT`；被动侧机台 Load Port 8 路：`L_REQ, U_REQ, VA, READY, VS_0, VS_1, HO_AVBL, ES`）完成毫秒级硬件安全握手 <span class="ev ev--a">A 文献/SEMI</span>：

| 计时器 | 监控区间（物理握手阶段） | 典型工程超时上限 | 超时故障对 RTD / AMHS 的连锁冲击 |
| :--- | :--- | :--- | :--- |
| **TP1** | `TR_REQ ON` → Load Port 响应 `READY ON` | ~2–5 s <span class="ev ev--d">D 厂内标定</span> | Load Port 卡滞或处于手动模式，OHT 悬停在空中阻塞整条轨道（Bay Jam） |
| **TP2** | `READY ON` → OHT 启动天车吊带下降 `BUSY ON` | ~2–5 s <span class="ev ev--d">D 厂内标定</span> | 天车定位偏移或防摇摆联锁未就绪，触发 E84 Handoff Abort |
| **TP3** | `BUSY ON` → FOUP 压实落座触发 `L_REQ/U_REQ OFF` | ~30–60 s <span class="ev ev--d">D 厂内标定</span> | 高空吊带升降耗时最长阶段；传感器脏污漏检落座会触发悬挂紧急急停（ES） |
| **TP4** | 吊带收回 → OHT 置 `BUSY OFF` 并发 `COMPT ON` | ~30–60 s <span class="ev ev--d">D 厂内标定</span> | 抓爪未完全脱离蘑菇头（ Flange ），强行撤车将酿成掉盒碎片灾难 |
| **TP5** | `COMPT ON` → Load Port 确认复位 `READY OFF` | ~2–5 s <span class="ev ev--d">D 厂内标定</span> | 端口状态未闭环，E87 无法跃迁至 `TransferBlocked / CarrierArrived` |
| **TP6** | 连续换盒（`CONT` 模式）两盒交接间隔窗口 | ~2–5 s <span class="ev ev--d">D 厂内标定</span> | 卸载旧盒与装载新盒衔接失败，损失双操作复合节拍 |

**RTD 架构防线**：一旦发生 `E84_TP_TIMEOUT`，EAP 必须立刻把对应 Load Port 置为 `Out-Of-Service / Down`，RTD 接收到异常事件后须**立即触发 Saga 事务补偿**——自动释放该批次绑定的辅助资源租约（如 Reticle / 下游预约槽），并将后续在途批次动态改派至备用端口或就近 OHB/Stocker，严防多车连环追尾堵死整条 Bay。

### 4.2 SEMI E87 载具管理状态机与 Sorter / 多口防死锁

**SEMI E87（CMS）** 包含四组并发子状态机：Load Port Transfer State、Carrier ID Verification、Slot Map Verification 与 Access Mode <span class="ev ev--a">A 文献/SEMI</span>。对 RTD 而言，有三个极高价值的协议原语：

1. **完工提前预测（Predict Carrier Complete）**：不等第 25 片晶圆全部回盒关门，当剩余最后几片进入尾声时提前触发通知，让 RTD 提前相当于跨区 OHT `ETA` 的时间窗发出 `PRE_POSITION` 指令，实现“前盒刚抬起、后盒已在头顶待命”的零饥饿衔接；
2. **原子端口预留与绑定（Port Reservation & Bind）**：在 Sorter 拆合批（如 3 合 1 需要 4 个口同时在位）或 Metrology 特快插队场景下，RTD 必须在派单瞬间通过 E87 原子锁定整组端口元组，保留至少 1 个受保护空盒/特快口，从协议底层根除循环等待死锁；
3. **账实不符熔断（Slot Map Verification Failed）**：当 EFEM 开门激光扫槽发现物理片数/槽位与 MES 账面不一致（或存在斜插 Cross-slot）时，E87 自动挂起并发出告警，RTD 必须立刻将该载具切入 P0 硬拦截并释放机台排队位。

### 4.3 SEMI E10 / E79 / E116 与 E157：穿透整机黑盒的腔体与白空间真值

为什么很多晶圆厂上了 RTD 后报表显示“机台利用率 90%”，产出却不涨？或者报表显示“设备 Standby 空闲 15%”，设备部与制造部却天天吵架？根源在于只接了粗粒度的 **SEMI E10**，没接 **SEMI E116（EPT）** 与 **SEMI E157（MPT）**：

- **E10 + E79 管宏观台账**：区分设备是真坏了（`Unscheduled Down`）、在做计划保养（`Scheduled Down`）、工程借机（`Engineering`），还是健康待命却没活干（`Standby`）；
- **E116（EPT）切开微观白空间**：在机台及每个子模块（Load Port、EFEM Robot、Load Lock、Process Chamber）上精确区分 **`Busy`**、**`Idle（上游缺料 / 等光罩 / 等 R2R 参数 / RTD 故意空等 HOLD_IDLE）`** 与 **`Blocked（完工后下游输出端口满 / OHT 未取盒导致腔内晶圆出不来）`** <span class="ev ev--a">A 文献/SEMI</span>。只有拿到 E116 的 `Blocked` vs `Idle` 拆解，RTD 才知道该调高出站卸载搬运优先级，还是该去修上游供料规则；
- **E90 + E157 锁定多腔降级与精准熔断**：在 8–12 腔刻蚀或 PVD/CVD 集群机台上，E157 实时广播哪个腔正在跑哪步配方。当单腔因 RF 报警离线时，整机 E10 依然是 `Productive/Standby`，但 RTD 依据 E116/E157 活跃腔集合立即按 $\lceil N_w / m_{\text{active}} \rceil$ 非线性修正完工时间，杜绝向残血机台过量塞料。

### 4.4 SEMI E120–E134（EDA / Interface A）与 E187 网络安全架构铁律

在现代 300mm 先进节点（及混合 AI-OR 架构）中，设备同时运行两条数据通道 <span class="ev ev--a">A 文献/SEMI</span>：

1. **控制通道（SEMI E30/E37 GEM/HSMS）**：带宽低但确定性极高，承载所有影响晶圆物理动作的指令（E87/E40/E94）。**绝对禁止往 SECS/GEM 通道塞高频传感器采样任务**，否则会导致机台通信主线程卡顿，酿成 PED 超时或机械手动作延误；
2. **数采通道（SEMI E120/E125/E132/E134 EDA / Interface A）**：专用的高吞吐流式订阅通道，以 10 Hz 以上频率将腔体射频功率、反射波、气体流量（MFC）、卡盘氦气背压流式推送给 FDC 与虚拟量测（VM）。**RTD 绝不直接消费原始 EDA 波形**，而是由 FDC / APC（经 **SEMI E133**）在边缘侧将其聚合为低频、高语义的状态事件（如 `CHAMBER_DRIFT_WARNING`、`VM_CONFIDENCE_LOW`、`R2R_CONTEXT_BLOCKED`）推入 RTD 内存状态缓存；
3. **SEMI E187 / E188 / E191 安全合规边界**：遵循晶圆厂零信任与 OT 微隔离规范，机台所处的 Equipment VLAN 与上层 CIM 生产网之间必须部署工业防火墙与 EAP/EDA 应用层网关。RTD 引擎仅与 CIM 层的消息总线（Event Bus）、MES 及 MCS 通信，任何绕过 EAP 直接扫描或轮询机台 IP 的架构设计均属严重安全违规。

---

## 5. 协议信号到 RTD 数据模型的落地核对清单

上线或审计一套 300mm RTD 系统前，建议逐项核对以下协议映射是否完整闭环：

- [ ] **P0 设备可用性**：是否以 EAP 实时上报的 **E10 + E116 模块级状态**为准，而非延迟数分钟的人工 MES 填单？
- [ ] **P0 辅助资源与光罩**：光刻区是否完整接入 **E109** 光罩在位、锁定与累计曝光检视计数（EUV 层含 **E152** 双层真空盒耦合状态）？
- [ ] **P0/P1 工艺控制联锁**：APC/R2R 是否通过 **E133** 自动触发与解除 `BLOCK_FOR_R2R`，消除人工看邮件解锁的 15–30 分钟白空间？
- [ ] **JIT 预搬与防死锁**：是否利用 **E87** 接近完工事件驱动 `PRE_POSITION`，并在多盒协同站点启用 **E87 Port Reservation & Bind** 及 **E84 TP1–TP6** 超时回滚？
- [ ] **腔室级与片级精度**：Cluster Tool 区域是否接入 **E90 / E157**，支撑单腔降级动态 WPH 折算与片级 Q-time / PED 监控？
- [ ] **白空间科学归因**：数据平台是否联合 **E116 EPT** 与 RTD 决策日志，将机台空转精确拆分为无料、缺辅助资源、OHT 延迟、端口阻塞与 `HOLD_IDLE`？

---

相关：[系统架构与接口](../method/system-architecture.md) · [数据模型](../method/data-model.md) · [AMHS/MCS 联动](../topics/amhs-mcs-coupling.md) · [APC/R2R、采样与派工边界](../topics/apc-r2r-sampling.md) · [区域工艺基础总览](../basics/index.md)
