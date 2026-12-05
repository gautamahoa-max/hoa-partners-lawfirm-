import React, { useState, useMemo } from 'react';
import {
  KPI_PERIODS,
  KPI_PERIOD_LABELS,
  DEFAULT_KPI_TARGETS,
  loadKpiTargets,
  saveKpiTargets,
  computeKpiDashboard,
  formatKpiSummaryText,
} from '../../utils/crmKpi';
import {
  TASK_KIND_LABELS,
  classifyTaskBucket,
  getUpcomingHearingsAndDeadlines,
} from '../../utils/crmClio';
import { buildTaskIcs, downloadIcsFile } from '../../utils/ics';
import { formatVnDueDateTime } from './ClioCalendarView';
import { computeFirmBillingSummary } from '../../utils/crmBilling';
import { formatCurrency } from '../../utils/formatters';

const HEALTH_STYLE = {
  green: {
    badgeBg: 'var(--crm-tint-green, rgba(48, 209, 88, 0.14))',
    badgeText: 'var(--crm-green-text, #248A3D)',
    barColor: '#30D158',
    dotColor: '#30D158',
  },
  amber: {
    badgeBg: 'var(--crm-tint-amber, rgba(255, 159, 10, 0.14))',
    badgeText: 'var(--crm-amber-text, #C93400)',
    barColor: '#FF9F0A',
    dotColor: '#FF9F0A',
  },
  red: {
    badgeBg: 'var(--crm-tint-red, rgba(255, 59, 48, 0.12))',
    badgeText: 'var(--crm-red-text, #B42318)',
    barColor: '#FF3B30',
    dotColor: '#FF3B30',
  },
  neutral: {
    badgeBg: 'var(--crm-tint-neutral, rgba(0, 0, 0, 0.06))',
    badgeText: 'var(--crm-ink-secondary, #6E6E73)',
    barColor: '#AEAEB2',
    dotColor: '#AEAEB2',
  },
};

const TARGET_FIELD_DEFS = [
  { key: 'monthlyIntake', label: 'Hồ sơ tiếp nhận / 30 ngày', unit: 'hồ sơ', min: 1, max: 10000 },
  { key: 'responseRate', label: 'Tỷ lệ phản hồi mục tiêu', unit: '%', min: 1, max: 100 },
  { key: 'completionRate', label: 'Tỷ lệ hoàn tất mục tiêu', unit: '%', min: 1, max: 100 },
  { key: 'slaOnTimeRate', label: 'Đúng hạn lịch hẹn SLA', unit: '%', min: 1, max: 100 },
  { key: 'pdplComplianceRate', label: 'Tuân thủ thư chấp thuận PDPL', unit: '%', min: 1, max: 100 },
  { key: 'conflictClearRate', label: 'Kiểm tra xung đột lợi ích', unit: '%', min: 1, max: 100 },
];

