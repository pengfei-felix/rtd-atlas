---
title: 瓶颈判定与运行曲线
description: 半导体晶圆厂动态瓶颈三层筛法、TOC/Factory Physics 定律、Kingman 方程与利用率-X-Factor 运行曲线（Operating Curve）图解，以及九区显性/隐性瓶颈触发机制。
doc_type: "foundation"
maturity: "stable"
version: "3.0"
evidence_tier: "literature"
calibration_required: true
wafer_scope: "200mm/300mm"
semi_standards: ["E10", "E79", "E116"]
---

# 瓶颈判定与运行曲线

<div class="keyline" markdown>

**瓶颈不是“设计产能最低的那个区”，而是“当前产品组合与设备健康态下实际有效负荷率最高、队列等待对全厂周期边际弹性最大的那个机群”。** 在爬坡期与多品种混线切换（Mix Shift）时，理论瓶颈与真实动态瓶颈经常不在同一个区。

</div>

这页是九大区域分幅的横切面：先看懂晶圆厂的**运行曲线（Operating Curve）**并判准当前瓶颈在哪个区，再决定把排程与派工资源往哪里投。九个区各自的约束结构见 [区域总览](index.md)。

## 1. 工厂物理学底线：Operating Curve（利用率 vs. X-Factor）

依据排队论金曼近似方程（Kingman, 1961；Hopp & Spearman, *Factory Physics*） <span class="ev ev--a">A 文献/SEMI</span>，单机群平均排队等待时间 $CT_q$ 与机台有效利用率 $u$、有效加工时间 $t_e$、到达间隔变异系数 $c_a$ 及有效加工时长变异系数 $c_e$ 满足：

$$CT_q \approx \left(\frac{c_a^2 + c_e^2}{2}\right)\left(\frac{u}{1 - u}\right) t_e, \qquad \text{X-Factor} = \frac{CT}{RPT} = 1 + \frac{\sum CT_q}{RPT}$$

同时，全厂临界在制品（Critical WIP）由瓶颈长期最大有效产出率 $r_b$ 与纯加工时间 $T_0$ 决定：$W_0 = r_b \cdot T_0$ <span class="ev ev--a">A 文献/SEMI</span>。由于 $\frac{u}{1-u}$ 项具有强烈的**曲棍球杆（Hockey-Stick）非线性爆炸特征**，当瓶颈利用率跨越 **85%–90%** 膝点后，微小的投料过载或宕机波动就会让排队倍数（X-Factor）成倍飙升。

