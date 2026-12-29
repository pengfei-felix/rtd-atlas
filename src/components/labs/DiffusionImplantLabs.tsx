import { useMemo, useState } from 'react';
import { DualAxisBarLineChart, MultiCurveChart } from '../charts/CleanroomCharts';

/* ==========================================================================
   LAB-03 · DIFFUSION 扩散与热处理实验室
   - 修复热曲线顶部 Peak 1050°C 文字与橙色平台线重叠（留足 padding 与温度刻度）
   - 修复 MBS=1 满载率死锁 17% 的计算（计入前炉运行期间自然到达合并的批次）
   - 新增 MBS 1→6 满批率 vs 平均等炉时长双轴 SVG 图（高亮当前 MBS 档位）
   - 新增 温度阶梯 Campaign vs 随机乒乓切换耗时对比条
   - 新增 交互式 24 格代表性石英舟槽位映射盘（挡片/产品片/控片/Filler Dummy）
   ========================================================================== */

const THERMAL_PROFILES = [
  {
    id: 'wetox',
    name: 'Wet Oxidation',
    peak: 950,
    standby: 600,
    duration: 5.5,
    batch: 150,
    note: '水汽氧化长厚场氧，对前道 HF-last 清洗 Q-Time 极敏感，600°C 慢速进舟防热应力滑移位错。',
  },
  {
    id: 'dryox',
    name: 'Dry Oxidation',
    peak: 1050,
    standby: 650,
    duration: 7.0,
    batch: 150,
    note: '1050°C 高温干氧生长致密氧化层，上下温区均温要求 ±0.5°C，强制同炉配备上/中/下 3 片 Monitor 控片。',
  },
  {
    id: 'lpcvd',
    name: 'LPCVD SiN / Poly',
    peak: 780,
    standby: 550,
    duration: 8.5,
    batch: 150,
    note: '低压热分解双面高保形成膜，单炉周期长达 8.5h，不满炉空槽位必须用 Filler Dummy 补齐防气流失真。',
  },
  {
    id: 'rta',
    name: 'Spike RTA (单片)',
    peak: 1050,
    standby: 400,
    duration: 0.45,
    batch: 25,
    note: '卤素灯/激光秒级尖峰退火激活注入掺杂（25 片整盒约 27 min），零组炉等待但受热预算严格锁定。',
  },
];

function evalFurnaceBatching(mbsVal: number, arrRateDay: number, mwtHours: number, cycleHours: number) {
  // 前一炉运行 cycleHours 期间，队列已自然累积的同温区来料批数（打破 MBS=1 恒锁 1/6=17% 的假死锁！）
  const hourlyArr = arrRateDay / 24;
  const naturalAccum = Math.min(6, Math.max(1, 1 + hourlyArr * cycleHours * 0.62));
  // 若目标 MBS 高于自然累积，则需额外开窗等待（受最大等待窗 MWT 截断）
  const extraNeeded = Math.max(0, mbsVal - naturalAccum);
  const rawExtraWait = extraNeeded / Math.max(0.08, hourlyArr);
  const actualExtraWait = Math.min(mwtHours, rawExtraWait);
  const naturalQueueWait = Math.min(cycleHours * 0.38, (naturalAccum - 1) * 0.55);
  const avgWaitH = Number((naturalQueueWait + actualExtraWait * 0.75).toFixed(1));
  const achievedLots = Math.min(6, naturalAccum + actualExtraWait * hourlyArr);
  const fillPct = Math.min(100, Math.round((achievedLots / 6) * 100));
  return { achievedLots, fillPct, avgWaitH };
}

type BoatSlotRole = 'BAFFLE' | 'MONITOR' | 'PRODUCT' | 'FILLER';

