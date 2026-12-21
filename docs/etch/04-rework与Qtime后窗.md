---
title: Etch Rework 与 Q-time 后窗
description: 不可逆减材下的受限返工与先导片（SAW）闭环、三大刻蚀 Q-time 腐蚀/吸湿物理机理、上游门控+下游动态提权双保险算法、ADI-to-AEI 前馈 APC 与 EDA 0.1 s FDC 拦截。
---

# Etch Rework 与 Q-time 后窗

<div class="keyline" markdown>

**Etch 出片绝不是风险的终点，恰恰是分钟级化学腐蚀与偏移雪崩的起点。** 刻蚀是不可逆减材工艺（One wafer, one attempt），过刻即报废；而铝刻蚀出腔后不足 30 分钟即可发生氯离子自催化腐蚀断线。RTD 若只盯着刻蚀机“不空转”而无视下游 Strip/Wet Clean 拥堵与 ADI-to-AEI 闭环，就会亲手制造报废。 <span class="badge badge--done">1.0</span>

</div>

---

## 1 不可逆减材下的受限返工与先导片（SAW）闭环

与光刻（洗掉光刻胶即可重涂重曝）截然不同，干法刻蚀遵循**“一片晶圆、一次机会、无法常规返工”**的物理铁律——一旦过刻击穿底层栅氧或线宽过窄，整片晶圆价值瞬间归零。在 Etch 区，所谓“Rework / 异常处理”主要涵盖三类高度受限的场景，必须与普通生产批隔离建模：

1. **欠刻补刻（Under-Etch Re-Etch）**：极少数因膜厚偏厚或终点误判导致残留未刻穿（但未伤底层）的批次，经工程评估后允许执行定向补刻；
2. **残留清理重跑（Post-Etch Strip / Clean Rework）**：AEI 检出聚合物或卤素残留，退回 Strip/Wet Clean 重洗；
3. **先导片验证（Send-Ahead / Pilot Wafer, SAW）**：高价值关键层或 Wet PM 大修后首单，MES 自动从 25 片母批拆出 **1–2 片**先行刻蚀并疾驰送检 AEI，确认 CD 与形貌落靶后再按微调参数放行其余 23–24 片母批并合批流转。

### Rework / SAW 关键数据字段

| 字段 | 用途与工程约束 |
| :--- | :--- |
| `rework_type` | `UNDER_ETCH_REETCH` / `POST_STRIP_CLEAN` / `SAW_PILOT` / `ENG_HOLD` |
| `original_chamber` | 是否强制回原腔室（补刻或 SAW 母批通常需回原腔或同匹配池，保持 CD Bias 一致） |
| `wafer_chamber_map` | **依赖 SEMI E90 + E157 记录每片晶圆实际加工的 PM 编号**；单腔漂移时可精准拆批（Split），避免整盒 25 片连坐报废 |
| `reason_code` | `UNDER_ETCH` / `RESIDUE` / `CD_OUT` / `PROFILE` / `ENDPOINT_MISS` |
| `priority_policy` | 严禁无脑将所有返工优先级拉满挤垮正常批；SAW 子批给最高急件权防母批干等，常规补刻受控限额 |
| `capacity_reserve` | 为高优 SAW 回归母批在原匹配腔室预留回归窗口，防母批滞留超 Pre-Etch 窗口 |

---

## 2 三大刻蚀 Q-time 窗口物理机理与量级

刻蚀前后存在三类截然不同的时间敏感走廊，RTD 必须区分“安全等待区”与“高危倒计时区”：