<figure class="atlas-figure">
  <svg viewBox="0 0 880 430" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="晶圆厂 Operating Curve 利用率与 X-Factor 曲棍球杆曲线及 RTD 优化左移机理">
    <defs>
      <marker id="oc-arr-pri" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--primary)" />
      </marker>
      <marker id="oc-arr-axis" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--fg-muted)" />
      </marker>
    </defs>
    <rect x="8" y="8" width="864" height="414" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1" />
    <text x="32" y="36" fill="var(--fg)" font-size="14" font-weight="700">晶圆厂运行曲线（Operating Curve）：利用率 u vs. 周期倍数 X-Factor (CT / RPT)</text>
    <text x="848" y="36" text-anchor="end" fill="var(--fg-muted)" font-size="11" font-family="var(--font-mono)">Kingman VUT &amp; Little's Law</text>
    <rect x="90" y="58" width="430" height="302" fill="var(--bg-elevated)" />
    <rect x="520" y="58" width="136" height="302" fill="var(--primary-soft)" />
    <rect x="656" y="58" width="154" height="302" fill="var(--accent-soft)" />
    <line x1="90" y1="317" x2="810" y2="317" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="4 4" />
    <line x1="90" y1="274" x2="810" y2="274" stroke="var(--border)" stroke-width="1" />
    <line x1="90" y1="231" x2="810" y2="231" stroke="var(--border)" stroke-width="1" />
    <line x1="90" y1="188" x2="810" y2="188" stroke="var(--border)" stroke-width="1" />
    <line x1="90" y1="145" x2="810" y2="145" stroke="var(--border)" stroke-width="1" />
    <line x1="90" y1="102" x2="810" y2="102" stroke="var(--border)" stroke-width="1" />
    <line x1="234" y1="58" x2="234" y2="360" stroke="var(--border)" stroke-width="1" />
    <line x1="378" y1="58" x2="378" y2="360" stroke="var(--border)" stroke-width="1" />
    <line x1="520" y1="58" x2="520" y2="360" stroke="var(--primary-border)" stroke-width="1.2" stroke-dasharray="5 4" />
    <line x1="656" y1="58" x2="656" y2="360" stroke="var(--danger)" stroke-width="1.3" stroke-dasharray="5 4" />
    <line x1="90" y1="360" x2="824" y2="360" stroke="var(--fg-muted)" stroke-width="1.5" marker-end="url(#oc-arr-axis)" />
    <line x1="90" y1="360" x2="90" y2="50" stroke="var(--fg-muted)" stroke-width="1.5" marker-end="url(#oc-arr-axis)" />
    <text x="588" y="76" text-anchor="middle" fill="var(--primary)" font-size="10.5" font-weight="700">黄金运行膝点带 (80%–90%)</text>
    <text x="733" y="76" text-anchor="middle" fill="var(--danger)" font-size="10.5" font-weight="700">曲棍球杆爆炸区 (u &gt; 90%)</text>
    <text x="305" y="76" text-anchor="middle" fill="var(--fg-muted)" font-size="10.5">轻载产能闲置区 (CapEx 未充分利用)</text>
    <text x="80" y="321" text-anchor="end" fill="var(--fg-muted)" font-size="10.5" font-family="var(--font-mono)">1.0×</text>
    <text x="80" y="278" text-anchor="end" fill="var(--fg-muted)" font-size="10.5" font-family="var(--font-mono)">2.0×</text>
    <text x="80" y="235" text-anchor="end" fill="var(--fg-muted)" font-size="10.5" font-family="var(--font-mono)">3.0×</text>
    <text x="80" y="192" text-anchor="end" fill="var(--fg-muted)" font-size="10.5" font-family="var(--font-mono)">4.0×</text>
    <text x="80" y="149" text-anchor="end" fill="var(--fg-muted)" font-size="10.5" font-family="var(--font-mono)">5.0×</text>
    <text x="80" y="106" text-anchor="end" fill="var(--fg-muted)" font-size="10.5" font-family="var(--font-mono)">6.0×</text>
    <text x="30" y="210" text-anchor="middle" fill="var(--fg)" font-size="11.5" font-weight="600" transform="rotate(-90 30 210)">X-Factor = CT / RPT</text>
    <text x="90" y="378" text-anchor="middle" fill="var(--fg-muted)" font-size="10.5" font-family="var(--font-mono)">50%</text>
    <text x="234" y="378" text-anchor="middle" fill="var(--fg-muted)" font-size="10.5" font-family="var(--font-mono)">60%</text>
    <text x="378" y="378" text-anchor="middle" fill="var(--fg-muted)" font-size="10.5" font-family="var(--font-mono)">70%</text>
    <text x="520" y="378" text-anchor="middle" fill="var(--primary)" font-size="10.5" font-weight="700" font-family="var(--font-mono)">80%</text>
    <text x="656" y="378" text-anchor="middle" fill="var(--danger)" font-size="10.5" font-weight="700" font-family="var(--font-mono)">90%</text>
    <text x="798" y="378" text-anchor="middle" fill="var(--fg-muted)" font-size="10.5" font-family="var(--font-mono)">100%</text>
    <text x="455" y="404" text-anchor="middle" fill="var(--fg)" font-size="11.5" font-weight="600">瓶颈机群有效利用率 u（扣除 PM / UDT / Seasoning 折损）</text>
    <path d="M 90 317 L 796 317 L 796 64" fill="none" stroke="var(--fg-muted)" stroke-width="1.6" stroke-dasharray="6 4" />
    <text x="285" y="333" fill="var(--fg-muted)" font-size="10">零变异理想下界 (ca=ce=0, W0=rb·T0)</text>
    <path d="M 90 292 C 260 282, 430 252, 540 202 C 605 170, 655 128, 700 66" fill="none" stroke="var(--danger)" stroke-width="2.5" />
    <circle cx="602" cy="166" r="5.5" fill="var(--danger)" />
    <text x="468" y="146" fill="var(--danger)" font-size="11" font-weight="700">高波动无控基线 (L0/L1 近视派工)</text>
    <text x="468" y="160" fill="var(--fg-secondary)" font-size="9.8" font-family="var(--font-mono)">A 点: u=85.5%, X-Factor=4.5×</text>
    <path d="M 90 304 C 290 297, 470 280, 588 242 C 655 218, 708 172, 752 72" fill="none" stroke="var(--primary)" stroke-width="2.8" />
    <circle cx="640" cy="218" r="5.5" fill="var(--primary)" />
    <line x1="605" y1="171" x2="635" y2="212" stroke="var(--primary)" stroke-width="2.2" marker-end="url(#oc-arr-pri)" />
    <rect x="530" y="254" width="256" height="46" rx="7" fill="var(--bg-elevated)" stroke="var(--primary)" stroke-width="1.3" />
    <text x="658" y="271" text-anchor="middle" fill="var(--primary)" font-size="11" font-weight="700">v3.0 RTD + CONWIP 降波动优化曲线</text>
    <text x="658" y="287" text-anchor="middle" fill="var(--fg-secondary)" font-size="9.8" font-family="var(--font-mono)">B 点: u=88.8%, X-Factor=3.3× (曲线右下移)</text>
  </svg>
  <figcaption>图 1：晶圆厂 Operating Curve（运行曲线）——RTD 的真正工程价值不是在曲线上盲目往右上角推高 WIP，而是通过平抑到达变异 ca（线平衡 MIVP / 出炉错峰）与服务变异 ce（Setup Campaign / 预搬消饥饿 / 软绑定池化），把整条运行曲线向右下推移（A → B）。</figcaption>