export function DiffusionLab() {
  const [mbs, setMbs] = useState(4); // Min Batch Size (1..6 Lots)
  const [arrRate, setArrRate] = useState(9); // Lots/day
  const [mwt, setMwt] = useState(5); // Max Wait Time (hours)
  const [profileId, setProfileId] = useState('dryox');
  const [selectedSlot, setSelectedSlot] = useState<number>(11);

  const profile = THERMAL_PROFILES.find((p) => p.id === profileId) ?? THERMAL_PROFILES[1];
  const cycleH = profile.id === 'rta' ? 1.2 : profile.duration;

  const mbsChartData = useMemo(() => {
    return [1, 2, 3, 4, 5, 6].map((k) => {
      const res = evalFurnaceBatching(k, arrRate, mwt, cycleH);
      return {
        label: `MBS=${k}`,
        subLabel: `${k * 25}片门槛`,
        barValue: res.fillPct,
        lineValue: res.avgWaitH,
        fillPct: res.fillPct,
        avgWaitH: res.avgWaitH,
        achievedLots: res.achievedLots,
      };
    });
  }, [arrRate, mwt, cycleH]);

  const currentMetrics = mbsChartData[mbs - 1];
  const qtimeRisk =
    currentMetrics.avgWaitH > 4.2 ? '高危 (易击穿前洗窗)' : currentMetrics.avgWaitH > 2.4 ? '警戒' : '安全';
  const qtimeColor =
    currentMetrics.avgWaitH > 4.2
      ? 'var(--danger)'
      : currentMetrics.avgWaitH > 2.4
        ? 'var(--accent)'
        : 'var(--ok)';

  // 24 格代表性立式石英舟槽位映射（上下各 2 格隔热挡片 Baffle + 上/中/下 3 格 Monitor + 17 格工艺区 = 映射 1..6 Lots 产品片与自动补位 Filler Dummy）
  const productLotCount = Math.max(1, Math.min(6, Math.round(currentMetrics.achievedLots)));
  const boatSlots: { idx: number; zoneLabel: string; role: BoatSlotRole; detail: string }[] = useMemo(() => {
    // 17 个主载片代表槽按比例分配给 productLotCount / 6
    const prodQuota = Math.round((productLotCount / 6) * 17);
    let prodAssigned = 0;

    return Array.from({ length: 24 }, (_, i) => {
      if (i <= 1 || i >= 22) {
        return {
          idx: i + 1,
          zoneLabel: i <= 1 ? 'Top Baffle' : 'Bot Baffle',
          role: 'BAFFLE',
          detail: '炉口/炉底石英或碳化硅隔热挡片区（Baffle Dummy），阻挡炉口辐射热散失，保护产品区 ±0.5°C 均温。',
        };
      }
      if (i === 3 || i === 11 || i === 19) {
        const pos = i === 3 ? 'TOP 上温区' : i === 11 ? 'CTR 中温区' : 'BOT 下温区';
        return {
          idx: i + 1,
          zoneLabel: `MON (${pos.split(' ')[0]})`,
          role: 'MONITOR',
          detail: `${pos}随炉氧化膜厚/颗粒控片（Monitor Wafer）：出炉后优先拆送椭偏仪量测，驱动炉管三温区 R2R 闭环。`,
        };
      }
      if (prodAssigned < prodQuota) {
        prodAssigned += 1;
        const lotNo = Math.min(productLotCount, Math.ceil((prodAssigned / Math.max(1, prodQuota)) * productLotCount));
        return {
          idx: i + 1,
          zoneLabel: `PROD L${lotNo}`,
          role: 'PRODUCT',
          detail: `正式量产晶圆槽位（归属第 ${lotNo}/${productLotCount} 批 FOUP）：入舟前须严格校验 HF-last 自然氧化 Q-Time 余量。`,
        };
      }
      return {
        idx: i + 1,
        zoneLabel: 'FILLER',
        role: 'FILLER',
        detail: '不满炉开炉（SRB）自动补位填充假片（Filler Dummy）：维持全舟层流气体动力学对称，防止边缘产品片膜厚翘曲！',
      };
    });
  }, [productLotCount]);

  const fillerDummyWafers = (6 - productLotCount) * 25;
  const activeSlotInfo = boatSlots[selectedSlot] ?? boatSlots[11];

  // 热工艺曲线坐标计算（留足顶部 padding 杜绝文字与橙色平台线重叠）
  const yOfTemp = (tempC: number) => {
    // 温度 400..1150 -> SVG y: 102..28
    const clamped = Math.min(1150, Math.max(400, tempC));
    return 102 - ((clamped - 400) / 750) * 74;
  };
  const yStandby = yOfTemp(profile.standby);
  const yPeak = yOfTemp(profile.peak);

  const thermalPath =
    profile.id === 'rta'
      ? `M 44 ${yStandby} L 152 ${yStandby} L 172 ${yPeak} L 192 ${yStandby} L 330 ${yStandby}`
      : `M 44 ${yStandby} L 76 ${yStandby} L 118 ${yPeak} L 246 ${yPeak} L 304 ${yStandby} L 330 ${yStandby}`;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* 左侧：SRB 参数控制 + MBS 1->6 双轴博弈图 */}
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
          <div className="text-xs font-semibold text-[var(--fg)]">
            组炉满载率 vs 不满炉开炉（SRB）博弈沙盘（满炉 = 6 Lots / 150 片）
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            {[
              { id: 'diff-mbs', label: '最小开炉 MBS', val: mbs, min: 1, max: 6, unit: 'Lots', set: setMbs },
              { id: 'diff-arr', label: '同温区来料率', val: arrRate, min: 3, max: 16, unit: '批/天', set: setArrRate },
              { id: 'diff-mwt', label: '最大等待 MWT', val: mwt, min: 1, max: 10, unit: 'h', set: setMwt },
            ].map((s) => (
              <div key={s.id} className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5">
                <div className="flex justify-between text-[11px]">
                  <label htmlFor={s.id} className="text-[var(--fg-secondary)]">
                    {s.label}
                  </label>
                  <span className="font-mono font-bold text-[var(--primary)]">
                    {s.val} {s.unit}
                  </span>
                </div>
                <input
                  id={s.id}
                  aria-label={s.label}
                  type="range"
                  min={s.min}
                  max={s.max}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[var(--primary)]"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 text-center" aria-live="polite">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">预期满批率</div>
              <div className="font-mono text-base font-bold text-[var(--primary)]">{currentMetrics.fillPct}%</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">平均等炉时长</div>
              <div className="font-mono text-base font-bold text-[var(--fg)]">{currentMetrics.avgWaitH} h</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">前洗 Q-Time 风险</div>
              <div className="font-mono text-xs font-bold leading-6" style={{ color: qtimeColor }}>
                {qtimeRisk}
              </div>
            </div>
          </div>

          <DualAxisBarLineChart
            title="MBS 1→6 档位：满批率 (%) vs 平均组炉等待 (h)"
            subtitle="计入前炉运行期间自然聚批效应（点击柱体可直接切 MBS）"
            data={mbsChartData}
            barLabel="预期满批率"
            barUnit="%"
            barMax={105}
            lineLabel="组炉等待"
            lineUnit="h"
            lineMax={8}
            highlightIndex={mbs - 1}
            onSelectIndex={(idx) => setMbs(idx + 1)}
            height={205}
            ariaLabel="立式炉管最小开炉批数与满批率及等待时长双轴图"
          />
        </div>

        {/* 右侧：无重叠热工艺曲线 + 温区阶梯 Campaign vs 随机乒乓对比 */}
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
          <div className="text-xs font-semibold text-[var(--fg)]">典型热预算曲线与温区阶梯（Temperature Campaign）</div>

          <div className="flex flex-wrap gap-1.5">
            {THERMAL_PROFILES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setProfileId(p.id)}
                aria-pressed={profileId === p.id}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  profileId === p.id
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-slate-950'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          {/* 修复顶部重叠后的带刻度热曲线 SVG */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3">
            <svg viewBox="0 0 355 126" className="w-full select-none" role="img" aria-label="炉管热工艺升降温曲线">
              {/* 顶部独立状态栏，绝不与 y>=28 的平台曲线重叠 */}
              <text x="44" y="13" fill="var(--accent)" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
                Peak {profile.peak} °C · 进出舟恒温 {profile.standby} °C
              </text>
              <text x="334" y="13" textAnchor="end" fill="var(--fg-muted)" fontSize="9" fontFamily="var(--font-mono)">
                周期 ~{profile.duration}h · {profile.batch}片
              </text>

              {/* 温度网格刻度 */}
              {[400, 750, 1050].map((t) => {
                const y = yOfTemp(t);
                return (
                  <g key={t}>
                    <line
                      x1="42"
                      y1={y}
                      x2="334"
                      y2={y}
                      stroke={t === 400 ? 'var(--border-strong)' : 'var(--border)'}
                      strokeDasharray={t === 400 ? undefined : '3 3'}
                    />
                    <text
                      x="38"
                      y={y + 3}
                      textAnchor="end"
                      fill="var(--fg-muted)"
                      fontSize="8.5"
                      fontFamily="var(--font-mono)"
                    >
                      {t}°
                    </text>
                  </g>
                );
              })}

              <line x1="42" y1="22" x2="42" y2="104" stroke="var(--border-strong)" />

              {/* 热曲线本体 */}
              <path
                d={thermalPath}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* 阶段标注（置于曲线下方空白处） */}
              <text x="60" y="117" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
                慢速进舟
              </text>
              <text x="180" y="117" textAnchor="middle" fill="var(--fg-secondary)" fontSize="8.2" fontFamily="var(--font-mono)">
                {profile.id === 'rta' ? '尖峰退火 (秒级)' : '升温 + 恒温氧化/沉积平台'}
              </text>
              <text x="298" y="117" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
                受控降温出舟
              </text>
            </svg>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--fg-secondary)]">{profile.note}</p>
          </div>

          {/* 温度阶梯 Campaign vs 随机乒乓切换耗时对比条 */}
          <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--fg)]">4 批跨温区炉管排程耗时对比（热惯性非对称损耗）</span>
              <span className="font-mono text-[11px] font-bold text-[var(--ok)]">节省 4.2 h 空炉降温</span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[10.5px]">
                <span className="font-semibold text-[var(--ok)]">
                  单向阶梯 Campaign (600° → 780° → 950° → 1050°C)
                </span>
                <span className="text-[var(--fg)]">总占炉 26.8 h (空炉调温 1.3 h)</span>
              </div>
              <div className="flex h-3.5 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-subtle)]">
                <div style={{ width: '81%' }} className="bg-[var(--primary)]" title="有效炉内加工 25.5h" />
                <div style={{ width: '4.5%' }} className="bg-[var(--ok)]" title="阶梯顺向升温整定 1.3h" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[10.5px]">
                <span className="font-semibold text-[var(--danger)]">
                  随机乒乓切换 (1050° → 600° → 1050° → 780°C)
                </span>
                <span className="text-[var(--fg)]">总占炉 31.0 h (空炉降温整定 5.5 h)</span>
              </div>
              <div className="flex h-3.5 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-subtle)]">
                <div style={{ width: '81%' }} className="bg-[var(--primary)]" title="有效炉内加工 25.5h" />
                <div style={{ width: '19%' }} className="bg-[var(--danger)]" title="空炉慢速冷却与重稳损耗 5.5h" />
              </div>
            </div>
            <p className="text-[11px] text-[var(--fg-muted)]">
              物理根因：石英管升温速率可达 8–10 °C/min，但高温向低温受控自然冷却仅 2.5 °C/min + 45 min 均温稳定。
            </p>
          </div>
        </div>
      </div>

      {/* 底部：交互式 24 格代表性立式石英舟槽位映射盘 */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-[var(--fg)]">
              立式石英舟 24 代表区段槽位映射盘（150 片满舟联动：当前装入 {productLotCount} 批产品 + 需补{' '}
              <span className="font-mono text-[var(--accent)]">{fillerDummyWafers} 片</span> Filler Dummy）
            </span>
          </div>
          <div className="flex flex-wrap gap-3 font-mono text-[10.5px]">
            <span className="inline-flex items-center gap-1 text-[var(--fg-secondary)]">
              <span className="h-2.5 w-2.5 rounded-xs border border-[var(--border-strong)] bg-[var(--bg-elevated)]" />
              Baffle 隔热挡片
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--ok)]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[var(--ok)]" />
              Monitor 三区控片
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--primary)]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[var(--primary)]" />
              Product 量产片
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--accent)]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[var(--accent)]" />
              Filler 补位假片
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-12">
          {boatSlots.map((slot, idx) => {
            const isSel = idx === selectedSlot;
            const toneCls =
              slot.role === 'PRODUCT'
                ? 'border-[var(--primary-border)] bg-[var(--primary-soft)] text-[var(--primary)]'
                : slot.role === 'MONITOR'
                  ? 'border-[var(--ok)] bg-[var(--bg-elevated)] text-[var(--ok)]'
                  : slot.role === 'FILLER'
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]';
            return (
              <button
                key={slot.idx}
                type="button"
                onClick={() => setSelectedSlot(idx)}
                className={`rounded-lg border px-1.5 py-1.5 text-center font-mono transition ${toneCls} ${
                  isSel ? 'ring-2 ring-[var(--primary)]' : ''
                }`}
              >
                <div className="text-[9px] opacity-75">S-{String(slot.idx).padStart(2, '0')}</div>
                <div className="mt-0.5 truncate text-[10px] font-bold">{slot.zoneLabel}</div>
              </button>
            );
          })}
        </div>

        <div
          className="mt-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--fg-secondary)]"
          aria-live="polite"
        >
          <strong className="font-mono text-[var(--fg)]">
            [区段 S-{String(activeSlotInfo.idx).padStart(2, '0')} · {activeSlotInfo.zoneLabel}]
          </strong>{' '}
          {activeSlotInfo.detail}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   LAB-04 · IMPLANT 离子注入实验室
   - 保留 300mm 1166.32 cm² 第一性 WPH 物理计算
   - 新增 Quad (4x) / Octa (8x) 多步扭角与厚胶放气降流（Outgassing Derating）开关
   - 新增 2mA / 5mA / 15mA 三束流 WPH vs Dose (log 10¹¹–10¹⁶) SVG 衰减曲线
   - 5 档色阶换源/换能阶热力矩阵
   ========================================================================== */

