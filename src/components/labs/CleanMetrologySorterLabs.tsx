import { useMemo, useState } from 'react';

export function CleanLab() {
  const [bathWafers, setBathWafers] = useState(260);
  const [qtimeMin, setQtimeMin] = useState(45);

  const bathInfo = useMemo(() => {
    const pct = Math.round((bathWafers / 500) * 100);
    const status =
      bathWafers < 360
        ? { label: '药液活性稳定（可合流双卡 50 片）', color: 'var(--ok)' }
        : bathWafers < 460
          ? { label: '末期预警（RTD 应提前预约换液窗口，禁派关键栅氧）', color: 'var(--accent)' }
          : { label: '药液寿命到期（强制 Dump & Refill 换液 45–60 min）', color: 'var(--danger)' };
    return { pct, status };
  }, [bathWafers]);

  const oxideInfo = useMemo(() => {
    // 简化自然氧化层生长近似（埃）
    const thickness = (1.5 + 2.8 * Math.log10(1 + qtimeMin / 12)).toFixed(1);
    const risk =
      qtimeMin <= 60
        ? { label: '安全区（满足常规栅氧/外延前窗）', color: 'var(--ok)' }
        : qtimeMin <= 120
          ? { label: '高敏感层告急（ISSG/Silicide 需紧急插队）', color: 'var(--accent)' }
          : { label: 'Q-Time 违规（自然氧化超标 → 触发重洗返工）', color: 'var(--danger)' };
    return { thickness, risk };
  }, [qtimeMin]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--fg)]">Wet Bench 药液槽（Bath）累计处理片数</span>
          <span className="font-mono font-bold text-[var(--primary)]">{bathWafers} / 500 片 ({bathInfo.pct}%)</span>
        </div>
        <input
          type="range"
          min={0}
          max={500}
          step={10}
          value={bathWafers}
          onChange={(e) => setBathWafers(Number(e.target.value))}
          className="w-full accent-[var(--primary)]"
        />
        <div
          className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold"
          style={{ color: bathInfo.status.color }}
        >
          {bathInfo.status.label}
        </div>
        <p className="text-[11px] text-[var(--fg-muted)]">
          工程要点：批式槽受 <strong>HSP（无等待机械臂调度）</strong> 约束，若下游槽未就绪严禁提前起吊，否则引发过蚀或表面干斑。
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--fg)]">清洗出槽后等待时长（Q-Time 走廊起点）</span>
          <span className="font-mono font-bold text-[var(--primary)]">{qtimeMin} min</span>
        </div>
        <input
          type="range"
          min={0}
          max={240}
          step={5}
          value={qtimeMin}
          onChange={(e) => setQtimeMin(Number(e.target.value))}
          className="w-full accent-[var(--primary)]"
        />
        <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
          <span className="font-semibold" style={{ color: oxideInfo.risk.color }}>
            {oxideInfo.risk.label}
          </span>
          <span className="font-mono font-bold text-[var(--fg)]">Native Oxide ≈ {oxideInfo.thickness} Å</span>
        </div>
        <p className="text-[11px] text-[var(--fg-muted)]">
          入口限流原则：若下游炉管/外延/沉积机台无可用产能，RTD 必须在清洗<strong>入槽前</strong>拦截，绝不放行进走廊。
        </p>
      </div>
    </div>
  );
}

const MET_RECIPES = [
  { id: 'film', name: '膜厚椭偏 (1×)', minPerLot: 4, desc: '速度快，常做高比例在线抽检或 IM 联机量测。' },
  { id: 'cd', name: 'CD-SEM (5×)', minPerLot: 20, desc: '真空抽气 + 多点高倍扫描，ADI/AEI 关键线宽核心瓶颈。' },
  { id: 'ocd', name: 'OCD 散射 (8×)', minPerLot: 32, desc: '三维 Fin/GAA 形貌重构，模型库绑定机台匹配。' },
  { id: 'defect', name: '明场缺陷扫描 (25×)', minPerLot: 100, desc: '单批耗时超 1.5 小时，若与快配方混排将直接堵死队列。' },
];

