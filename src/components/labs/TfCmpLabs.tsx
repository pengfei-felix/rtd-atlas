import { useMemo, useState } from 'react';
import { MultiCurveChart } from '../charts/CleanroomCharts';

/* ==========================================================================
   LAB-05 · THIN FILM 薄膜沉积实验室
   - 修正排队论硬伤：Dedication 比例对有效 OEE / 排队 CT 的影响呈真实「倒 U 型权衡曲线」
     （过低 -> 异质清腔/润腔损耗高；适中 45–60% -> 匹配子池最优；过高 -> 池化瓦解排队爆炸 OEE 暴跌）
   - 绘制 4 种真实 300mm TF 硬件拓扑 SVG 对比器（支持点击点杀单腔对比折损率）：
     ① Endura 双级串联单腔卡死 = 100% 停摆
     ② Producer Twin-Chamber 成对停摆 = 50% 折损
     ③ VECTOR MSSD 四站顺序降速
     ④ ASM XP8 八腔独立仅损 12.5%
   ========================================================================== */

type TopologyId = 'endura' | 'producer' | 'vector' | 'xp8';

interface TopoChamber {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  w: number;
  h: number;
  role: 'serial_throat' | 'serial_pair' | 'twin_a' | 'twin_b' | 'mssd_station' | 'indep';
}

const TOPOLOGIES: Record<
  TopologyId,
  {
    name: string;
    short: string;
    vendor: string;
    desc: string;
    chambers: TopoChamber[];
  }
> = {
  endura: {
    name: '① Endura 双级真空串联集群',
    short: 'Endura 串联',
    vendor: 'AMAT Endura CuBS/PVD',
    desc: '晶圆须串联流经 Buffer 腔唯一 Pre-Clean 去氧化层，再入 UHV 腔镀 TaN 与 Cu Seed；咽喉单腔宕机即 100% 锁死整机路径。',
    chambers: [
      { id: 'PC', label: 'Pre-Clean', sub: '串行唯一咽喉', x: 74, y: 74, w: 96, h: 52, role: 'serial_throat' },
      { id: 'TAN1', label: 'PVD TaN-1', sub: '阻挡层 A', x: 214, y: 24, w: 96, h: 46, role: 'serial_pair' },
      { id: 'TAN2', label: 'PVD TaN-2', sub: '阻挡层 B', x: 214, y: 130, w: 96, h: 46, role: 'serial_pair' },
      { id: 'CU1', label: 'Cu Seed-1', sub: '种子层 A', x: 344, y: 24, w: 96, h: 46, role: 'serial_pair' },
      { id: 'CU2', label: 'Cu Seed-2', sub: '种子层 B', x: 344, y: 130, w: 96, h: 46, role: 'serial_pair' },
    ],
  },
  producer: {
    name: '② Producer Twin-Chamber 成对共享',
    short: 'Producer 双腔',
    vendor: 'AMAT Producer GT PECVD',
    desc: '两套 Twin-Chamber 共 4 腔：同组左右两腔共享干泵、气柜面板与 RF/热回路，点杀单腔必连带配对腔成对停摆（折损 50%）。',
    chambers: [
      { id: 'T1A', label: 'Twin-1L', sub: '共享回路 A', x: 96, y: 30, w: 112, h: 54, role: 'twin_a' },
      { id: 'T1B', label: 'Twin-1R', sub: '共享回路 A', x: 256, y: 30, w: 112, h: 54, role: 'twin_a' },
      { id: 'T2A', label: 'Twin-2L', sub: '共享回路 B', x: 96, y: 118, w: 112, h: 54, role: 'twin_b' },
      { id: 'T2B', label: 'Twin-2R', sub: '共享回路 B', x: 256, y: 118, w: 112, h: 54, role: 'twin_b' },
    ],
  },
  vector: {
    name: '③ VECTOR / ALTUS MSSD 四站顺序沉积',
    short: 'VECTOR 四站',
    vendor: 'Lam VECTOR / ALTUS',
    desc: '单真空大腔内 4 个沉积台由中央旋转分度盘顺序步进均化（每站镀 1/4 膜厚）；屏蔽单站将迫使分度盘降为单站慢速模式或整腔禁跑。',
    chambers: [
      { id: 'S1', label: 'Station 1', sub: '成核/首站 25%', x: 118, y: 24, w: 102, h: 52, role: 'mssd_station' },
      { id: 'S2', label: 'Station 2', sub: '步进二站 25%', x: 252, y: 24, w: 102, h: 52, role: 'mssd_station' },
      { id: 'S4', label: 'Station 4', sub: '步进末站 25%', x: 118, y: 124, w: 102, h: 52, role: 'mssd_station' },
      { id: 'S3', label: 'Station 3', sub: '步进三站 25%', x: 252, y: 124, w: 102, h: 52, role: 'mssd_station' },
    ],
  },
  xp8: {
    name: '④ ASM XP8 八腔独立高并行集群',
    short: 'XP8 八腔独立',
    vendor: 'ASM XP8 PEALD / ALD',
    desc: '8 个小容积反应腔各自拥有独立 MFC、射频与远程等离子体干洗源，点杀单腔仅线性损失 12.5% 产能（保留 87.5%）。',
    chambers: Array.from({ length: 8 }, (_, i) => ({
      id: `P${i + 1}`,
      label: `PM-${i + 1}`,
      sub: '独立小腔',
      x: 56 + (i % 4) * 98,
      y: i < 4 ? 28 : 118,
      w: 84,
      h: 52,
      role: 'indep' as const,
    })),
  },
};

