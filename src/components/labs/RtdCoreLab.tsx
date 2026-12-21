import { useMemo, useState } from 'react';

interface CandidateLot {
  id: string;
  tag: string;
  qtimeScore: number; // 0-100 越高越紧迫
  crScore: number;    // 0-100 越高越滞后
  setupScore: number; // 0-100 越高换型越小
  wipScore: number;   // 0-100 越高越需补下游饥饿
  note: string;
}

const LOTS: CandidateLot[] = [
  { id: 'LOT-A01 (Q-Time 告急)', tag: 'QT=18m', qtimeScore: 96, crScore: 72, setupScore: 35, wipScore: 55, note: '清洗后栅氧前窗仅剩 18 min，需换型 15 min' },
  { id: 'LOT-B08 (同族零换型)', tag: 'Setup=0', qtimeScore: 22, crScore: 48, setupScore: 98, wipScore: 60, note: '与当前机台配方一致，无换型损耗但交期充裕' },
  { id: 'LOT-C15 (Hot 滞后批)', tag: 'CR=0.62', qtimeScore: 45, crScore: 95, setupScore: 40, wipScore: 70, note: '大客户加急 Lot，交期严重滞后' },
  { id: 'LOT-D22 (保瓶颈补料)', tag: 'WIP-Starve', qtimeScore: 35, crScore: 64, setupScore: 72, wipScore: 96, note: '下游 EUV 光刻机队列低于安全水位，急需补料' },
  { id: 'LOT-E04 (均衡普通批)', tag: 'STD', qtimeScore: 58, crScore: 60, setupScore: 78, wipScore: 50, note: '各项指标中庸，小换型即可上机' },
];

const VENDORS = [
  { name: 'Applied Materials APF', tier: 'L2–L3', latency: '< 300 ms', core: '规则引擎 + 商业插件生态', bestFor: '300mm 全厂主流标准基线' },
  { name: 'IBM SiView / RTD', tier: 'L2', latency: '< 500 ms', core: '深度 MES 紧耦合规则库', bestFor: '超大规模 Foundry 稳定执行' },
  { name: 'Siemens Opcenter', tier: 'L2–L3', latency: '< 500 ms', core: 'APS/RTS/RTD 一体化建模', bestFor: 'IDM / 汽车电子多产线协同' },
  { name: 'Flexciton (Hybrid AI)', tier: 'L4', latency: '1–5 min (RTS)', core: 'MILP / CP 滚动时域优化', bestFor: 'Litho / Diffusion / Implant 瓶颈区' },
  { name: '自研微服务 + DRL/CP', tier: 'L3–L5', latency: '< 100 ms (在线)', core: '内存状态缓存 + 异步求解器', bestFor: '头部晶圆厂差异化算法闭环' },
];