export function MetrologyLab() {
  const [sampling, setSampling] = useState(25);
  const [recipeId, setRecipeId] = useState('cd');

  const recipe = MET_RECIPES.find((r) => r.id === recipeId) ?? MET_RECIPES[1];

  const metrics = useMemo(() => {
    const loadPct = Math.min(99, Math.round((sampling / 100) * recipe.minPerLot * 4.2));
    const queueMin = Math.round(recipe.minPerLot * (loadPct / Math.max(8, 100 - loadPct)) * 0.85);
    const wafersAtRisk = Math.round((100 / Math.max(5, sampling)) * 25 + (queueMin / 15) * 25);
    return { loadPct, queueMin, wafersAtRisk };
  }, [sampling, recipe]);

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--fg)]">动态采样率（Dynamic Sampling Rate）</span>
          <span className="font-mono font-bold text-[var(--primary)]">{sampling}%</span>
        </div>
        <input
          type="range"
          min={5}
          max={100}
          step={5}
          value={sampling}
          onChange={(e) => setSampling(Number(e.target.value))}
          className="w-full accent-[var(--primary)]"
        />
        <div className="flex flex-wrap gap-1.5">
          {MET_RECIPES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRecipeId(r.id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                recipeId === r.id
                  ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-slate-950'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]'
              }`}
            >
              {r.name}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-[var(--fg-muted)]">{recipe.desc}</p>
      </div>

      <div className="flex flex-col justify-between space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-6">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5">
            <div className="text-[10px] text-[var(--fg-muted)]">机台负载</div>
            <div
              className="font-mono text-base font-bold"
              style={{ color: metrics.loadPct > 85 ? 'var(--danger)' : 'var(--primary)' }}
            >
              {metrics.loadPct}%
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5">
            <div className="text-[10px] text-[var(--fg-muted)]">APC 反馈滞后</div>
            <div className="font-mono text-base font-bold text-[var(--accent)]">{metrics.queueMin} m</div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5">
            <div className="text-[10px] text-[var(--fg-muted)]">在制风险片</div>
            <div className="font-mono text-base font-bold text-[var(--fg)]">{metrics.wafersAtRisk} 片</div>
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--fg-secondary)]">
          <strong className="text-[var(--fg)]">RTD 策略建议：</strong>
          {metrics.loadPct > 85
            ? '机台已逼近排队爆炸区！应启动动态降采样（仅保 PM 后首片、SAW 先导片与 APC 漂移腔），避免反馈滞后反噬良率。'
            : sampling < 15
              ? '抽样率偏低，单次工艺漂移可能造成大量在制风险片（Wafers-at-Risk）；建议对关键层联动 FDC 触发升采样。'
              : '负载与风险片处于健康帕累托前沿，推荐按「APC 反馈急迫度 > SAW 先导片 > 常规监控」分级派工。'}
        </div>
      </div>
    </div>
  );
}

const SORTER_MODES = [
  { id: 'split', name: 'Split / Merge 拆合批', wph: 260, loadPct: 34, note: '支撑工程批抽片、Hot Lot 拆子批与炉管凑批，需同步占用 2–4 个 Load Port 与空 FOUP。' },
  { id: 'dummy', name: 'Dummy / SAW 配片', wph: 220, loadPct: 26, note: '为扩散炉管填充 Filler Wafer、为光刻/刻蚀插入先导片，必须在主工艺开跑前完成预配。' },
  { id: 'foup', name: 'FOUP 换盒 / N₂ Purge', wph: 310, loadPct: 18, note: '隔离高放气/Cu 污染载具，保证微环境湿度与 AMC 洁净度。' },
  { id: 'ocr', name: 'OCR / T7 刻号读取', wph: 190, loadPct: 12, note: '激光刻号校验防混片，每片需经预对准器旋转定位，吞吐明显低于纯倒片。' },
  { id: 'shuffle', name: 'Randomize / Flip 换槽翻转', wph: 145, loadPct: 10, note: '消除炉管位置效应或做背面检测翻转，机械臂路径最长，WPH 最低。' },
];

export function SorterLab() {
  const [modeId, setModeId] = useState('split');
  const [zone, setZone] = useState<'NON_CU' | 'CU'>('NON_CU');

  const mode = SORTER_MODES.find((m) => m.id === modeId) ?? SORTER_MODES[0];

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-7">
        <div className="text-xs font-semibold text-[var(--fg)]">Sorter 核心作业模式有效 WPH 对比（点击切换）</div>
        <div className="space-y-2">
          {SORTER_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setModeId(m.id)}
              className={`w-full rounded-lg border p-2 text-left transition ${
                modeId === m.id
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--fg)]">{m.name}</span>
                <span className="font-mono font-bold text-[var(--primary)]">{m.wph} WPH · 负荷占比 {m.loadPct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div className="h-full bg-[var(--primary)]" style={{ width: `${(m.wph / 320) * 100}%` }} />
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col justify-between space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-5">
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-[var(--fg)]">FOUP 载具池与污染分区硬隔离</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setZone('NON_CU')}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                zone === 'NON_CU'
                  ? 'border-[var(--ok)] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
              }`}
            >
              FEOL / Non-Cu 区
            </button>
            <button
              type="button"
              onClick={() => setZone('CU')}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                zone === 'CU'
                  ? 'border-[var(--danger)] bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
              }`}
            >
              BEOL / Cu 专用区
            </button>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-xs leading-relaxed text-[var(--fg-secondary)]">
            {zone === 'NON_CU'
              ? '允许使用白色/绿色 Non-Cu 认证 FOUP 与对应 Stocker 储位；若检测到 Cu 载具接近前端 Sorter Load Port，MES/EAP 立即触发物理互锁拒绝开盒。'
              : '强制绑定红/橙色 Cu 专用 FOUP、专用 Sorter 与独立 AMHS 洁净清洗回路；严禁 Cu 盒经普通洗盒机回流至 FEOL 载具池。'}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--primary-border)] bg-[var(--bg-elevated)] p-3 text-xs text-[var(--fg-secondary)]">
          <strong className="text-[var(--fg)]">{mode.name} 调度要点：</strong>
          {mode.note}
        </div>
      </div>
    </div>
  );
}