type TwistSteps = 1 | 4 | 8;

const IMP_SPECIES = ['B+', 'BF₂+', 'P+', 'As+', 'Ge+'];

// 5 档色阶：T1 快切(<3m) / T2 同族调束(8-12m) / T3 同型换气(22-26m) / T4 跨型 Ar 清腔(28-34m) / T5 硬禁切(BLOCK)
interface ImpCell {
  min: number;
  tier: 'T1' | 'T2' | 'T3' | 'T4' | 'T5';
  note: string;
}

const IMP_SETUP: Record<string, ImpCell> = {
  '0-0': { min: 2, tier: 'T1', note: '同物种 B+ 仅调剂量/同段能量（<3 min 级联不断流快切）。' },
  '0-1': { min: 9, tier: 'T2', note: '同为硼族，切换 BF₃ 分析磁铁与光路重整定，短时调束 9 min。' },
  '0-2': { min: 29, tier: 'T4', note: 'P 型 → N 型跨电学型切换：强制 Ar 等离子体惰性清腔 20+ min 消除硼残留。' },
  '0-3': { min: 33, tier: 'T4', note: 'B+ → As+ 跨型大换源，叠加剧毒砷烷管路吹扫、清腔与全自动调束。' },
  '0-4': { min: 24, tier: 'T3', note: '掺杂剂切非掺杂 Ge+ 预非晶化（PAI），需换气吹扫并重调束斑。' },
  '1-0': { min: 11, tier: 'T2', note: 'BF₂+ → B+ 同硼源降氟切换，需监控钨-卤素循环灯丝/阴极状态。' },
  '1-1': { min: 2, tier: 'T1', note: '同物种 BF₂+ 超浅结连跑；高剂量厚胶须严控靶室气压 <3×10⁻⁵ Torr。' },
  '1-2': { min: 0, tier: 'T5', note: 'P0 硬禁切：含氟条件下 Mo++ (98/2=49 amu) 与 BF₂+ (49 amu) 质荷比完全重叠，直接污染器件！' },
  '1-3': { min: 0, tier: 'T5', note: 'P0 硬禁切：超浅结氟硼与重金属感砷源交叉污染红线，需物理分机或换离子源室。' },
  '1-4': { min: 25, tier: 'T3', note: '同含氟气系切换 GeF₄，需常规管路吹扫与磁分析器标定。' },
  '2-0': { min: 31, tier: 'T4', note: 'N 型 → P 型切换，磷蒸汽腔壁记忆效应极强，须满额 Ar 清腔 + 控片验证。' },
  '2-1': { min: 0, tier: 'T5', note: 'P0 硬禁切：严防磷记忆效应反型污染超浅结 PMOS 源漏扩展区。' },
  '2-2': { min: 2, tier: 'T1', note: '同物种 P+ 连跑；切高能多价态（P++/P+++）时注意束流折损。' },
  '2-3': { min: 22, tier: 'T3', note: '同 N 型跨气源切换（PH₃ → AsH₃），无反型风险但需完整换气调束。' },
  '2-4': { min: 23, tier: 'T3', note: 'PH₃ 换气切 Ge+ PAI 注入。' },
  '3-0': { min: 34, tier: 'T4', note: 'As+ → B+ 跨型大换源，严防砷残余污染 P-Well 阈值电压。' },
  '3-1': { min: 0, tier: 'T5', note: 'P0 硬禁切：跨型重掺杂砷源严禁直切超浅结 BF₂+。' },
  '3-2': { min: 23, tier: 'T3', note: 'AsH₃ → PH₃ 同 N 型气源切换与束流重整定。' },
  '3-3': { min: 2, tier: 'T1', note: '同物种 As+ 大束流源漏连跑，关注离子源阴极 RUL 软锁预防批中熄弧。' },
  '3-4': { min: 25, tier: 'T3', note: 'As+ 换气吹扫切 Ge+。' },
  '4-0': { min: 22, tier: 'T3', note: '非电学活性 Ge+ 切 B+，无 P/N 反型风险，执行标准换气调束。' },
  '4-1': { min: 12, tier: 'T2', note: 'GeF₄ → BF₃ 同氟化物体系快速换气调束。' },
  '4-2': { min: 22, tier: 'T3', note: 'Ge+ → P+ 标准跨物种换气调束。' },
  '4-3': { min: 24, tier: 'T3', note: 'Ge+ → As+ 标准跨物种换气调束。' },
  '4-4': { min: 2, tier: 'T1', note: '同物种 Ge+ PAI 非晶化连跑。' },
};