</figure>

---

## 2. 动态瓶颈三层判定筛法

判定瓶颈要过三道筛子，跳步就会判错：

| 层 | 算的是什么 | 数据来源 | 常见错误 |
|---|---|---|---|
| **① 理论产能** | 设备数 × 日历时间 × 名义可用率 ÷ 单片理论工时（片/时段） | 设备台账、名义 WPH | 把它当真实瓶颈，忽略剂量/Recipe 方差、产品组合与换线折损 |
| **② 有效负荷率** | 需求总工时 ÷ 有效可用产能（扣 PM / UDT / Seasoning / 辅助资源等待） | MES 在制、SEMI E10/E79/E116 | 有效产能不扣减单腔降级、换罩/换气与 R2R 等数据时间 |
| **③ 滚动动态瓶颈** | 按小时/班次窗口结合上游未来到达 WIP 滚动重算，带切换迟滞带（Hysteresis） | 实时队列 + 回流预测 | 一年算一次当成静态常量，或无迟滞带导致每半小时乒乓跳变 |

**工程定量判据**：某机群在滚动窗口内的有效负荷率 $\rho_{\text{eff}}$ 持续居全厂首位（且突破警戒线，如 >85% <span class="ev ev--d">D 厂内标定</span>），同时队列在制（Queue WIP）与分段排队周期（Queue CT）同步抬升，且超出次高机群一个迟滞门槛（如 $\Delta \rho > 3\%\text{–}5\%$ <span class="ev ev--d">D 厂内标定</span>） → 锁定为当前动态主瓶颈（Drum）。

