import { useMemo, useState } from 'react';

const TF_NODES = [
  { id: 'LL', name: 'Load Lock 真空锁', status: 'OK', life: '—', detail: '双 Load Lock 交替抽放气，隔离大气与高真空传输腔，决定进出片基线节拍。' },
  { id: 'TM', name: 'Transfer 机械手', status: 'OK', life: '—', detail: '中央双臂真空机械手，按腔体就绪序列调度；单腔宕机时易形成传片不平衡。' },
  { id: 'PM1', name: 'PM1 · PVD TiN 腔', status: 'WARN', life: '84% kWh', detail: '靶材进入末期（>80% kWh），膜厚均匀性开始漂移，RTD 软锁禁派超严苛关键层。' },
  { id: 'PM2', name: 'PM2 · PVD Cu Seed', status: 'OK', life: '42% kWh', detail: '靶材健康，Cu 专用腔严禁与非铜前道层混跑。' },
  { id: 'PM3', name: 'PM3 · PECVD SiN', status: 'SEASON', life: 'Clean 后', detail: '刚完成 NF3 远程等离子体干洗，正在跑 12 片 Seasoning 恢复腔壁态。' },
  { id: 'PM4', name: 'PM4 · ALD 高K 腔', status: 'OK', life: '前驱体 68%', detail: '自限制原子层沉积，速率慢但阶梯覆盖率极佳，对前道清洗 Q-Time 高度敏感。' },
];