function calcImplantWph(
  doseExpVal: number,
  beamMa: number,
  baseOverheadSec: number,
  twist: TwistSteps,
  outgassing: boolean,
) {
  const dose = Math.pow(10, doseExpVal);
  const area = 1166.32; // 300mm 晶圆含 1.65x 过扫描有效面积 (cm²)
  const eCharge = 1.602e-19;
  // 厚胶放气保护：为防靶室气压升破 3e-5 Torr 引发电荷中和剂量漂移，自动降束流 38% 并追加抽气恢复开销
  const effMa = outgassing ? beamMa * 0.62 : beamMa;
  const twistIndexSec = (twist - 1) * 2.3; // Quad +6.9s, Octa +16.1s 卡盘旋转定位与重扫开销
  const outgasPumpSec = outgassing ? 2.6 : 0;
  const totalOverhead = baseOverheadSec + twistIndexSec + outgasPumpSec;

  const tBeam = (dose * area * eCharge) / Math.max(1e-6, effMa * 1e-3);
  const tWafer = totalOverhead + tBeam;
  const wph = Math.min(500, Math.max(1, Math.round(3600 / tWafer)));
  return {
    effMa,
    totalOverhead,
    tBeam,
    wph,
    lotMin: ((tWafer * 25) / 60).toFixed(1),
    isBeamLimited: tBeam > totalOverhead,
  };
}

