---
title: "04 · Etch Rework 与 Q-time 后窗"
description: "不可逆减材下的受限返工与 SAW 闭环、铝刻蚀自催化腐蚀完整反应链、Pre-Etch 窗口对齐、下游 Wet Clean 换槽对刻蚀门控的反向约束及 ADI-to-AEI 前馈 APC。"
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E90", "E116", "E157"]
---

# 04 · Etch Rework 与 Q-time 后窗

<div class="keyline" markdown>

**Etch 出片绝不是风险的终点，恰恰是分钟级化学腐蚀与偏移雪崩的起点。** 刻蚀是不可逆减材工艺（One wafer, one attempt）；而铝刻蚀出腔后不足 30 分钟即可发生氯离子自催化腐蚀断线。RTD 若无视下游 Strip / Wet Clean 排队与**湿法换槽（Bath Change）窗口**，就会亲手把在制晶圆推入报废死局。 <span class="badge badge--done">v3.0</span>

</div>

---

## 1 不可逆减材下的受限返工与先导片（SAW）闭环

与光刻（洗胶可重涂重曝）不同，刻蚀一旦过刻击穿底层即整片报废。Etch 区的异常处理聚焦三类受限场景：

1. **欠刻补刻（Under-Etch Re-Etch）**：极少数未刻穿且未伤底层的批次，经工程评估后允许定向补刻；
2. **残留清理重跑（Post-Etch Strip / Clean Rework）**：AEI 检出聚合物或卤素残留，退回 Strip/Wet Clean 重洗；
3. **先导片验证（SAW）**：高价值关键层或 Wet PM 后首单拆出 1–2 片先行刻蚀送检 AEI，确认达标后微调参数放行其余 23–24 片母批并合批。

关键数据字段涵盖：`rework_type`、`original_chamber`、`wafer_chamber_map`（**强依赖 SEMI E90 + E157 片级 PM 映射**，单腔漂移时可精准拆批防整盒连坐）、`reason_code`、`priority_policy` 与 `capacity_reserve`（保护 SAW 回归母批）。

---

## 2 三大刻蚀 Q-time 窗口物理机理与完整反应链