| Q-time 管控区间 | 物理化学失效机理 | 典型工程窗口量级 | 工艺缓解 + RTD 调度联控手段 |
| :--- | :--- | :--- | :--- |
| **Post-Metal Etch（Al-Cu / Ti / W）→ Ashing / Strip & Wet Clean** | $\text{Cl}_2/\text{BCl}_3$ 刻蚀残留吸湿性金属卤化物（$\text{AlCl}_3$、$\text{TiCl}_x$），遇空气水汽迅速水解生成盐酸触发自催化点蚀断线：$6\text{HCl} + 2\text{Al} \rightarrow 2\text{AlCl}_3 + 3\text{H}_2$，最终生成 $\text{Al}_2\text{O}_3$ 腐蚀缺陷（IEEE TSM 实验证实仅 2–3.5 ppbv 洁净室 HCl 暴露 2 h 即检出缺陷） | 刻蚀出腔至 $\text{O}_2$ 去胶 **<30 min（理想 <10 min）**；部分产品去胶至湿洗 **~20 min** | 1) **工艺**：腔内 30–60 s 无偏压 $\text{CHF}_3/\text{H}_2\text{O}$ 原位钝化或串联原位 Strip 腔；<br>2) **RTD**：**上游门控（Upstream Gating）** + $\text{N}_2$ 充气柜缓存 + 剩余 Slack 动态提权 |
| **Post-BEOL Low-k / Cu Dual Damascene → Strip / Wet Clean** | 裸露铜遇 $\text{O}_2$ 去胶生成 2–5 nm $\text{CuO}$ 抬升接触电阻，残留 $\text{F}^-/\text{Cl}^-$ 诱导铜点蚀；多孔 Low-k（$k < 3.0$）碳耗竭（$\text{Si–CH}_3 \to \text{Si–OH}$，$k$ 值飙升 0.3–1.0）并吸湿引发 TDDB 击穿 | 依是否具备原位后处理（PET）与 $\text{N}_2$ FOUP 吹扫而定，工程上严压至最短可控窗口 | 1) **工艺**：还原性 $\text{H}_2/\text{N}_2$ 或 $\text{H}_2/\text{He}$ 低功率（<300 W）去胶 + PET 钝化 + $\text{N}_2$ FOUP；<br>2) **RTD**：与下游单片湿洗机（弱酸/中性 EKC 配方）建立实时队列预留 |
| **Pre-Etch（Litho Develop / Hard Bake → Etch）** | 光刻端最严苛窗口在曝光至 PEB（<60 s）；硬烤后胶膜虽趋稳，但滞留过久仍会吸湿降选择比或生表面电荷 | 敏感胶 **<1 h**（超期复烤），常规稳定胶 **<24 h** | **核心策略**：下游 Strip/Clean 堵塞时，RTD 宁可让批次在相对安全的 Pre-Etch 端（配干燥 $\text{N}_2$ 柜）等待，绝不放行进入短命的 Post-Etch 腐蚀区间 |

---

## 3 上游门控 + 下游动态提权双保险算法

应对分钟级 Post-Etch Q-time，绝不能靠“出腔超期后拉响报警救火”，必须构建闭环双保险：

### 3.1 第一保险：上游门控（Upstream Dispatch Gating）

当金属或 Low-k 刻蚀机空出请求派工时，RTD 在放行前实时查询下游 Strip/Ash 与 Wet Clean 的活跃腔室数、在制队列深度与预计排队等待时间 $T_{\text{wait,down}}$，连同 AMHS 搬运耗时 $T_{\text{AMHS}}$ 进行门控判别：

$$T_{\text{wait,down}}(\text{projected\_etch\_out}) + T_{\text{AMHS}} > \alpha \cdot Q_{\text{limit}}$$

其中 $\alpha$ 为安全系数（通常取 **0.6–0.7**，为下游突发微停留出缓冲）。一旦不等式成立，RTD 主动**拒绝派发该高危批次**，将其暂留相对安全的 Pre-Etch 端，转而派发无严格后窗约束的普通批次或穿插短时干洗。

### 3.2 第二保险：下游动态提权（Dynamic Escalation）

批次一旦完成刻蚀出腔、MES 打下精确出腔时间戳 $t_{\text{out}}$，RTD 立即按剩余松弛时间（Slack）或单位剩余工时松弛度（S/RW）连续重算优先级：

$$\text{Slack}(t) = \left(t_{\text{out}} + Q_{\text{limit}}\right) - t - T_{\text{AMHS}} - T_{\text{proc,down}}$$

当 $\text{Slack}(t)$ 跌破警戒线（如 Post-Al 剩余 **<10 min**），自动触发最高级 Q-time 急件抢占下游去胶/清洗机台的下一加载口，并联动 MCS 触发 AMHS 优先派车（Priority Transfer）。

### 规则执行伪代码骨架