export function ImplantLab() {
  const [doseExp, setDoseExp] = useState(14.6); // 10^11 .. 10^16
  const [currentMa, setCurrentMa] = useState(5); // 0.5 .. 25 mA
  const [overheadSec, setOverheadSec] = useState(8); // 6 .. 18 s
  const [twist, setTwist] = useState<TwistSteps>(1);
  const [outgassing, setOutgassing] = useState<boolean>(false);
  const [energyCrossStep, setEnergyCrossStep] = useState<boolean>(false);
  const [pair, setPair] = useState('0-2');

  const calc = useMemo(
    () => calcImplantWph(doseExp, currentMa, overheadSec, twist, outgassing),
    [doseExp, currentMa, overheadSec, twist, outgassing],
  );

  // 2 mA / 5 mA / 15 mA 三束流 WPH vs Dose (log10 11..16) 曲线
  const beamCurves = useMemo(() => {
    const xs: number[] = [];
    for (let x = 11; x <= 16.001; x += 0.25) xs.push(Number(x.toFixed(2)));

    return [
      {
        id: 'b15',
        label: '15 mA (HC 大束流)',
        color: 'var(--ok)',
        points: xs.map((x) => ({ x, y: calcImplantWph(x, 15, overheadSec, twist, outgassing).wph })),
      },
      {
        id: 'b5',
        label: '5 mA (主力工作束流)',
        color: 'var(--primary)',
        points: xs.map((x) => ({ x, y: calcImplantWph(x, 5, overheadSec, twist, outgassing).wph })),
      },
      {
        id: 'b2',
        label: '2 mA (MC/低能减速束流)',
        color: 'var(--accent)',
        dashed: true,
        points: xs.map((x) => ({ x, y: calcImplantWph(x, 2, overheadSec, twist, outgassing).wph })),
      },
    ];
  }, [overheadSec, twist, outgassing]);

  const setupInfo = IMP_SETUP[pair];
  const extraEnergyMin = energyCrossStep && setupInfo.tier !== 'T5' ? 7 : 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* 左侧：第一性物理参数控制器 */}
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
          <div className="text-xs font-semibold text-[var(--fg)]">
            300mm 单片第一性 WPH 计算器（有效过扫面积 A = 1166.32 cm²）
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="imp-dose" className="text-[var(--fg-secondary)]">
                  注入剂量 Dose (log₁₀ 轴 10¹¹–10¹⁶)
                </label>
                <span className="font-mono font-semibold text-[var(--primary)]">
                  10^{doseExp.toFixed(1)} ions/cm²
                </span>
              </div>
              <input
                id="imp-dose"
                aria-label="离子注入剂量对数值"
                type="range"
                min={11}
                max={16}
                step={0.1}
                value={doseExp}
                onChange={(e) => setDoseExp(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--primary)]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="imp-beam" className="text-[var(--fg-secondary)]">
                  标称靶面束流 Beam Current
                </label>
                <span className="font-mono font-semibold text-[var(--primary)]">
                  {currentMa.toFixed(1)} mA{outgassing ? ` → 降额 ${calc.effMa.toFixed(1)} mA` : ''}
                </span>
              </div>
              <input
                id="imp-beam"
                aria-label="标称靶面束流毫安值"
                type="range"
                min={0.5}
                max={25}
                step={0.5}
                value={currentMa}
                onChange={(e) => setCurrentMa(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--primary)]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="imp-ovh" className="text-[var(--fg-secondary)]">
                  基础机械传片开销 T_mech
                </label>
                <span className="font-mono font-semibold text-[var(--primary)]">
                  {overheadSec}s (总开销 {calc.totalOverhead.toFixed(1)}s)
                </span>
              </div>
              <input
                id="imp-ovh"
                aria-label="基础机械传片秒数"
                type="range"
                min={6}
                max={18}
                step={1}
                value={overheadSec}
                onChange={(e) => setOverheadSec(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--primary)]"
              />
            </div>
          </div>

          {/* Quad/Octa 扭角 + 厚胶放气降流开关 */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-0.5 text-xs">
              {(
                [
                  { k: 1, label: '单步 1×' },
                  { k: 4, label: 'Quad 4× 扭角' },
                  { k: 8, label: 'Octa 8× 扭角' },
                ] as const
              ).map((t) => (
                <button
                  key={t.k}
                  type="button"
                  onClick={() => setTwist(t.k)}
                  aria-pressed={twist === t.k}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                    twist === t.k
                      ? 'bg-[var(--primary)] text-white dark:text-slate-950'
                      : 'text-[var(--fg-secondary)] hover:text-[var(--fg)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={outgassing}
              onClick={() => setOutgassing((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                outgassing
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: outgassing ? 'var(--accent)' : 'var(--fg-muted)' }}
              />
              厚胶放气降流 (-38% 束流)
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center" aria-live="polite">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">实时产能</div>
              <div className="font-mono text-base font-bold text-[var(--primary)]">{calc.wph} WPH</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">25片整批耗时</div>
              <div className="font-mono text-base font-bold text-[var(--fg)]">{calc.lotMin} min</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">纯电荷积分</div>
              <div className="font-mono text-base font-bold text-[var(--accent)]">{calc.tBeam.toFixed(1)} s/片</div>
            </div>
          </div>

          <div
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-center font-mono text-xs font-semibold"
            style={{ color: calc.isBeamLimited ? 'var(--accent)' : 'var(--ok)' }}
            aria-live="polite"
          >
            当前受限区间：
            {calc.isBeamLimited
              ? 'Beam-Current-Limited（束流电荷积分陡降区）'
              : 'Mechanical Overhead-Limited（机械传片/扭角平顶区）'}
          </div>
        </div>

        {/* 右侧：2/5/15 mA 三束流 WPH vs Dose (log 轴) SVG 曲线 */}
        <div className="lg:col-span-6">
          <MultiCurveChart
            title="2 mA / 5 mA / 15 mA 三束流 WPH vs 剂量衰减图谱"
            subtitle="左段平顶受传片与 Quad/Octa 扭角锁死，右段随剂量指数暴跌"
            series={beamCurves}
            xMin={11}
            xMax={16}
            yMin={0}
            yMax={480}
            xTicks={[11, 12, 13, 14, 15, 16]}
            yTicks={[0, 120, 240, 360, 480]}
            formatX={(v) => `10^${v}`}
            xLabel="Dose (ions/cm², log₁₀)"
            yLabel="WPH"
            vThresholds={[{ x: 14.0, label: '机械平顶 → 束流受限拐点', color: 'var(--fg-muted)' }]}
            annotations={[
              { x: 12.3, y: 445, text: 'Mechanical-Limited 平顶区', color: 'var(--ok)' },
              { x: 15.15, y: 445, text: 'Beam-Limited 陡降区', color: 'var(--accent)' },
            ]}
            activePoint={{
              x: doseExp,
              y: calc.wph,
              label: `10^${doseExp.toFixed(1)} @ ${calc.effMa.toFixed(1)}mA (${twist}×) → ${calc.wph} WPH`,
            }}
            height={275}
            ariaLabel="离子注入三束流产能随对数剂量衰减曲线"
          />
        </div>
      </div>

      {/* 下方：5 档色阶跨物种/换能阶热力矩阵 */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--fg)]">
            5 档色阶跨物种 / 跨能阶 Setup Family 热力矩阵（点击单元格查看清腔与质荷比规则）
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={energyCrossStep}
            onClick={() => setEnergyCrossStep((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              energyCrossStep
                ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
            }`}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: energyCrossStep ? 'var(--primary)' : 'var(--fg-muted)' }}
            />
            叠加跨能阶切换 (漂移模式 ↔ EPM 减速模式 +7m)
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="overflow-x-auto lg:col-span-7">
            <table className="w-full border-collapse text-center font-mono text-[11px]">
              <thead>
                <tr>
                  <th className="p-1.5 text-left text-[var(--fg-muted)]">From \ To</th>
                  {IMP_SPECIES.map((s) => (
                    <th key={s} className="p-1.5 text-[var(--fg-secondary)]">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {IMP_SPECIES.map((rName, r) => (
                  <tr key={rName}>
                    <td className="p-1.5 text-left font-semibold text-[var(--fg-secondary)]">{rName}</td>
                    {IMP_SPECIES.map((_, c) => {
                      const key = `${r}-${c}`;
                      const cell = IMP_SETUP[key];
                      const tierCls =
                        cell.tier === 'T1'
                          ? 'border-[var(--ok)] bg-[var(--bg-elevated)] text-[var(--ok)]'
                          : cell.tier === 'T2'
                            ? 'border-[var(--primary-border)] bg-[var(--primary-soft)] text-[var(--primary)]'
                            : cell.tier === 'T3'
                              ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
                              : cell.tier === 'T4'
                                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'border-[var(--danger)] bg-[var(--bg-elevated)] text-[var(--danger)]';
                      const dispMin = cell.min + (cell.tier !== 'T5' && energyCrossStep ? 7 : 0);
                      return (
                        <td key={c} className="p-1">
                          <button
                            type="button"
                            onClick={() => setPair(key)}
                            className={`w-full rounded-md border py-1.5 font-semibold transition ${tierCls} ${
                              pair === key ? 'ring-2 ring-[var(--primary)]' : ''
                            }`}
                          >
                            {cell.tier === 'T5' ? 'BLOCK' : `${cell.tier}·${dispMin}m`}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 text-xs lg:col-span-5">
            <div aria-live="polite">
              <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                <span className="text-[var(--primary)]">
                  {IMP_SPECIES[Number(pair.split('-')[0])]} → {IMP_SPECIES[Number(pair.split('-')[1])]}
                </span>
                <span className="text-[var(--accent)]">
                  {setupInfo.tier === 'T5' ? 'P0 硬过滤拦截' : `预计换型 ${setupInfo.min + extraEnergyMin} min`}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-[var(--fg-secondary)]">{setupInfo.note}</p>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-2 font-mono text-[9.5px] text-[var(--fg-muted)]">
              <span className="text-[var(--ok)]">T1 快切(&lt;3m)</span> ·
              <span className="text-[var(--primary)]">T2 同族调束(9-12m)</span> ·
              <span>T3 同型换气(22-25m)</span> ·
              <span className="text-[var(--accent)]">T4 跨型Ar清腔(29-34m)</span> ·
              <span className="text-[var(--danger)]">T5 禁切</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