function evalTopologySurvival(topoId: TopologyId, killedIds: Set<string>): {
  survivePct: number;
  lossPct: number;
  coupledDownIds: Set<string>;
  verdict: string;
} {
  const coupled = new Set<string>(killedIds);

  if (topoId === 'endura') {
    if (killedIds.has('PC')) {
      return {
        survivePct: 0,
        lossPct: 100,
        coupledDownIds: new Set(['PC', 'TAN1', 'TAN2', 'CU1', 'CU2']),
        verdict: '唯一串行 Pre-Clean 腔卡死 → 下游 4 个 PVD 腔全部断流，整机产能 100% 停摆！',
      };
    }
    const tanAlive = (killedIds.has('TAN1') ? 0 : 1) + (killedIds.has('TAN2') ? 0 : 1);
    const cuAlive = (killedIds.has('CU1') ? 0 : 1) + (killedIds.has('CU2') ? 0 : 1);
    const bottleneckStage = Math.min(tanAlive, cuAlive);
    const survivePct = bottleneckStage * 50;
    return {
      survivePct,
      lossPct: 100 - survivePct,
      coupledDownIds: coupled,
      verdict:
        survivePct === 100
          ? '串并联全健康（100% 额定产能）；试点击 Pre-Clean 或 Cu Seed-1 观察木桶断崖。'
          : survivePct === 50
            ? '串联环节掉 1 个并行子腔 → 受木桶效应制约，整机有效产能直降 50%！'
            : '串联某一工序级双腔全灭 → 整条真空串联路由 100% 阻断！',
    };
  }

  if (topoId === 'producer') {
    const groupADown = killedIds.has('T1A') || killedIds.has('T1B');
    const groupBDown = killedIds.has('T2A') || killedIds.has('T2B');
    if (groupADown) {
      coupled.add('T1A');
      coupled.add('T1B');
    }
    if (groupBDown) {
      coupled.add('T2A');
      coupled.add('T2B');
    }
    const aliveGroups = (groupADown ? 0 : 1) + (groupBDown ? 0 : 1);
    const survivePct = aliveGroups * 50;
    return {
      survivePct,
      lossPct: 100 - survivePct,
      coupledDownIds: coupled,
      verdict:
        survivePct === 100
          ? '两组 Twin-Chamber 均健康运行（100%）。'
          : survivePct === 50
            ? '点杀单腔连带同组配对腔同步停机（共泵/共气路互锁）→ 成对折损 50%（绝非 25%）！'
            : '两组双腔均受牵连停摆 → 整机 100% 停机。',
    };
  }

  if (topoId === 'vector') {
    const downCount = killedIds.size;
    if (downCount === 0) {
      return {
        survivePct: 100,
        lossPct: 0,
        coupledDownIds: coupled,
        verdict: 'MSSD 四站分度盘满负荷旋转步进（100% 产能）。',
      };
    }
    if (killedIds.has('S1')) {
      return {
        survivePct: 0,
        lossPct: 100,
        coupledDownIds: new Set(['S1', 'S2', 'S3', 'S4']),
        verdict: 'Station 1 成核首站故障 → 顺序沉积链断裂，整腔 100% 锁死停摆！',
      };
    }
    const survivePct = downCount === 1 ? 25 : 0;
    return {
      survivePct,
      lossPct: 100 - survivePct,
      coupledDownIds: coupled,
      verdict:
        survivePct === 25
          ? '单站异常破坏四站均化对称性 → 应急单站步进降速模式仅剩 25% 产能（多数量产厂直接整腔锁死）！'
          : '多站失能 → MSSD 旋转腔彻底停摆（折损 100%）。',
    };
  }

  // ASM XP8 8 独立腔
  const alive = 8 - killedIds.size;
  const survivePct = Number(((alive / 8) * 100).toFixed(1));
  return {
    survivePct,
    lossPct: Number((100 - survivePct).toFixed(1)),
    coupledDownIds: coupled,
    verdict:
      killedIds.size === 0
        ? '8 个独立小容积 ALD 腔全开（100%）。'
        : `点杀 ${killedIds.size} 腔仅独立隔离故障模块 → 线性折损 ${Number((100 - survivePct).toFixed(1))}%（保留 ${survivePct}% 优雅降级）。`,
  };
}