| Q-time 管控区间 | 物理化学失效机理 | 典型工程窗口量级 | 工艺缓解 + RTD 联控手段 |
| :--- | :--- | :--- | :--- |
| **Post-Metal Etch（Al-Cu / Ti / W）→ Ashing / Strip & Wet Clean** | $\text{Cl}_2/\text{BCl}_3$ 刻蚀残留吸湿性 $\text{AlCl}_3$，遇空气水汽迅速触发**自催化腐蚀反应链**：<br>**首步水解**：$\text{AlCl}_3 + 3\text{H}_2\text{O} \rightarrow \text{Al(OH)}_3 + 3\text{HCl}\uparrow$<br>**循环点蚀**：$6\text{HCl} + 2\text{Al} \rightarrow 2\text{AlCl}_3 + 3\text{H}_2\uparrow$<br>最终生成 $\text{Al}_2\text{O}_3$ 腐蚀缺陷（IEEE TSM 实验证实 2–3.5 ppbv 洁净室 HCl 暴露 2 h 即检出缺陷 <span class="ev ev--a">A 文献/SEMI</span>） | 刻蚀出腔至 $\text{O}_2$ 去胶 **<30 min（理想 <10 min）**；去胶至湿洗常 **~20 min** <span class="ev ev--b">B 原厂规格</span> | 1) 原位 30–60 s $\text{CHF}_3/\text{H}_2\text{O}$ 钝化或串联原位 Strip 腔；<br>2) **上游门控 + $\text{N}_2$ 柜 + 动态 Slack 提权** |
| **Post-BEOL Low-k / Cu Dual Damascene → Strip / Wet Clean** | 裸露铜遇 $\text{O}_2$ 去胶生 2–5 nm $\text{CuO}$、残留卤素诱发铜点蚀；多孔 Low-k（$k < 3.0$）碳耗竭（$\text{Si–CH}_3 \to \text{Si–OH}$）并吸湿致 TDDB 击穿 | 依原位后处理（PET）与 $\text{N}_2$ FOUP 吹扫能力而定，严压至最短可控窗 | 还原性 $\text{H}_2/\text{N}_2$ 低损伤去胶 + PET 钝化 + 与下游湿洗队列预留 |
| **Pre-Etch（Litho Develop / Hard Bake → Etch）** | 光刻端最严苛窗口在曝光至 PEB（<60 s，见 [00 · Litho](../basics/litho.md#51-pcd--ped-光酸扩散与-t-topping-失效)）；显影/坚膜后胶膜虽趋稳，但滞留过久仍吸湿降抗蚀选择比或生表面电荷 | 敏感胶 **<1–4 h**（超期需复烤/检测），常规稳定硬烤胶 **<24 h** <span class="ev ev--d">D 厂内标定</span> | **核心策略**：宁让批次在相对安全的 Pre-Etch 端（配 $\text{N}_2$ 干燥柜）等待，绝不盲目放行进入短命的 Post-Etch 腐蚀走廊 |

---

## 3 上游门控 + Wet Clean 换槽反向约束 + 动态提权

### 3.1 第一保险：上游门控（含下游 Wet Clean 换槽反向约束）

当金属或 Low-k 刻蚀机空出请求派工时，RTD 在放行前**不仅查询下游 Strip/Wet Clean 的当前队列排队等待时间**，还必须叠加**湿法槽式/药液循环的计划换槽（Bath Change / Drain & Refill）不可用窗口** $T_{\text{bath\_change,down}}$：

$$T_{\text{wait,down}}(\text{projected\_etch\_out}) + T_{\text{bath\_change,down}} + T_{\text{AMHS}} > \alpha \cdot Q_{\text{limit}}$$

- **换槽反向约束机理**：下游槽式 Wet Clean 到达 **Bath Life（槽液寿命）**上限后必须排液、清洗、重配药液并升温稳态（通常耗时 **30–90 min** <span class="ev ev--d">D 厂内标定</span>），期间槽体完全不可进片。若刻蚀派工未感知下游即将触发的换槽窗口，即便当前排队为空，批次出腔后仍会精准撞上湿洗换槽停机，100% 击穿 Post-Metal/Post-Strip 腐蚀后窗。
- 安全系数 $\alpha$ 通常取 **0.6–0.7** <span class="ev ev--d">D 厂内标定</span>。不等式成立时，RTD 主动拒派高危批次并落盘原因码 `DOWNSTREAM_QTIME_OR_BATH_CHANGE_BLOCK`。

### 3.2 第二保险：出腔后动态提权（Dynamic Escalation）

批次出腔打下精确时间戳 $t_{\text{out}}$ 后，RTD 连续重算剩余松弛时间：

$$\text{Slack}(t) = \left(t_{\text{out}} + Q_{\text{limit}}\right) - t - T_{\text{AMHS}} - T_{\text{proc,down}}$$

当 $\text{Slack}(t)$ 跌破警戒线（如 Post-Al 剩余 **<10 min** <span class="ev ev--d">D 厂内标定</span>），自动提权至最高级 Q-time 急件强抢下游加载口，并联动 MCS 下发 AMHS 优先搬运指令。

```text
# 上游刻蚀 Track-in 前门控（含 Wet Clean 换槽反向约束）
if lot.has_strict_post_etch_qtime:
    eta_down = query_downstream_wait(lot.next_step, projected_etch_out)
    bath_block = query_bath_change_overlap(lot.wet_clean_step, projected_etch_out, lot.qtime_limit)
    if eta_down + bath_block + amhs_eta > alpha * lot.qtime_limit:
        reject_with_reason(lot, "DOWNSTREAM_QTIME_OR_BATH_CHANGE_BLOCK")
    else:
        reserve_downstream_slot(lot, projected_etch_out)
```

---

## 4 ADI-to-AEI 前馈/反馈 APC 与高速 FDC/VM 拦截

- **ADI-to-AEI 前馈 + 反馈 R2R APC**：利用上游光刻 ADI CD 或膜厚数据微调刻蚀 Trim Time / 温度 / 离子能量，再耦合 AEI 实测或 VM 的 EWMA/ILC 反馈消除腔室漂移。公开研究实证：65 nm OCD 前馈可将 **6 nm ADI 极差压至 <1 nm AEI 极差**；HAR 前馈将 CD 波动降 **30%–50%** <span class="ev ev--a">A 文献/SEMI</span>。RTD 严格执行 `Etch R2R Check`，被 Block 批次 P0 硬拦截。
- **高速 EDA（0.1 s）FDC / VM 防“偏移雪崩”**：通过 Interface A 以 0.1 s 间隔并发采集 $\ge 5,000$ 参数 <span class="ev ev--b">B 原厂规格</span>，检出异常秒级触发 `dispatch_state → INHIBIT` 与 Auto-Hold。

---

## 5 核心验证指标

- `post_etch_qtime_violation_rate`（超窗占比，趋近 **0**）；
- `bath_change_gate_block_count`（下游 Wet Clean 换槽反向门控成功拦截次数）；
- `etch_out_to_strip_wait`（出腔至去胶/清洗均值与 P95）；
- `saw_mother_lot_wait_time`（母批等 SAW 回传冻结时长）；
- `wafer_level_e157_trace_coverage`（片级 PM 腔室映射完整率，目标 **100%**）。

---

相关：[Etch 区派工档案](index.md) · [05 · 避坑清单与文献](05-避坑清单.md) · [Q-time 走廊](../topics/qtime-corridor.md) · [AMHS/MCS 联动](../topics/amhs-mcs-coupling.md)