```text
有效负荷率 ρ_eff = 滚动窗口在途及到达需求标准工时
                 ÷ (活跃机台/腔体数 × 日历工时 × (1 − PM − UDT − Setup − Seasoning − ResourceWait))
```

## 3. TOC 约束理论在 Fab 里的四条反直觉推论

约束理论（Goldratt TOC / DBR）结合重入流工厂物理学 <span class="ev ev--a">A 文献/SEMI</span>，在 RTD 规则设计中直接导出四条铁律：

1. **瓶颈决定全厂有效产出上限（Drum）。** 非瓶颈区单纯拉高自身机台利用率，不会增加一片全厂晶圆产出，只会把 WIP 更快推到瓶颈门口排队。
2. **非瓶颈的“局部贪心满载”是有害的。** 非瓶颈炉管或清洗机如果不看下游瓶颈接纳能力盲目满负荷推货，会直接引爆下游 Q-time 走廊超窗。
3. **瓶颈损失一小时 = 全厂损失一小时产出；非瓶颈空转一小时 = 仅消耗自由裕度（Slack）。** 因此瓶颈机群严禁无故饥饿，而上游非瓶颈区必须允许受控限流与 `HOLD_IDLE`。
4. **投料速度必须锚定瓶颈消耗率（SA / CONLOAD），而不是锚定销售催单。**

这四条直接映射到全站 **P0–P4 唯一仲裁序列** 中的 **P2 瓶颈防饥饿与配额急单层**：瓶颈区保供与消除物流/辅助资源白空间优先于普通区的局部换型节省；非瓶颈区的首要职责是**按节拍准时喂饱瓶颈（Bottleneck Feeding / MIVP）**。

## 4. 九个区什么时候会成为显性或隐性瓶颈

| 区域 | 成为瓶颈的触发条件 | 物理与运筹放大机制 |
|---|---|---|
| **Litho** | 先进节点曝光层数增加、EUV 高剂量降速、唯一 Reticle / Pod 争抢 | 18–50+ 次重入线性放大负荷；机械可用率高但换罩/切胶/绑定损耗吃掉近半有效 OEE <span class="ev ev--a">A 文献/SEMI</span> |
| **Etch** | 多腔单腔降级、1:1 硬绑定泛滥、跨氟/氯/溴切换频繁 | $\lceil 25/m \rceil$ 阶跃降速 + 硬绑定破坏排队池化（4.6–5.4× 排队税）+ WAC/Seasoning 挤占机时 <span class="ev ev--a">A 文献/SEMI</span> |
| **Diffusion** | 小批量多品种混线、温区乒乓震荡、LPCVD 多炉同步清管 | 装载率下滑但 4–12 h 炉程固定，或 1,000→650 °C 降温白烧 2–3 h 空炉时间 |
| **Implant** | 物种/能阶高度分散、稀缺高能/大倾角机被占、厚胶放气降流 | 20–30+ min 跨物种换气反超单批加工时间，放气降流令实际周期翻倍 <span class="ev ev--a">A 文献/SEMI</span> |
| **TF** | 串联/MSSD 关键单腔离线、Hard Dedication 过死、同群集中换靶 | 关键前处理/成核腔离线令整机产能断崖折损 50%–100%，换靶烧靶停机 ~4 h |
| **CMP** | Cu/Non-Cu 切碎机群后单机换垫、Pad/R2R 漂移返工上升 | 2–4 台微型专机池单机换垫（4–12 h）瞬间抽走 25%–50% 产能，立刻冲入 90%+ 爆炸区 |
| **Clean** | 批量槽集中换液升温（1–4 h）、异构配方引发 HSP 机械臂交叠阻塞 | 槽液退化换液是整段停摆；盲目混排导致机械臂冲突与慢速干燥腔卡脖子 |
| **Metrology** | 90 min 全片缺陷扫描集中爆发、良率异常期静态一刀切加密采样 | 按平均片数估产能系统性失真；利用率超 85% 后排队暴涨，反向阻塞上游 R2R 生产机 <span class="ev ev--a">A 文献/SEMI</span> |
| **Sorter** | 特定污染分区空 FOUP 断供、多盒拆合批未做原子端口预留导致死锁 | 工艺机台显示 `Standby/Idle`，实则“有片无框”上不了料，形成全厂最隐蔽的假性空闲 |