export function RtdCoreLab() {
  const [tab, setTab] = useState<'apf' | 'solver'>('apf');
  const [wQtime, setWQtime] = useState(40);
  const [wCr, setWCr] = useState(30);
  const [wSetup, setWSetup] = useState(20);
  const [wWip, setWWip] = useState(10);

  const totalW = Math.max(1, wQtime + wCr + wSetup + wWip);

  const ranked = useMemo(() => {
    return LOTS.map((lot) => {
      const q = (lot.qtimeScore * wQtime) / totalW;
      const c = (lot.crScore * wCr) / totalW;
      const s = (lot.setupScore * wSetup) / totalW;
      const w = (lot.wipScore * wWip) / totalW;
      return { ...lot, q, c, s, w, total: q + c + s + w };
    }).sort((a, b) => b.total - a.total);
  }, [wQtime, wCr, wSetup, wWip, totalW]);

  const resetWeights = () => {
    setWQtime(40);
    setWCr(30);
    setWSetup(20);
    setWWip(10);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-1 text-xs">
          <button
            type="button"
            onClick={() => setTab('apf')}
            className={`rounded-md px-3 py-1.5 font-medium transition ${
              tab === 'apf'
                ? 'bg-[var(--bg-elevated)] text-[var(--primary)] shadow-sm'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            APF 多因子加权打分沙盘
          </button>
          <button
            type="button"
            onClick={() => setTab('solver')}
            className={`rounded-md px-3 py-1.5 font-medium transition ${
              tab === 'solver'
                ? 'bg-[var(--bg-elevated)] text-[var(--primary)] shadow-sm'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            商业平台与 L0–L5 求解器矩阵
          </button>
        </div>
        {tab === 'apf' && (
          <button
            type="button"
            onClick={resetWeights}
            className="rounded-md border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition hover:border-[var(--primary-border)] hover:text-[var(--primary)]"
          >
            重置默认权重 (40/30/20/10)
          </button>
        )}
      </div>

      {tab === 'apf' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-5">
            <div className="text-xs font-semibold text-[var(--fg)]">归一化权重调节（实时重算派工序）</div>
            {[
              { label: 'Q-Time 紧迫度', val: wQtime, set: setWQtime, color: 'var(--danger)' },
              { label: 'CR 交期 / Hot Lot', val: wCr, set: setWCr, color: 'var(--accent)' },
              { label: 'Setup 换型节省', val: wSetup, set: setWSetup, color: 'var(--primary)' },
              { label: 'WIP 平衡 / 保瓶颈', val: wWip, set: setWWip, color: 'var(--ok)' },
            ].map((item) => (
              <label key={item.label} className="block space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-[var(--fg-secondary)]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.label}
                  </span>
                  <span className="font-mono font-semibold text-[var(--fg)]">
                    {item.val} ({Math.round((item.val / totalW) * 100)}%)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={item.val}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="w-full accent-[var(--primary)]"
                />
              </label>
            ))}
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 text-[11px] leading-relaxed text-[var(--fg-muted)]">
              <strong className="text-[var(--fg)]">工程提示：</strong>当「Setup 权重」拉高至 &gt;50% 时，
              <span className="font-mono text-[var(--primary)]"> LOT-B08 </span>
              将压过 Q-Time 告急批，易触发局部 OEE 漂亮但全厂报废率上升的「指标冲突」。
            </div>
          </div>

          <div className="space-y-2.5 lg:col-span-7">
            {ranked.map((lot, idx) => (
              <div
                key={lot.id}
                className={`rounded-xl border p-3 transition ${
                  idx === 0
                    ? 'border-[var(--primary-border)] bg-[var(--primary-soft)]'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                        idx === 0
                          ? 'bg-[var(--primary)] text-white dark:text-slate-950'
                          : 'bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-[var(--fg)]">{lot.id}</span>
                    <span className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]">
                      {lot.tag}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-bold text-[var(--primary)]">{lot.total.toFixed(1)} 分</span>
                </div>

                {/* Stacked score bar */}
                <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div style={{ width: `${lot.q}%`, backgroundColor: 'var(--danger)' }} title={`Q-Time: ${lot.q.toFixed(1)}`} />
                  <div style={{ width: `${lot.c}%`, backgroundColor: 'var(--accent)' }} title={`CR: ${lot.c.toFixed(1)}`} />
                  <div style={{ width: `${lot.s}%`, backgroundColor: 'var(--primary)' }} title={`Setup: ${lot.s.toFixed(1)}`} />
                  <div style={{ width: `${lot.w}%`, backgroundColor: 'var(--ok)' }} title={`WIP: ${lot.w.toFixed(1)}`} />
                </div>
                <p className="mt-1.5 text-[11px] text-[var(--fg-muted)]">{lot.note}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)]">
                <th className="px-3 py-2.5 font-semibold">平台 / 架构</th>
                <th className="px-3 py-2.5 font-semibold">演进层级</th>
                <th className="px-3 py-2.5 font-semibold">响应延迟</th>
                <th className="px-3 py-2.5 font-semibold">核心机制</th>
                <th className="px-3 py-2.5 font-semibold">典型适用场景</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {VENDORS.map((v) => (
                <tr key={v.name} className="hover:bg-[var(--bg-subtle)]">
                  <td className="px-3 py-2.5 font-semibold text-[var(--fg)]">{v.name}</td>
                  <td className="px-3 py-2.5 font-mono text-[var(--primary)]">{v.tier}</td>
                  <td className="px-3 py-2.5 font-mono text-[var(--fg-secondary)]">{v.latency}</td>
                  <td className="px-3 py-2.5 text-[var(--fg-secondary)]">{v.core}</td>
                  <td className="px-3 py-2.5 text-[var(--fg-muted)]">{v.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