```text
# 1. 上游刻蚀 Track-in 前门控
if lot.has_strict_post_etch_qtime:
    eta_down = query_downstream_wait(lot.next_step, projected_etch_out)
    if eta_down + amhs_eta > alpha * lot.qtime_limit:
        reject_with_reason(lot, "DOWNSTREAM_QTIME_GATE_BLOCK")
    else:
        reserve_downstream_slot(lot, projected_etch_out)

# 2. SAW 母批回归保护
if lot.is_saw_mother_lot and lot.requires_original_chamber:
    reserve_original_chamber_window(lot.original_chamber, saw_eta)

# 3. 出腔后下游动态提权
if lot.in_post_etch_qtime and lot.remaining_slack < CRITICAL_SLACK_MIN:
    escalate_to_super_hot(lot)
    trigger_amhs_priority_dispatch(lot)
```

---

## 4 ADI-to-AEI 前馈/反馈 APC 与高速 FDC/VM 拦截

不可逆刻蚀的良率防线不仅依赖时间窗，更依赖与过程控制系统的实时耦合：

- **ADI-to-AEI 前馈 + 反馈 R2R APC**：利用上游光刻 ADI CD 或刻蚀前膜厚数据，在刻蚀前自动微调 Trim Time、各向同性比例或分区域温控/离子能量，再耦合 AEI 实测/虚拟量测（VM）的 EWMA/ILC 反馈消除腔室自身随 RF Hours 的漂移。实证成效极为显著：65 nm 节点 OCD 前馈可将 **6 nm 的 ADI 批间极差压至 <1 nm 的 AEI 极差**；HAR 前馈可将 CD 波动降 **30%–50%**、边缘良率提 **0.5%–2%**；基于光刻 CD 分档调节各向同性的前馈仿真更将刻蚀合格率从 **60.82% 拉升至 96.77%**（即便伴随工艺微调降速，良率增益足以覆盖高达 37.14% 的节拍折损）。RTD 端必须严格执行 `Etch R2R Check`，被 APC Block 的批次 P0 硬拦截。
- **高速 EDA（0.1 s）FDC / VM 防“偏移雪崩”**：离线 AEI 电镜（CD-SEM）抽检存在数小时滞后，仅靠离线 SPC 会导致机台连续报废数十批。现代 300 mm 刻蚀机通过 **EDA（Interface A）** 以 **0.1 s 间隔并发采集 $\ge 5,000$ 个传感器参数**（OES 谱线、反射功率、C1/C2 电容、腔压与 ESC He 背压），一旦 FDC/VM 检出异常偏离，数秒内触发 MES 自动锁批（Auto-Hold）与锁腔（`dispatch_state → INHIBIT`），彻底阻断偏移雪崩。

---

## 5 核心验证指标与常见避坑

| 验证指标 | 定义与监控目标 |
| :--- | :--- |
| `post_etch_qtime_violation_rate` | Post-Al / Post-Low-k 超窗批次占比（目标趋近于 **0**） |
| `etch_out_to_strip_wait` | 刻蚀出腔至进入去胶/清洗的平均与 P95 等待时长 |
| `downstream_reservation_hit_rate` | 上游门控预约下游窗口的实际命中率 |
| `saw_mother_lot_wait_time` | 母批等待 1–2 片 SAW 量测回传的平均冻结时长 |
| `wafer_level_e157_trace_coverage` | 片级 PM 腔室映射完整率（目标 **100%**，确保单腔漂移可精准拆批） |

**四大避坑要点**：
- 不要只优化 Etch Track-in 稼动率而放任出腔后在 Strip/Clean 门口排长队；
- 不要把下游堵塞导致的门控拦截误归因为 Etch 设备 OEE 故障；
- 不要把所有补刻/返工批次无脑拉满最高优先级，避免挤垮正常高优批交期；
- 绝不能缺失 SEMI E90/E157 片级腔室追溯，否则单腔漂移即被迫整盒报废。

---

相关：[Etch 区派工档案](index.md) · [Etch 避坑清单](05-避坑清单.md) · [Q-time 走廊](../topics/qtime-corridor.md) · [AMHS/MCS 联动](../topics/amhs-mcs-coupling.md)
