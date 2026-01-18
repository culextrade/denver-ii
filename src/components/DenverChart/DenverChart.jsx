import { useMemo } from 'react';
import { MilestoneBar } from './MilestoneBar';
import './DenverChart.css';

const MAX_AGE = 72;
// Age ticks matching official Denver II form - EQUAL SPACING between ticks
const MONTH_TICKS = [2, 4, 6, 9, 12, 15, 18, 24]; // 8 ticks with equal spacing
const YEAR_TICKS = [3, 4, 5, 6]; // 4 ticks with equal spacing
const ALL_TICKS_MONTHS = [...MONTH_TICKS, ...YEAR_TICKS.map(y => y * 12)];

// Equal spacing: each tick has same visual distance
// BULAN section: 8 ticks occupy 75% of width (0% to 75%)
// TAHUN section: 4 ticks occupy 25% of width (75% to 100%)
const MONTH_SECTION_WIDTH = 75;
const YEAR_SECTION_START = 75;
const YEAR_SECTION_WIDTH = 25;

function ageToPercent(ageMonths) {
    // Find which tick this age falls between in the months section
    if (ageMonths <= 24) {
        // Find position in MONTH_TICKS
        for (let i = 0; i < MONTH_TICKS.length; i++) {
            if (ageMonths <= MONTH_TICKS[i]) {
                const prevTick = i === 0 ? 0 : MONTH_TICKS[i - 1];
                const tickSpacing = MONTH_SECTION_WIDTH / MONTH_TICKS.length;
                const prevPos = i * tickSpacing;
                const ratio = (ageMonths - prevTick) / (MONTH_TICKS[i] - prevTick);
                return prevPos + ratio * tickSpacing;
            }
        }
        // Edge case: exactly at 24
        return MONTH_SECTION_WIDTH;
    } else {
        // Find position in YEAR_TICKS (converted to months)
        const yearMonths = YEAR_TICKS.map(y => y * 12); // [36, 48, 60, 72]
        for (let i = 0; i < yearMonths.length; i++) {
            if (ageMonths <= yearMonths[i]) {
                const prevTick = i === 0 ? 24 : yearMonths[i - 1];
                const tickSpacing = YEAR_SECTION_WIDTH / YEAR_TICKS.length;
                const prevPos = YEAR_SECTION_START + i * tickSpacing;
                const ratio = (ageMonths - prevTick) / (yearMonths[i] - prevTick);
                return prevPos + ratio * tickSpacing;
            }
        }
        // Beyond 72 months
        return 100;
    }
}

// Get exact position for a tick mark (for axis labels)
function getTickPosition(tickValue, isYear = false) {
    if (!isYear) {
        const index = MONTH_TICKS.indexOf(tickValue);
        if (index === -1) return 0;
        const tickSpacing = MONTH_SECTION_WIDTH / MONTH_TICKS.length;
        return (index + 1) * tickSpacing;
    } else {
        const index = YEAR_TICKS.indexOf(tickValue);
        if (index === -1) return 0;
        const tickSpacing = YEAR_SECTION_WIDTH / YEAR_TICKS.length;
        return YEAR_SECTION_START + (index + 1) * tickSpacing;
    }
}

export function DenverChart({
    milestones,
    domains,
    results,
    ageInMonths,
    onMilestoneClick,
    getMilestoneWithStatus,
    t
}) {
    // Group milestones by domain and sort by p25 ascending (staircase pattern)
    const milestonesByDomain = useMemo(() => {
        const grouped = {};
        domains.forEach(d => {
            const domainMilestones = milestones
                .filter(m => m.domain === d.id)
                .sort((a, b) => a.percentiles.p25 - b.percentiles.p25);
            grouped[d.id] = domainMilestones;
        });
        return grouped;
    }, [milestones, domains]);

    // Calculate age line position
    const ageLinePercent = ageToPercent(ageInMonths);

    return (
        <div className="denver-chart-container">
            <div className="chart-header">
                <h2 className="chart-title">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 3v18h18" />
                        <path d="m19 9-5 5-4-4-3 3" />
                    </svg>
                    {t.chartTitle}
                </h2>

                <div className="chart-legend">
                    <div className="legend-item">
                        <div className="legend-color" style={{ background: 'var(--color-pass)' }} />
                        <span>{t.pass}</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-color" style={{ background: 'var(--color-caution)' }} />
                        <span>{t.caution}</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-color" style={{ background: 'var(--color-delay)' }} />
                        <span>{t.delay}</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-color" style={{ background: 'var(--color-refusal)' }} />
                        <span>{t.refusal}</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-color" style={{ background: 'var(--color-no-opportunity)' }} />
                        <span>{t.noOpportunity}</span>
                    </div>
                </div>
            </div>

            <div className="chart-scroll-container">
                <div className="denver-chart">
                    {/* Age axis with equal spacing between ticks */}
                    <div className="age-axis">
                        <span className="axis-label">BULAN</span>
                        {MONTH_TICKS.map((month) => (
                            <div
                                key={`m${month}`}
                                className="age-tick"
                                style={{ left: `${getTickPosition(month, false)}%` }}
                            >
                                <span className="age-label-text">{month}</span>
                            </div>
                        ))}
                        <span className="axis-label-right" style={{ left: `${YEAR_SECTION_START}%` }}>TAHUN</span>
                        {YEAR_TICKS.map((year) => (
                            <div
                                key={`y${year}`}
                                className="age-tick"
                                style={{ left: `${getTickPosition(year, true)}%` }}
                            >
                                <span className="age-label-text">{year}</span>
                            </div>
                        ))}
                    </div>

                    {/* Grid lines at each tick */}
                    <div className="grid-lines">
                        {MONTH_TICKS.map(month => (
                            <div
                                key={`gm${month}`}
                                className="grid-line"
                                style={{ left: `${getTickPosition(month, false)}%` }}
                            />
                        ))}
                        {YEAR_TICKS.map(year => (
                            <div
                                key={`gy${year}`}
                                className="grid-line"
                                style={{ left: `${getTickPosition(year, true)}%` }}
                            />
                        ))}
                    </div>

                    {/* Domain sections */}
                    {domains.map(domain => (
                        <div key={domain.id} className="domain-section">
                            <div className="domain-header">
                                <div
                                    className="domain-indicator"
                                    style={{ background: domain.color }}
                                />
                                <span className="domain-name">{t.domains[domain.id]}</span>
                                <span className="domain-stats">
                                    {milestonesByDomain[domain.id]?.length || 0} {t.items}
                                </span>
                            </div>

                            <div className="milestones-area">
                                {/* Age line */}
                                {ageInMonths > 0 && ageInMonths <= MAX_AGE && (
                                    <div
                                        className="age-line"
                                        style={{ left: `${ageLinePercent}%` }}
                                    >
                                        <span className="age-line-label">{ageInMonths.toFixed(1)}m</span>
                                    </div>
                                )}

                                {milestonesByDomain[domain.id]?.map(milestone => {
                                    const milestoneData = getMilestoneWithStatus(milestone.id);
                                    return (
                                        <MilestoneBar
                                            key={milestone.id}
                                            milestone={milestone}
                                            status={milestoneData?.status}
                                            ageInMonths={ageInMonths}
                                            onClick={onMilestoneClick}
                                            t={t}
                                            ageToPercent={ageToPercent}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export { ageToPercent };