// 倒 U 型 Dedication 排队论权衡模型
function calcDedicationTradeoff(dedPct: number, hotMode: 'always' | 'boundary' | 'protect') {
  // 1. 异质切换清腔/润腔损耗：随专机绑定率升高而指数下降
  const baseSetup = hotMode === 'always' ? 27 : hotMode === 'boundary' ? 21 : 17;
  const setupLossPct = Number((3.2 + baseSetup * Math.exp(-dedPct / 38)).toFixed(1));

  // 2. 池化瓦解缺料空转损耗 (Queue Pooling Collapse Loss)：当 dedPct > 55% 后并行池裂解为单机孤岛，空等与拥堵并存
  const poolingStarvePct = Number(
    (1.8 + 31 * Math.pow(Math.max(0, dedPct - 18) / 82, 3.1)).toFixed(1),
  );

  const oee = Math.max(48, Math.min(91, Math.round(95 - setupLossPct - poolingStarvePct)));
  // 相对排队周期倍数 X-Factor (G/G/m -> G/G/1 退化)
  const ctFactor = Number(
    (1.35 + (setupLossPct / 35) * 0.55 + Math.pow(dedPct / 100, 3.4) * 2.8).toFixed(2),
  );

  return { oee, setupLossPct, poolingStarvePct, ctFactor };
}