**后五个区（TF / CMP 微池 / Clean / Metrology / Sorter）是“隐性漂移瓶颈”的高发地。** 它们常在传统产能报表上被漏判，因为：
- TF、CMP 与 Clean 的耗材更换/润腔被记入设备维护时间，掩盖了微型机台池有效可用产能的坍塌；
- Metrology 的产能被按片数平均，掩盖了 10–30 倍 Recipe 时长方差与 `BLOCK_FOR_R2R` 对主生产机的连带锁死；
- Sorter / 载具池压根不计入工艺产能表。

**快速揪出隐性瓶颈的现场铁律（结合 SEMI E116 EPT）**：**看哪个区的入口队列（WIP）持续上涨，但该区机台的 `Productive` 运行率却没有同步上升**——90% 的情况是被某种受限辅助资源（Reticle/靶材/槽液/空 FOUP）、单腔拓扑降级或 R2R 参数阻塞卡住了脖子。

> [!WARNING] 警惕产品组合切换引发的瓶颈迁移（Bottleneck Shifting）
> 存储（DRAM / 3D NAND，刻蚀与薄膜/炉管极重）与先进逻辑（光刻与注入重入极高）的瓶颈位置截然不同；同一座 12 寸厂在切换季度产品 Mix 时，主瓶颈完全可能在 Litho、Implant 与 HARC Etch 之间来回迁移。**动态瓶颈必须按滚动窗口实时识别并配迟滞门槛，绝不能写死在代码常量里。**

## 5. 五个高频误判与判定后的双轨派工策略

1. **拿静态设计产能当瓶颈**：只说明“空线理论上谁最慢”，不反映“当前在制分布下谁最堵”。
2. **有效产能不扣减动态折损**：漏算 PM、UDT、Seasoning、单腔降级与辅助资源等待，负荷率被系统性低估 15%–30%。
3. **把单步加工最长的工序当瓶颈**：立式炉单步 8 小时但一次装 150 片；单片刻蚀或中束流注入单步几分钟，重入几十次叠加换型反而更吃机台数。
4. **混淆瓶颈产出率（`rb`）与负荷率（`u`）**：前者单位是片/小时，决定临界在制品 $W_0$；后者是无量纲比值，决定排队倍数 $\frac{u}{1-u}$。
5. **只给瓶颈加速，不给上游加阀门**：判定瓶颈后，派工策略必须**双轨分治**：

| 管控对象 | RTD / RTS 核心策略 | 关键监控指标 |
|---|---|---|
| **当前瓶颈区（Drum）** | **P2 保供防饥饿** + JIT 预搬（`PRE_POSITION`）+ 软绑定池化 + 保护同族 Campaign 不被低优碎片打断 + 必要时 `HOLD_IDLE` 等即将到港的关键批 | 瓶颈有效产出（Good Moves）、E116 饥饿/阻塞白空间占比、有效 OEE |
| **非瓶颈供料/下游区** | 按瓶颈消耗速率拉动（MIVP / SA+），严控瓶颈前缓冲上限与 Q-time 走廊入口 WIP Cap；下游预留接收端口防止瓶颈出片即堵（`Blocked`） | 线平衡偏离度 $B_{\text{WIP}}$、走廊入口拦截次数、下游端口阻塞时长 |

---

相关：[区域总览](index.md) · [G1 优先级与排序](../common/01-priority.md) · [APS 与投料控制](../method/release-control.md) · [APS / RTS / RTD 闭环](../method/aps-rts-rtd-loop.md) · [指标体系](../method/metrics.md)