export function TfLab() {
  const [selectedNode, setSelectedNode] = useState('PM1');
  const [dedication, setDedication] = useState(65);
  const [hotMode, setHotMode] = useState<'always' | 'boundary' | 'protect'>('boundary');

  const node = TF_NODES.find((n) => n.id === selectedNode) ?? TF_NODES[2];

  const sim = useMemo(() => {
    const modeFactor = hotMode === 'always' ? { oee: -9, hotDelay: 4, setup: 22 } : hotMode === 'boundary' ? { oee: -2, hotDelay: 14, setup: 9 } : { oee: 3, hotDelay: 38, setup: 4 };
    const oee = Math.max(55, Math.min(92, Math.round(78 + (dedication - 50) * 0.14 + modeFactor.oee)));
    const setupLoss = Math.max(3, Math.round(modeFactor.setup - dedication * 0.08));
    return { oee, setupLoss, hotDelay: modeFactor.hotDelay };
  }, [dedication, hotMode]);

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
        <div className="text-xs font-semibold text-[var(--fg)]">Cluster Tool 交互式物理拓扑（点击腔体查看状态）</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {TF_NODES.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedNode(n.id)}
              className={`rounded-xl border p-2.5 text-left transition ${
                selectedNode === n.id
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="font-bold text-[var(--primary)]">{n.id}</span>
                <span
                  className={
                    n.status === 'OK'
                      ? 'text-[var(--ok)]'
                      : n.status === 'WARN'
                        ? 'text-[var(--danger)]'
                        : 'text-[var(--accent)]'
                  }
                >
                  {n.life}
                </span>
              </div>
              <div className="mt-1 text-xs font-semibold text-[var(--fg)]">{n.name.replace(`${n.id} · `, '')}</div>
            </button>
          ))}
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--fg-secondary)]">
          <strong className="text-[var(--fg)]">{node.name}：</strong>
          {node.detail}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
        <div className="text-xs font-semibold text-[var(--fg)]">Dedication 锁定强度与 Hot Lot 抢占沙盘</div>
        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--fg-secondary)]">腔体专机锁定强度 (Dedication)</span>
            <span className="font-mono font-semibold text-[var(--primary)]">{dedication}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={dedication}
            onChange={(e) => setDedication(Number(e.target.value))}
            className="w-full accent-[var(--primary)]"
          />
        </label>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'always', label: '随时抢占' },
            { id: 'boundary', label: '安全边界抢占' },
            { id: 'protect', label: '保 Campaign 连跑' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setHotMode(m.id as 'always' | 'boundary' | 'protect')}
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

        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
            <div className="text-[10px] text-[var(--fg-muted)]">综合 OEE</div>
            <div className="font-mono text-base font-bold text-[var(--primary)]">{sim.oee}%</div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
            <div className="text-[10px] text-[var(--fg-muted)]">换型/养腔损</div>
            <div className="font-mono text-base font-bold text-[var(--accent)]">{sim.setupLoss}%</div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
            <div className="text-[10px] text-[var(--fg-muted)]">Hot 平均等</div>
            <div className="font-mono text-base font-bold text-[var(--fg)]">{sim.hotDelay} min</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const CMP_STEPS = [
  { step: 1, title: 'Load 进片', detail: '校验 FOUP 金属分区（Cu / Non-Cu 绝对物理隔离），读取上游膜厚做 R2R 前馈。' },
  { step: 2, title: 'Main Polish 主抛', detail: 'Platen 1/2 高速去除主体膜层，受 Preston 方程 MRR = Kp·P·V 与 Slurry 流量控制。' },
  { step: 3, title: 'EPD 终点检测', detail: '光学/涡流实时探测阻挡层或下层暴露，精准触发停抛防止过抛 Dishing。' },
  { step: 4, title: 'Over-Polish & Buff', detail: 'Platen 3 低压精抛去除残余金属与微划伤，切换专用 Buff 浆料。' },
  { step: 5, title: 'Post-CMP Clean', detail: '晶圆全程保持湿态进入 PVA 刷洗与兆声清洗，干涸即导致 Slurry 磨料永久粘附。' },
  { step: 6, title: 'Dry & Unload', detail: '旋干出片并触发 Inline/Stand-Alone 膜厚量测，回写 EWMA R2R 补偿下一批抛光时长。' },
];

export function CmpLab() {
  const [padWafers, setPadWafers] = useState(320);
  const [activeStep, setActiveStep] = useState(2);

  const cmpCalc = useMemo(() => {
    const ratio = padWafers / 600;
    const mrr = Math.round(3200 * (1 - 0.24 * Math.pow(ratio, 1.35)));
    const r2rComp = Math.round((3200 / mrr - 1) * 100);
    const status =
      padWafers < 20
        ? { label: 'Pad 磨合期 (Break-in) · 仅限 Dummy', color: 'var(--accent)' }
        : padWafers <= 480
          ? { label: '黄金稳定窗口 · 全工艺层开放', color: 'var(--ok)' }
          : { label: 'Pad 末期 (End-of-Life) · 禁派 STI/Cu 关键层', color: 'var(--danger)' };
    return { mrr, r2rComp, status };
  }, [padWafers]);

  const stepInfo = CMP_STEPS.find((s) => s.step === activeStep) ?? CMP_STEPS[1];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--fg)]">研磨垫（Pad）累计片数退化模拟</span>
            <span className="font-mono font-bold text-[var(--primary)]">{padWafers} / 600 片</span>
          </div>
          <input
            type="range"
            min={0}
            max={600}
            step={10}
            value={padWafers}
            onChange={(e) => setPadWafers(Number(e.target.value))}
            className="w-full accent-[var(--primary)]"
          />
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">当前去除速率 MRR</div>
              <div className="font-mono text-base font-bold text-[var(--primary)]">{cmpCalc.mrr} Å/min</div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--fg-muted)]">R2R 抛光补时</div>
              <div className="font-mono text-base font-bold text-[var(--accent)]">+{cmpCalc.r2rComp}%</div>
            </div>
          </div>
          <div
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-center font-mono text-xs font-semibold"
            style={{ color: cmpCalc.status.color }}
          >
            {cmpCalc.status.label}
          </div>
        </div>

        <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
          <div className="text-xs font-semibold text-[var(--fg)]">CMP 6-Step 联机工艺流（点击查看调度要点）</div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {CMP_STEPS.map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveStep(s.step)}
                className={`rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium transition ${
                  activeStep === s.step
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
                }`}
              >
                {s.step}. {s.title}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--fg-secondary)]">
            <strong className="text-[var(--fg)]">{stepInfo.title}：</strong>
            {stepInfo.detail}
          </div>
        </div>
      </div>
    </div>
  );
}