export function TfLab() {
  const [topoId, setTopoId] = useState<TopologyId>('producer');
  const [killedMap, setKilledMap] = useState<Record<TopologyId, string[]>>({
    endura: ['PC'],
    producer: ['T1A'],
    vector: ['S2'],
    xp8: ['P3'],
  });

  const [dedication, setDedication] = useState(55);
  const [hotMode, setHotMode] = useState<'always' | 'boundary' | 'protect'>('boundary');

  const topo = TOPOLOGIES[topoId];
  const killedSet = useMemo(() => new Set(killedMap[topoId]), [killedMap, topoId]);
  const survival = useMemo(() => evalTopologySurvival(topoId, killedSet), [topoId, killedSet]);

  const toggleKillChamber = (chId: string) => {
    setKilledMap((prev) => {
      const cur = prev[topoId];
      const next = cur.includes(chId) ? cur.filter((x) => x !== chId) : [...cur, chId];
      return { ...prev, [topoId]: next };
    });
  };

  const sim = useMemo(() => calcDedicationTradeoff(dedication, hotMode), [dedication, hotMode]);

  const dedicationCurves = useMemo(() => {
    const xs = [0, 10, 20, 30, 40, 50, 55, 60, 70, 80, 90, 100];
    return [
      {
        id: 'oee',
        label: '有效综合 OEE % (倒 U 型权衡)',
        color: 'var(--primary)',
        points: xs.map((x) => ({ x, y: calcDedicationTradeoff(x, hotMode).oee })),
      },
      {
        id: 'setup',
        label: '清腔/润腔 Setup 损耗 %',
        color: 'var(--accent)',
        dashed: true,
        points: xs.map((x) => ({ x, y: calcDedicationTradeoff(x, hotMode).setupLossPct })),
      },
      {
        id: 'starve',
        label: '池化瓦解饥饿损耗 %',
        color: 'var(--danger)',
        dashed: true,
        points: xs.map((x) => ({ x, y: calcDedicationTradeoff(x, hotMode).poolingStarvePct })),
      },
    ];
  }, [hotMode]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* 左侧：4 种真实 300mm TF 硬件拓扑 SVG 点杀对比器 */}
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--fg)]">
              四大 300mm TF 集群拓扑点杀器（点击腔室点杀/恢复）
            </span>
            <span
              className="font-mono text-xs font-bold"
              style={{
                color:
                  survival.survivePct >= 80
                    ? 'var(--ok)'
                    : survival.survivePct >= 45
                      ? 'var(--accent)'
                      : 'var(--danger)',
              }}
              aria-live="polite"
            >
              存活产能 {survival.survivePct}% (折损 -{survival.lossPct}%)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {(Object.keys(TOPOLOGIES) as TopologyId[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTopoId(k)}
                aria-pressed={topoId === k}
                className={`rounded-lg border px-2 py-1.5 text-center font-mono text-[11px] font-semibold transition ${
                  topoId === k
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-slate-950'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)] hover:border-[var(--primary-border)]'
                }`}
              >
                {TOPOLOGIES[k].short}
              </button>
            ))}
          </div>

          {/* 拓扑交互 SVG */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5">
            <div className="mb-1 flex items-center justify-between px-1 font-mono text-[10px] text-[var(--fg-muted)]">
              <span>{topo.vendor}</span>
              <button
                type="button"
                onClick={() => setKilledMap((p) => ({ ...p, [topoId]: [] }))}
                className="text-[var(--primary)] hover:underline"
              >
                全部恢复健康
              </button>
            </div>

            <svg
              viewBox="0 0 460 192"
              className="w-full select-none"
              role="img"
              aria-label={`${topo.name}交互点杀拓扑图`}
            >
              {/* 左侧 EFEM 进片端示意 */}
              <rect x="10" y="56" width="40" height="80" rx="6" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
              <text x="30" y="94" textAnchor="middle" fill="var(--fg-muted)" fontSize="8.5" fontFamily="var(--font-mono)">
                EFEM
              </text>
              <text x="30" y="106" textAnchor="middle" fill="var(--fg-muted)" fontSize="7.5" fontFamily="var(--font-mono)">
                LL
              </text>

              {/* 拓扑特征辅助连线 */}
              {topoId === 'endura' && (
                <g stroke="var(--primary)" strokeOpacity="0.45" strokeWidth="1.5">
                  <line x1="50" y1="98" x2="74" y2="98" />
                  <line x1="170" y1="98" x2="214" y2="47" />
                  <line x1="170" y1="98" x2="214" y2="153" />
                  <line x1="310" y1="47" x2="344" y2="47" />
                  <line x1="310" y1="153" x2="344" y2="153" />
                </g>
              )}

              {topoId === 'producer' && (
                <g>
                  <rect
                    x="86"
                    y="20"
                    width="292"
                    height="74"
                    rx="10"
                    fill="none"
                    stroke="var(--accent-border)"
                    strokeDasharray="4 3"
                  />
                  <text x="232" y="16" textAnchor="middle" fill="var(--accent)" fontSize="8.5" fontFamily="var(--font-mono)">
                    Twin Module A (共真空泵/气柜回路)
                  </text>
                  <rect
                    x="86"
                    y="108"
                    width="292"
                    height="74"
                    rx="10"
                    fill="none"
                    stroke="var(--primary-border)"
                    strokeDasharray="4 3"
                  />
                  <text x="232" y="104" textAnchor="middle" fill="var(--primary)" fontSize="8.5" fontFamily="var(--font-mono)">
                    Twin Module B (共真空泵/气柜回路)
                  </text>
                </g>
              )}

              {topoId === 'vector' && (
                <g>
                  <circle
                    cx="236"
                    cy="100"
                    r="86"
                    fill="none"
                    stroke="var(--primary-border)"
                    strokeDasharray="4 3"
                  />
                  <text x="236" y="103" textAnchor="middle" fill="var(--primary)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">
                    ↻ 旋转分度盘
                  </text>
                </g>
              )}

              {/* 渲染可点击点杀的腔室模块 */}
              {topo.chambers.map((ch) => {
                const directlyKilled = killedSet.has(ch.id);
                const coupledDown = survival.coupledDownIds.has(ch.id);
                const stroke = directlyKilled
                  ? 'var(--danger)'
                  : coupledDown
                    ? 'var(--accent)'
                    : 'var(--ok)';
                return (
                  <g
                    key={ch.id}
                    onClick={() => toggleKillChamber(ch.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={ch.x}
                      y={ch.y}
                      width={ch.w}
                      height={ch.h}
                      rx="8"
                      fill={directlyKilled || coupledDown ? 'var(--bg-subtle)' : 'var(--bg-elevated)'}
                      stroke={stroke}
                      strokeWidth={directlyKilled ? 2.2 : 1.5}
                      strokeDasharray={coupledDown && !directlyKilled ? '4 2' : undefined}
                    />
                    <text
                      x={ch.x + ch.w / 2}
                      y={ch.y + 19}
                      textAnchor="middle"
                      fill={directlyKilled ? 'var(--danger)' : 'var(--fg)'}
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                    >
                      {ch.label}
                    </text>
                    <text
                      x={ch.x + ch.w / 2}
                      y={ch.y + 33}
                      textAnchor="middle"
                      fill="var(--fg-muted)"
                      fontSize="8"
                    >
                      {ch.sub}
                    </text>
                    <text
                      x={ch.x + ch.w / 2}
                      y={ch.y + 45}
                      textAnchor="middle"
                      fill={stroke}
                      fontSize="8.2"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                    >
                      {directlyKilled ? '✕ 点杀宕机' : coupledDown ? '⚠ 连带停摆' : '● HEALTHY'}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--fg-secondary)]"
            aria-live="polite"
          >
            <strong className="text-[var(--fg)]">{topo.name}：</strong>
            {survival.verdict}
          </div>
        </div>

        {/* 右侧：Dedication 倒 U 型排队权衡曲线 */}
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
          <div className="text-xs font-semibold text-[var(--fg)]">
            腔体专机绑定率（Dedication）倒 U 型排队论权衡沙盘
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="tf-dedication-slider" className="text-[var(--fg-secondary)]">
                腔体专机绑定强度 (0% 完全混跑 → 55% 匹配子池 → 100% 单腔死锁)
              </label>
              <span className="font-mono font-bold text-[var(--primary)]">{dedication}%</span>
            </div>
            <input
              id="tf-dedication-slider"
              aria-label="腔体专机绑定率百分比"
              type="range"
              min={0}
              max={100}
              step={5}
              value={dedication}
              onChange={(e) => setDedication(Number(e.target.value))}
              className="mt-1.5 w-full accent-[var(--primary)]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'always', label: 'Hot 随时打断抢占' },
              { id: 'boundary', label: '干洗边界安全抢占' },
              { id: 'protect', label: '保护 Campaign 连跑' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setHotMode(m.id as 'always' | 'boundary' | 'protect')}
                aria-pressed={hotMode === m.id}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  hotMode === m.id
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-slate-950'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 text-center" aria-live="polite">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">有效综合 OEE</div>
              <div className="font-mono text-base font-bold text-[var(--primary)]">{sim.oee}%</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">清腔+池化双损耗</div>
              <div className="font-mono text-base font-bold text-[var(--accent)]">
                {(sim.setupLossPct + sim.poolingStarvePct).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">排队 CT 倍数</div>
              <div
                className="font-mono text-base font-bold"
                style={{ color: sim.ctFactor > 2.4 ? 'var(--danger)' : 'var(--fg)' }}
              >
                {sim.ctFactor}×
              </div>
            </div>
          </div>

          <MultiCurveChart
            title="Dedication % → 有效 OEE 倒 U 型曲线"
            subtitle="过低死于 NF₃ 清腔/润腔损耗，过高死于 G/G/m 变异池化效应瓦解"
            series={dedicationCurves}
            xMin={0}
            xMax={100}
            yMin={0}
            yMax={100}
            xTicks={[0, 25, 50, 75, 100]}
            yTicks={[0, 25, 50, 75, 100]}
            formatX={(v) => `${v}%`}
            formatY={(v) => `${v}%`}
            vThresholds={[{ x: 55, label: '2–4 腔匹配子池最优区', color: 'var(--ok)' }]}
            activePoint={{
              x: dedication,
              y: sim.oee,
              label: `绑定 ${dedication}% → 有效 OEE ${sim.oee}% (CT ${sim.ctFactor}×)`,
            }}
            height={200}
            ariaLabel="腔体专机绑定率与有效稼动率倒U型权衡图"
          />
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   LAB-06 · CMP 化学机械抛光实验室
   - 真实 Pad 寿命三阶段 MRR 曲线 SVG：
     0–30 片 Break-in 低 MRR 爬坡 → 30–350 片稳态微衰 → >350 片釉化陡降 + R2R 补时曲线 + 滑块动态红点
   - 换垫后 R2R Partial Reset 收敛对比
   - 3 盘串联（Reflexion LK）vs 4 盘双模块并行（F-REX300X）寿命校验切换
   ========================================================================== */

function calcPadMrr(wafers: number): { mrr: number; r2rCompPct: number; stage: string; color: string } {
  let mrr: number;
  if (wafers < 30) {
    // 阶段 1：新垫微孔未充分打开，Break-in 初期低 MRR 爬坡 (2560 -> 3220 Å/min)
    mrr = Math.round(2560 + 660 * Math.pow(wafers / 30, 0.72));
  } else if (wafers <= 350) {
    // 阶段 2：30-350 片黄金稳态微衰区 (3220 -> 2980 Å/min)
    mrr = Math.round(3220 - ((wafers - 30) / 320) * 240);
  } else {
    // 阶段 3：>350 片沟槽堵塞与表面釉化 (Glazing) 陡降区 (2980 -> 2120 Å/min)
    mrr = Math.round(2980 - 860 * Math.pow((wafers - 350) / 150, 1.65));
  }

  // 以稳态初值 3220 Å/min 为基准的 R2R 时间补偿百分比
  const r2rCompPct = Math.round((3220 / Math.max(1500, mrr) - 1) * 100);

  if (wafers < 30) {
    return {
      mrr,
      r2rCompPct,
      stage: '阶段 1 · Break-in 磨合爬坡期 (0–30 片 · 仅限 Dummy 开孔润垫)',
      color: 'var(--accent)',
    };
  }
  if (wafers <= 350) {
    return {
      mrr,
      r2rCompPct,
      stage: '阶段 2 · 黄金稳态窗口 (30–350 片 · R2R 平滑微补全层开放)',
      color: 'var(--ok)',
    };
  }
  return {
    mrr,
    r2rCompPct,
    stage: '阶段 3 · 釉化陡降末期 (>350 片 · P0 禁派 STI/Cu/RMG 关键层)',
    color: 'var(--danger)',
  };
}

export function CmpLab() {
  const [padWafers, setPadWafers] = useState(210);
  const [partialReset, setPartialReset] = useState<boolean>(true);
  const [platenArch, setPlatenArch] = useState<'serial3' | 'parallel4'>('serial3');
  const [p2EolSimulate, setP2EolSimulate] = useState<boolean>(true);

  const cmpCalc = useMemo(() => calcPadMrr(padWafers), [padWafers]);

  const padCurveSeries = useMemo(() => {
    const xs: number[] = [];
    for (let w = 0; w <= 500; w += 10) xs.push(w);
    return [
      {
        id: 'mrr',
        label: '实测去除率 MRR (Å/min)',
        color: 'var(--primary)',
        points: xs.map((w) => ({ x: w, y: calcPadMrr(w).mrr })),
      },
      {
        id: 'r2r-scaled',
        label: 'R2R 补时膨胀投影 (右趋势)',
        color: 'var(--accent)',
        dashed: true,
        // 映射到同图可视区间 2100..3300 以便直观观察反向抬升剪刀差
        points: xs.map((w) => ({ x: w, y: 2250 + calcPadMrr(w).r2rCompPct * 20 })),
      },
    ];
  }, []);

  // 多盘剩余寿命校验对比
  const platenCheck = useMemo(() => {
    const p1Rem = 180;
    const p2Rem = p2EolSimulate ? 14 : 145; // 模拟 Platen 2 仅剩 14 片 (< 25 片单批需求)
    const p3Rem = 260;
    const p4Rem = 210;

    if (platenArch === 'serial3') {
      const minRem = Math.min(p1Rem, p2Rem, p3Rem);
      const canDispatch = minRem >= 25;
      return {
        items: [
          { name: 'P1 (Bulk Cu)', rem: p1Rem },
          { name: 'P2 (Barrier)', rem: p2Rem },
          { name: 'P3 (Soft Buff)', rem: p3Rem },
        ],
        canDispatch,
        capacityPct: canDispatch ? 100 : 0,
        summary: canDispatch
          ? `三盘剩余寿命均 ≥ 25 片（木桶短板 ${minRem} 片），允许整批放行。`
          : `P0 串联短板拦截：Platen 2 仅剩 ${p2Rem} 片 (< 25 片整批)！3 盘转塔串联拓扑下任一盘到期即阻断全路径（存活产能 0%）。`,
      };
    }

    // 4-Table Dual-Module Parallel (Ebara F-REX 双半机物理隔离)
    const modAOk = Math.min(p1Rem, p2Rem) >= 25;
    const modBOk = Math.min(p3Rem, p4Rem) >= 25;
    const aliveModules = (modAOk ? 1 : 0) + (modBOk ? 1 : 0);
    return {
      items: [
        { name: 'Mod-A · T1', rem: p1Rem },
        { name: 'Mod-A · T2', rem: p2Rem },
        { name: 'Mod-B · T3', rem: p3Rem },
        { name: 'Mod-B · T4', rem: p4Rem },
      ],
      canDispatch: aliveModules > 0,
      capacityPct: aliveModules * 50,
      summary:
        aliveModules === 2
          ? '双隔离模块 4 盘寿命均充足（100% 产能）。'
          : `Module-A 因 T2 仅剩 ${p2Rem} 片单独切入换垫维护；隔离侧 Module-B 自动降级续跑（保留 50% 半机存活产能）！`,
    };
  }, [platenArch, p2EolSimulate]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* 左侧：Pad 寿命三阶段 MRR 曲线与滑块 */}
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-7">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="cmp-pad-slider" className="font-semibold text-[var(--fg)]">
              聚氨酯研磨垫（Pad）累计片数三阶段演化模拟
            </label>
            <span className="font-mono font-bold text-[var(--primary)]">{padWafers} / 500 片</span>
          </div>
          <input
            id="cmp-pad-slider"
            aria-label="研磨垫累计加工晶圆片数"
            type="range"
            min={0}
            max={500}
            step={5}
            value={padWafers}
            onChange={(e) => setPadWafers(Number(e.target.value))}
            className="w-full accent-[var(--primary)]"
          />

          <MultiCurveChart
            title="Pad 寿命三阶段 MRR 曲线 vs R2R 抛光补时剪刀差"
            subtitle="0–30片 Break-in 爬坡 → 30–350片稳态微衰 → >350片釉化(Glazing)陡降"
            series={padCurveSeries}
            xMin={0}
            xMax={500}
            yMin={2000}
            yMax={3400}
            xTicks={[0, 30, 150, 250, 350, 500]}
            yTicks={[2000, 2350, 2700, 3050, 3400]}
            xLabel="Pad Wafer Count (片)"
            yLabel="MRR (Å/min)"
            vThresholds={[
              { x: 30, label: '30片 Break-in 完成', color: 'var(--ok)' },
              { x: 350, label: '350片 釉化陡降警戒', color: 'var(--danger)' },
            ]}
            activePoint={{
              x: padWafers,
              y: cmpCalc.mrr,
              label: `第 ${padWafers} 片：MRR=${cmpCalc.mrr} Å/min · R2R 补时 ${cmpCalc.r2rCompPct >= 0 ? `+${cmpCalc.r2rCompPct}%` : `${cmpCalc.r2rCompPct}%`}`,
            }}
            height={225}
            ariaLabel="CMP研磨垫三阶段去除率退化与R2R补时曲线"
          />

          <div
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold"
            style={{ color: cmpCalc.color }}
            aria-live="polite"
          >
            {cmpCalc.stage}
          </div>
        </div>

        {/* 右侧：换垫后 R2R Partial Reset 收敛 + 3盘串联 vs 4盘并行寿命校验 */}
        <div className="flex flex-col justify-between space-y-3 lg:col-span-5">
          {/* 换垫后 R2R Partial Reset 对比 */}
          <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--fg)]">换新垫瞬间 R2R 线程重置策略对比</span>
              <button
                type="button"
                role="switch"
                aria-checked={partialReset}
                onClick={() => setPartialReset((v) => !v)}
                className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-semibold transition ${
                  partialReset
                    ? 'border-[var(--ok)] bg-[var(--bg-elevated)] text-[var(--ok)]'
                    : 'border-[var(--danger)] bg-[var(--bg-elevated)] text-[var(--danger)]'
                }`}
              >
                {partialReset ? 'Partial Reset 已开启' : '未重置 (沿用旧偏置)'}
              </button>
            </div>

            <div
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-xs leading-relaxed"
              aria-live="polite"
            >
              {partialReset ? (
                <div className="space-y-1.5">
                  <div className="font-mono font-bold text-[var(--ok)]">
                    ✓ 事件驱动 Partial Reset + 首炉 Pilot 校验（首炉残差 &lt; 45 Å）
                  </div>
                  <p className="text-[11px] text-[var(--fg-secondary)]">
                    EAP 上报 <code className="font-mono">PAD_CHANGE</code> 事件瞬间，APC 自动清空旧垫末期累积的{' '}
                    <strong>+42%</strong> 补时记忆，回退至新垫 Break-in 后名义基线并调高 EWMA 权重 λ=0.75，2 批即收敛稳态。
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="font-mono font-bold text-[var(--danger)]">
                    ✕ 灾难性过抛（Over-Polish）：首炉多磨 +1,180 Å 击穿停止层报废！
                  </div>
                  <p className="text-[11px] text-[var(--fg-secondary)]">
                    换新垫并完成 30 片润垫后 MRR 已恢复至 3220 Å/min，若 R2R 控制器仍盲目套用旧垫釉化末期的 +42% 延长抛光时间，将触发不可逆过抛报废！
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 3盘串联 vs 4盘双模块并行寿命校验 */}
          <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--fg)]">多盘耗材剩余寿命（RUL）木桶校验</span>
              <button
                type="button"
                onClick={() => setP2EolSimulate((v) => !v)}
                className="rounded border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)]"
              >
                {p2EolSimulate ? '模拟 P2/T2 仅剩 14 片' : '恢复全盘寿命充足'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setPlatenArch('serial3')}
                aria-pressed={platenArch === 'serial3'}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  platenArch === 'serial3'
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-slate-950'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
                }`}
              >
                3 盘转塔串联 (Reflexion)
              </button>
              <button
                type="button"
                onClick={() => setPlatenArch('parallel4')}
                aria-pressed={platenArch === 'parallel4'}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  platenArch === 'parallel4'
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-slate-950'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
                }`}
              >
                4 盘双模块并行 (F-REX)
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
              {platenCheck.items.map((it) => {
                const low = it.rem < 25;
                return (
                  <div
                    key={it.name}
                    className={`rounded-lg border p-2 text-center font-mono ${
                      low
                        ? 'border-[var(--danger)] bg-[var(--bg-elevated)] text-[var(--danger)]'
                        : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg)]'
                    }`}
                  >
                    <div className="truncate text-[9.5px] text-[var(--fg-muted)]">{it.name}</div>
                    <div className="mt-0.5 text-xs font-bold">{it.rem}片</div>
                  </div>
                );
              })}
            </div>

            <p
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 text-[11px] leading-relaxed text-[var(--fg-secondary)]"
              aria-live="polite"
            >
              {platenCheck.summary}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