function KpiMetricCard({ card, isFormulaOpen, onToggleFormula, onDrillDown }) {
  const style = HEALTH_STYLE[card.health] || HEALTH_STYLE.neutral;

  return (
    <div className="min-w-0 rounded-[14px] bg-white border border-black/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-black/[0.16] transition-colors motion-reduce:transition-none flex flex-col">
      <div className="p-4 flex-1 flex flex-col">
        {/* 1. Header + Formula Toggle + Semantic Status Badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[13px] font-medium text-[#6E6E73] truncate">{card.label}</span>
            <button
              type="button"
              aria-expanded={isFormulaOpen}
              aria-label={`Công thức tính ${card.label}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFormula(card.id);
              }}
              className="w-5 h-5 shrink-0 rounded-full border border-black/[0.12] bg-[#F5F5F7] hover:bg-black/[0.08] text-[11px] font-semibold text-[#6E6E73] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              ?
            </button>
          </div>
          <span
            className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
            style={{ backgroundColor: style.badgeBg, color: style.badgeText }}
          >
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: style.dotColor }}
            />
            {card.statusLabel}
          </span>
        </div>

        {/* Formula Disclosure */}
        {isFormulaOpen && (
          <div className="mt-2.5 p-2.5 rounded-[8px] bg-[#F5F5F7] border border-black/[0.06] text-[12px] text-[#1D1D1F] space-y-1">
            <p className="leading-snug">{card.formula}</p>
            <p className="text-[11px] text-[#6E6E73]">Nguồn: {card.dataSource}</p>
          </div>
        )}

        {/* 2. Hero Metric & 3. Target Baseline */}
        <button
          type="button"
          onClick={() => onDrillDown(card.drillListId)}
          className="mt-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-[8px] flex-1 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-[30px] leading-none font-bold tracking-tight text-[#1D1D1F] tabular-nums">
                {card.displayValue}
              </span>
              {card.achievementPct !== null && (
                <span className="text-[12px] font-medium text-[#6E6E73] tabular-nums">
                  ({card.achievementPct}% chỉ tiêu)
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[12px] text-[#6E6E73] tabular-nums">{card.gapText}</p>
            {card.highlightNote && (
              <p className="mt-1 text-[12px] font-medium text-[#B42318]">{card.highlightNote}</p>
            )}
          </div>

          {/* 4. Progress Bar & 5. Footer Trend + Drill-down Cue */}
          <div className="mt-3.5 w-full">
            <div className="w-full h-1.5 rounded-full bg-black/[0.06] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300 motion-reduce:transition-none"
                style={{ width: `${card.progressPct}%`, backgroundColor: style.barColor }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[#6E6E73] tabular-nums truncate">{card.deltaLabel}</span>
              <span className="shrink-0 font-medium text-[#0071E3] group-hover:underline">
                Xem hồ sơ
              </span>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}

function IntakeTrendChart({ trend, periodLabel }) {
  const { buckets, averagePerBucket, peakCount } = trend;
  const [activeIndex, setActiveIndex] = useState(null);

  const width = 420;
  const height = 176;
  const padLeft = 28;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 28;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const maxVal = Math.max(4, peakCount, Math.ceil(averagePerBucket));

  const coords = buckets.map((bucket, idx) => {
    const x =
      buckets.length <= 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (buckets.length - 1)) * innerW;
    const y = padTop + innerH - (bucket.count / maxVal) * innerH;
    return { ...bucket, x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  const avgY = padTop + innerH - (averagePerBucket / maxVal) * innerH;
  const activePoint =
    activeIndex !== null && coords[activeIndex]
      ? coords[activeIndex]
      : coords[coords.length - 1] || null;
  const labelStride = coords.length > 8 ? 2 : 1;

  return (
    <section
      aria-label="Xu hướng tiếp nhận"
      className="min-w-0 rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Xu hướng tiếp nhận</h3>
          <p className="text-[12px] text-[#6E6E73]">
            {activePoint
              ? `${activePoint.rangeLabel}: ${activePoint.count} hồ sơ`
              : `Kỳ ${periodLabel}`}
          </p>
        </div>
        <span className="shrink-0 px-2 py-0.5 rounded-[6px] bg-[#F5F5F7] text-[11px] font-medium text-[#6E6E73] tabular-nums">
          TB {averagePerBucket} / mốc
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Biểu đồ xu hướng tiếp nhận kỳ ${periodLabel}`}
      >
        <defs>
          <linearGradient id="crmIntakeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--crm-chart-line, #0F2144)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--crm-chart-line, #0F2144)" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Baseline & Average Reference Line */}
        <line
          x1={padLeft}
          y1={padTop + innerH}
          x2={width - padRight}
          y2={padTop + innerH}
          stroke="var(--crm-chart-grid, rgba(0,0,0,0.08))"
          strokeWidth="1"
        />
        <line
          x1={padLeft}
          y1={padTop}
          x2={width - padRight}
          y2={padTop}
          stroke="var(--crm-chart-grid, rgba(0,0,0,0.05))"
          strokeWidth="1"
        />
        {averagePerBucket > 0 && (
          <line
            x1={padLeft}
            y1={avgY}
            x2={width - padRight}
            y2={avgY}
            stroke="#0071E3"
            strokeOpacity="0.45"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
        )}

        {/* Y-axis scale bounds */}
        <text x="4" y={padTop + 4} fill="var(--crm-ink-secondary, #6E6E73)" fontSize="10" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {maxVal}
        </text>
        <text
          x="4"
          y={padTop + innerH}
          fill="var(--crm-ink-secondary, #6E6E73)"
          fontSize="10"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          0
        </text>

        {coords.length > 1 && <path d={areaPath} fill="url(#crmIntakeGradient)" />}
        {coords.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="var(--crm-chart-line, #0F2144)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coords.map((pt, idx) => {
          const isSelected = activePoint && activePoint.key === pt.key;
          const showLabel = idx % labelStride === 0 || idx === coords.length - 1;
          return (
            <g key={pt.key}>
              {showLabel && (
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  fill="var(--crm-ink-secondary, #6E6E73)"
                  fontSize="10"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {pt.shortLabel}
                </text>
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 4.5 : 3}
                fill={isSelected ? '#0A84FF' : 'var(--crm-chart-line, #0F2144)'}
                stroke="var(--crm-point-stroke, #FFFFFF)"
                strokeWidth="1.5"
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={14}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
              />
            </g>
          );
        })}
      </svg>
    </section>
  );
}

function FunnelCard({ funnel, totalInPeriod, onDrillDown }) {
  return (
    <section
      aria-label="Phễu chuyển đổi hồ sơ"
      className="min-w-0 rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Phễu chuyển đổi hồ sơ</h3>
          <p className="text-[12px] text-[#6E6E73]">
            Tỷ lệ đi qua các bước xử lý ({totalInPeriod} hồ sơ trong kỳ)
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {funnel.map((stage, idx) => (
          <button
            key={stage.id}
            type="button"
            onClick={() => onDrillDown(stage.drillListId)}
            className="w-full text-left group rounded-[8px] p-1.5 -mx-1.5 hover:bg-[#F5F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
          >
            <div className="flex items-center justify-between gap-2 text-[12px] mb-1">
              <span className="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: stage.dotColor }}
                />
                <span className="font-medium text-[#1D1D1F] truncate">{stage.label}</span>
              </span>
              <span className="shrink-0 flex items-center gap-2 tabular-nums">
                {idx > 0 && (
                  <span className="px-1.5 py-0.5 rounded-[5px] bg-black/[0.05] text-[11px] text-[#6E6E73]">
                    Chuyển tiếp {stage.stepConversionPct}%
                  </span>
                )}
                <span className="font-semibold text-[#1D1D1F]">
                  {stage.count} ({stage.reachPct}%)
                </span>
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/[0.05] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300 motion-reduce:transition-none"
                style={{ width: `${stage.reachPct}%`, backgroundColor: stage.dotColor }}
              />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

function PracticeAreaCard({ practiceAreas, onDrillDown }) {
  const maxCount = Math.max(1, ...practiceAreas.map((p) => p.count));

  return (
    <section
      aria-label="Cơ cấu theo mảng hành nghề"
      className="min-w-0 rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
    >
      <div className="mb-3">
        <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Cơ cấu theo mảng hành nghề</h3>
        <p className="text-[12px] text-[#6E6E73]">Bấm vào mảng để mở danh sách hồ sơ tương ứng</p>
      </div>

      <div className="space-y-2">
        {practiceAreas.map((row) => {
          const widthPct = Math.round((row.count / maxCount) * 100);
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => onDrillDown(row.drillListId)}
              className="w-full text-left rounded-[8px] p-1.5 -mx-1.5 hover:bg-[#F5F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              <div className="flex items-center justify-between gap-2 text-[12px] mb-1">
                <span className="font-medium text-[#1D1D1F] truncate">{row.label}</span>
                <span className="shrink-0 text-[#6E6E73] tabular-nums">
                  <strong className="text-[#1D1D1F]">{row.count}</strong> ({row.sharePct}%)
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-black/[0.05] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: row.id === 'unclassified' ? '#AEAEB2' : 'var(--crm-chart-line, #0F2144)',
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function SourceDonutCard({ sources, totalInPeriod, onDrillDown }) {
  const radius = 50;
  const strokeWidth = 16;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
    <section
      aria-label="Phân bổ theo kênh nguồn"
      className="min-w-0 rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between"
    >
      <div className="mb-3">
        <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Phân bổ theo kênh nguồn</h3>
        <p className="text-[12px] text-[#6E6E73]">Website và các kênh tiếp nhận trực tiếp</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative w-[136px] h-[136px] shrink-0">
          <svg viewBox="0 0 136 136" className="w-full h-full -rotate-90" role="img" aria-label="Biểu đồ tỷ trọng kênh nguồn">
            <circle
              cx="68"
              cy="68"
              r={radius}
              fill="none"
              stroke="var(--crm-chart-track, rgba(0,0,0,0.06))"
              strokeWidth={strokeWidth}
            />
            {totalInPeriod > 0 &&
              sources.map((src) => {
                if (src.count <= 0) return null;
                const sliceLen = (src.count / totalInPeriod) * circumference;
                const offset = -accumulated;
                accumulated += sliceLen;
                return (
                  <circle
                    key={src.id}
                    cx="68"
                    cy="68"
                    r={radius}
                    fill="none"
                    stroke={src.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${sliceLen} ${circumference}`}
                    strokeDashoffset={offset}
                    className="cursor-pointer"
                    onClick={() => onDrillDown(src.drillListId)}
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[22px] font-bold text-[#1D1D1F] tabular-nums leading-none">
              {totalInPeriod}
            </span>
            <span className="mt-1 text-[11px] text-[#6E6E73]">hồ sơ</span>
          </div>
        </div>

        <div className="flex-1 w-full min-w-0 space-y-1.5">
          {sources.map((src) => (
            <button
              key={src.id}
              type="button"
              onClick={() => onDrillDown(src.drillListId)}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[8px] hover:bg-[#F5F5F7] text-[13px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: src.color }}
                />
                <span className="font-medium text-[#1D1D1F] truncate">{src.label}</span>
              </span>
              <span className="shrink-0 text-[#6E6E73] tabular-nums text-[12px]">
                <strong className="text-[#1D1D1F]">{src.count}</strong> ({src.sharePct}%)
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function ExceptionAlertsSection({ alerts, onDrillDown }) {
  return (
    <section
      aria-label="Cảnh báo ngoại lệ cần xử lý"
      className="min-w-0 rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Cảnh báo ngoại lệ &amp; Tuân thủ</h3>
          <p className="text-[12px] text-[#6E6E73]">Quét toàn bộ hồ sơ đang hoạt động để xử lý kịp thời</p>
        </div>
        {alerts.length > 0 && (
          <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#FF3B30]/12 text-[#B42318] text-[12px] font-semibold tabular-nums">
            {alerts.length} hạng mục
          </span>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-[10px] bg-[#30D158]/10 border border-[#30D158]/25 px-3.5 py-3 flex items-center gap-2.5 text-[13px] text-[#248A3D] font-medium">
          <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#30D158] shrink-0" />
          <span>Không có cảnh báo quá hạn, thiếu PDPL hay xung đột lợi ích.</span>
        </div>
      ) : (
        <div className="space-y-2">
          {alerts.map((alert) => {
            const isRed = alert.severity === 'red';
            return (
              <div
                key={alert.id}
                className={`rounded-[10px] border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                  isRed
                    ? 'bg-[#FF3B30]/[0.05] border-[#FF3B30]/20'
                    : 'bg-[#FF9F0A]/[0.06] border-[#FF9F0A]/25'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full shrink-0 mt-1"
                    style={{ backgroundColor: isRed ? '#FF3B30' : '#FF9F0A' }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-semibold text-[#1D1D1F]">{alert.title}</span>
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums"
                        style={{
                          backgroundColor: isRed ? 'var(--crm-tint-red, rgba(255,59,48,0.14))' : 'var(--crm-tint-amber, rgba(255,159,10,0.16))',
                          color: isRed ? 'var(--crm-red-text, #B42318)' : 'var(--crm-amber-text, #C93400)',
                        }}
                      >
                        {alert.count} hồ sơ
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#6E6E73]">{alert.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDrillDown(alert.drillListId)}
                  className="shrink-0 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#0F2144] text-[12px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
                >
                  Xem hồ sơ
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function CrmKpiDashboard({
  inquiries = [],
  tasks = [],
  payments = [],
  onDrillDown,
  onOpenCalendar,
  onOpenBilling,
  onOpenMatter,
  compact = false,
}) {
  const [period, setPeriod] = useState('30d');
  const [targets, setTargets] = useState(() => loadKpiTargets());
  const [openFormulaId, setOpenFormulaId] = useState(null);
  const [copiedReport, setCopiedReport] = useState(false);
  const [showTargetsModal, setShowTargetsModal] = useState(false);
  const [draftTargets, setDraftTargets] = useState(() => loadKpiTargets());
  const [showDetails, setShowDetails] = useState(false);

  const upcomingSchedule = useMemo(
    () => getUpcomingHearingsAndDeadlines(tasks, new Date(), 7),
    [tasks]
  );
  const firmPaymentsSummary = useMemo(
    () => (payments.length > 0 ? computeFirmBillingSummary([], payments) : null),
    [payments]
  );

  const dashboard = useMemo(
    () => computeKpiDashboard(inquiries, { period, targets }),
    [inquiries, period, targets]
  );

  const cardsById = useMemo(
    () => Object.fromEntries(dashboard.cards.map((card) => [card.id, card])),
    [dashboard.cards]
  );

  const alertCount = dashboard.alerts.reduce((sum, item) => sum + item.count, 0);
  const hasRedAlert = dashboard.alerts.some((item) => item.severity === 'red');
  const paidTotal = firmPaymentsSummary ? firmPaymentsSummary.totalPaid : dashboard.billing?.paidTotal || 0;
  const balanceTotal = firmPaymentsSummary ? firmPaymentsSummary.totalUnpaid : dashboard.billing?.balanceTotal || 0;
  const unpaidCount = firmPaymentsSummary ? firmPaymentsSummary.unpaidCount : dashboard.billing?.unpaidCount || 0;
  const contractedCount = dashboard.billing?.contractedCount || 0;

  const summaryCards = [
    {
      id: 'summary-intake',
      label: 'Hồ sơ trong kỳ',
      value: String(dashboard.totalInPeriod),
      valueColor: '#1D1D1F',
      subline:
        dashboard.totalInPeriod > 0
          ? `Phản hồi ${cardsById.response_rate?.displayValue || '—'}`
          : `Chỉ tiêu ${cardsById.intake?.targetValue || 20} hồ sơ`,
      subColor: '#6E6E73',
      drillListId: 'all',
    },
    {
      id: 'summary-billing',
      label: 'Đã thu',
      value: formatCurrency(paidTotal),
      valueColor: paidTotal > 0 ? '#248A3D' : '#1D1D1F',
      subline:
        balanceTotal > 0
          ? `Còn thu ${formatCurrency(balanceTotal)}`
          : `${contractedCount} HĐ đã ký`,
      subColor: balanceTotal > 0 ? '#C93400' : '#6E6E73',
      drillListId: unpaidCount > 0 ? 'unpaid_balance' : 'all',
    },
    {
      id: 'summary-completion',
      label: 'Tỷ lệ hoàn tất',
      value: cardsById.completion_rate?.displayValue || '—',
      valueColor: '#1D1D1F',
      subline: `Đúng hạn SLA ${cardsById.sla_ontime?.displayValue || '—'}`,
      subColor: '#6E6E73',
      drillListId: 'completed',
    },
    {
      id: 'summary-alerts',
      label: 'Cần xử lý',
      value: String(alertCount),
      valueColor: hasRedAlert ? '#B42318' : alertCount > 0 ? '#C93400' : '#248A3D',
      subline:
        dashboard.alerts.length > 0
          ? dashboard.alerts[0].title
          : 'Ổn định · Không có cảnh báo',
      subColor: '#6E6E73',
      drillListId: dashboard.alerts[0]?.drillListId || 'all',
    },
  ];

  const handleToggleFormula = (id) => {
    setOpenFormulaId((prev) => (prev === id ? null : id));
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(formatKpiSummaryText(dashboard));
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const openTargetEditor = () => {
    setDraftTargets(targets);
    setShowTargetsModal(true);
  };

  const handleSaveTargets = (e) => {
    e.preventDefault();
    const saved = saveKpiTargets(draftTargets);
    setTargets(saved);
    setShowTargetsModal(false);
  };

  const handleResetTargets = () => {
    const reset = saveKpiTargets(DEFAULT_KPI_TARGETS);
    setTargets(reset);
    setDraftTargets(reset);
  };

  return (
    <div className="min-w-0 max-w-full space-y-4">
      {/* Period Selector & Governance Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Chọn kỳ thống kê KPI"
          className="inline-flex flex-wrap p-0.5 rounded-[10px] bg-[#EBEBF0] border border-black/[0.06]"
        >
          {KPI_PERIODS.map((p) => {
            const active = period === p;
            return (
              <button
                key={p}
                type="button"
                aria-pressed={active}
                onClick={() => setPeriod(p)}
                className={`min-h-[34px] sm:min-h-0 px-3 py-1 rounded-[8px] text-[12px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                  active
                    ? 'bg-white text-[#1D1D1F] shadow-sm'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {KPI_PERIOD_LABELS[p]}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openTargetEditor}
            className="min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] text-[12px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
          >
            Chỉnh chỉ tiêu
          </button>
          <button
            type="button"
            onClick={handleCopyReport}
            className="min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[12px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
          >
            {copiedReport ? 'Đã sao chép báo cáo' : 'Sao chép báo cáo'}
          </button>
        </div>
      </div>

      {/* Tier 1: Executive 4-Card Summary */}
      <div
        className={
          compact
            ? 'grid grid-cols-2 gap-2.5'
            : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3'
        }
      >
        {summaryCards.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.id === 'summary-billing' && onOpenBilling && payments.length > 0) {
                onOpenBilling();
              } else {
                onDrillDown(item.drillListId);
              }
            }}
            className="min-w-0 text-left rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-black/[0.16] transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
          >
            <p className="text-[12px] font-medium text-[#6E6E73] truncate">{item.label}</p>
            <p
              className="mt-1.5 text-[24px] sm:text-[26px] leading-tight font-bold tracking-tight tabular-nums truncate"
              style={{ color: item.valueColor }}
            >
              {item.value}
            </p>
            <p
              className="mt-1 text-[12px] font-medium tabular-nums truncate"
              style={{ color: item.subColor }}
            >
              {item.subline}
            </p>
          </button>
        ))}
      </div>

      {/* Tier 2: Immediate Alerts / Clean Status */}
      {dashboard.alerts.length === 0 ? (
        <div className="rounded-[12px] bg-[#30D158]/10 border border-[#30D158]/25 px-3.5 py-2.5 flex items-center gap-2 text-[12px] text-[#248A3D] font-medium">
          <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#30D158] shrink-0" />
          <span>Không có cảnh báo quá hạn, thiếu PDPL hay xung đột lợi ích.</span>
        </div>
      ) : (
        <ExceptionAlertsSection alerts={dashboard.alerts} onDrillDown={onDrillDown} />
      )}

      {/* Tier 2.5: 7-Day Court Schedule & Deadline Reminder */}
      <section
        aria-label="Lịch phiên tòa và hạn chót 7 ngày tới"
        className="rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="text-[14px] font-semibold text-[#1D1D1F]">
              Lịch phiên tòa &amp; Hạn chót 7 ngày tới
            </h3>
            {upcomingSchedule.overdueCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#FF3B30]/12 text-[#B42318] text-[11px] font-semibold tabular-nums">
                {upcomingSchedule.overdueCount} quá hạn
              </span>
            )}
          </div>
          {onOpenCalendar && (
            <button
              type="button"
              onClick={onOpenCalendar}
              className="text-[12px] font-medium text-[#0071E3] hover:underline"
            >
              Mở Lịch &amp; Việc →
            </button>
          )}
        </div>

        {upcomingSchedule.items.length === 0 ? (
          <p className="text-[12px] text-[#6E6E73]">
            Không có phiên tòa hoặc hạn chót nào trong 7 ngày tới.
          </p>
        ) : (
          <ul className="divide-y divide-black/[0.06]">
            {upcomingSchedule.items.slice(0, 4).map((task) => {
              const isOverdue = classifyTaskBucket(task) === 'overdue';
              return (
                <li key={task.id} className="py-2 flex items-center justify-between gap-3 text-[12px]">
                  <div className="min-w-0 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-1.5 py-0.5 rounded-[5px] text-[11px] font-semibold ${
                        isOverdue ? 'bg-[#FF3B30]/12 text-[#B42318]' : 'bg-[#0F2144]/10 text-[#0F2144]'
                      }`}
                    >
                      {TASK_KIND_LABELS[task.kind] || task.kind}
                    </span>
                    <span className="font-semibold text-[#1D1D1F] tabular-nums">
                      {formatVnDueDateTime(task.dueAt)}
                    </span>
                    {task.matterCode &&
                      (onOpenMatter && task.matterId ? (
                        <button
                          type="button"
                          onClick={() => onOpenMatter(task.matterId)}
                          className="font-semibold text-[#0071E3] hover:underline tabular-nums"
                        >
                          {task.matterCode}
                        </button>
                      ) : (
                        <span className="font-semibold text-[#0F2144] tabular-nums">
                          {task.matterCode}
                        </span>
                      ))}
                    <span className="text-[#1D1D1F] truncate">{task.title}</span>
                    {task.location && <span className="text-[#6E6E73]">· {task.location}</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        downloadIcsFile(buildTaskIcs(task), `${task.matterCode || task.id || 'lich'}.ics`);
                      } catch {
                        // Ignore invalid date
                      }
                    }}
                    className="shrink-0 px-2 py-0.5 rounded-[6px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#0F2144] text-[11px] font-semibold"
                  >
                    .ics
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Progressive Disclosure Toggle for Full KPI Cards, Billing Breakdown & Charts */}
      <button
        type="button"
        aria-expanded={showDetails}
        onClick={() => setShowDetails((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-[12px] bg-white border border-black/[0.08] hover:border-black/[0.16] text-[13px] font-medium text-[#1D1D1F] transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
      >
        <span>
          {showDetails
            ? 'Thu gọn chi tiết KPI & biểu đồ'
            : 'Xem chi tiết 6 chỉ số KPI & 4 biểu đồ phân tích'}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className={`w-4 h-4 shrink-0 text-[#6E6E73] transition-transform duration-200 motion-reduce:transition-none ${
            showDetails ? 'rotate-180' : ''
          }`}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 7.5 10 12.5 15 7.5" />
        </svg>
      </button>

      {showDetails && (
        <div className="space-y-4">
          {/* 6 Detailed KPI Cards */}
          <div
            className={
              compact
                ? 'grid grid-cols-1 gap-2.5'
                : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3'
            }
          >
            {dashboard.cards.map((card) => (
              <KpiMetricCard
                key={card.id}
                card={card}
                isFormulaOpen={openFormulaId === card.id}
                onToggleFormula={handleToggleFormula}
                onDrillDown={onDrillDown}
              />
            ))}
          </div>

          {/* Billing & Receivables Strip */}
          {dashboard.billing && (
            <section
              aria-label="Tổng hợp thù lao và công nợ"
              className="rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-[14px] font-semibold text-[#1D1D1F]">Tài chính &amp; Công nợ hồ sơ</h3>
                  <p className="text-[12px] text-[#6E6E73] tabular-nums">
                    {contractedCount} hồ sơ đã ký Hợp đồng dịch vụ
                  </p>
                </div>
                {unpaidCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onDrillDown('unpaid_balance')}
                    className="min-h-[34px] sm:min-h-0 px-3 py-1 rounded-[8px] bg-[#FF9F0A]/15 text-[#C93400] text-[12px] font-medium hover:bg-black/[0.05] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                  >
                    {unpaidCount} hồ sơ còn công nợ
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-[10px] bg-[#F5F5F7] px-3.5 py-2.5">
                  <p className="text-[12px] text-[#6E6E73]">Tổng giá trị báo giá / HĐ</p>
                  <p className="mt-0.5 text-[18px] font-semibold text-[#1D1D1F] tabular-nums">
                    {formatCurrency(dashboard.billing.quotedTotal)}
                  </p>
                </div>
                <div className="rounded-[10px] bg-[#F5F5F7] px-3.5 py-2.5">
                  <p className="text-[12px] text-[#6E6E73]">Đã thu</p>
                  <p className="mt-0.5 text-[18px] font-semibold text-[#248A3D] tabular-nums">
                    {formatCurrency(paidTotal)}
                  </p>
                </div>
                <div className="rounded-[10px] bg-[#F5F5F7] px-3.5 py-2.5">
                  <p className="text-[12px] text-[#6E6E73]">Còn phải thu</p>
                  <p
                    className={`mt-0.5 text-[18px] font-semibold tabular-nums ${
                      balanceTotal > 0 ? 'text-[#C93400]' : 'text-[#1D1D1F]'
                    }`}
                  >
                    {formatCurrency(balanceTotal)}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* 4 Analytical Charts */}
          <div className={compact ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 xl:grid-cols-2 gap-3.5'}>
            <IntakeTrendChart trend={dashboard.trend} periodLabel={dashboard.periodLabel} />
            <FunnelCard
              funnel={dashboard.funnel}
              totalInPeriod={dashboard.totalInPeriod}
              onDrillDown={onDrillDown}
            />
            <PracticeAreaCard practiceAreas={dashboard.practiceAreas} onDrillDown={onDrillDown} />
            <SourceDonutCard
              sources={dashboard.sources}
              totalInPeriod={dashboard.totalInPeriod}
              onDrillDown={onDrillDown}
            />
          </div>
        </div>
      )}

      {/* Target Editor Modal */}
      {showTargetsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kpi-targets-title"
        >
          <form
            onSubmit={handleSaveTargets}
            className="w-full max-w-md rounded-[16px] bg-white border border-black/[0.08] shadow-[0_24px_60px_rgba(0,0,0,0.2)] overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-black/[0.08] flex items-center justify-between">
              <div>
                <h2 id="kpi-targets-title" className="text-[16px] font-semibold text-[#1D1D1F]">
                  Thiết lập chỉ tiêu KPI
                </h2>
                <p className="text-[12px] text-[#6E6E73] mt-0.5">
                  Lưu trực tiếp trên thiết bị của Luật sư điều hành.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTargetsModal(false)}
                className="px-2.5 py-1 rounded-[8px] text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.05] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              >
                Đóng
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[65dvh] overflow-y-auto">
              {TARGET_FIELD_DEFS.map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={`kpi-target-${field.key}`}
                    className="block text-[12px] font-medium text-[#1D1D1F] mb-1"
                  >
                    {field.label} ({field.unit})
                  </label>
                  <input
                    id={`kpi-target-${field.key}`}
                    type="number"
                    min={field.min}
                    max={field.max}
                    value={draftTargets[field.key] ?? ''}
                    onChange={(e) =>
                      setDraftTargets((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    className="block w-full min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[16px] sm:text-[13px] text-[#1D1D1F] tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                  />
                </div>
              ))}
            </div>

            <div className="px-5 py-3.5 border-t border-black/[0.08] bg-[#F5F5F7] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleResetTargets}
                className="min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-black/[0.04] text-[12px] font-medium text-[#6E6E73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              >
                Khôi phục mặc định
              </button>
              <button
                type="submit"
                className="min-h-[40px] sm:min-h-0 px-4 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              >
                Lưu chỉ tiêu
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
