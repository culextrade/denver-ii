import './MilestoneBar.css';

export function MilestoneBar({ milestone, status, ageInMonths, onClick, t, ageToPercent }) {
    const { percentiles, description, id } = milestone;
    const name = t.milestones?.[id] || milestone.name;

    // Calculate position and width using the non-linear scale
    const leftPercent = ageToPercent(percentiles.p25);
    const rightPercent = ageToPercent(percentiles.p90);
    const widthPercent = rightPercent - leftPercent;

    // Calculate 75th percentile position within the bar (for caution zone hatching)
    const p75Percent = ageToPercent(percentiles.p75);
    const p75RelativePos = ((p75Percent - leftPercent) / widthPercent) * 100;

    const statusClass = status || 'untested';

    const getStatusIcon = () => {
        switch (status) {
            case 'pass': return '✓';
            case 'fail': return '✗';
            case 'caution': return '⚠';
            case 'delay': return '↓';
            case 'no_opportunity': return '—';
            case 'refusal': return '⊘';
            default: return null;
        }
    };

    const getStatusLabel = (s) => {
        if (!s) return '';
        switch (s) {
            case 'pass': return t.pass;
            case 'fail': return t.fail;
            case 'caution': return t.caution;
            case 'delay': return t.delay;
            case 'no_opportunity': return t.noOpportunity;
            case 'refusal': return t.refusal;
            default: return s;
        }
    };

    return (
        <div
            className="milestone-bar"
            onClick={() => onClick(milestone)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    onClick(milestone);
                }
            }}
        >
            <div
                className={`milestone-bar-inner ${statusClass}`}
                style={{
                    left: `${leftPercent}%`,
                    width: `${widthPercent}%`
                }}
            >
                {/* Main bar content */}
                <span className="milestone-name">{name}</span>

                {/* Caution zone hatching (75-90th percentile area) */}
                <div
                    className="caution-zone-hatch"
                    style={{
                        left: `${p75RelativePos}%`,
                        width: `${100 - p75RelativePos}%`
                    }}
                />

                {/* Percentile marker at 75% */}
                <div
                    className="percentile-marker p75"
                    style={{ left: `${p75RelativePos}%` }}
                />

                {status && (
                    <span className="milestone-status-icon">{getStatusIcon()}</span>
                )}
            </div>

            {/* Tooltip */}
            <div className="milestone-tooltip">
                <div className="tooltip-title">{name}</div>
                <div className="tooltip-description">{description}</div>
                <div className="tooltip-percentiles">
                    <span>25%: {percentiles.p25.toFixed(1)}m</span>
                    <span>50%: {percentiles.p50.toFixed(1)}m</span>
                    <span>75%: {percentiles.p75.toFixed(1)}m</span>
                    <span>90%: {percentiles.p90.toFixed(1)}m</span>
                </div>
                {status && (
                    <div className="tooltip-status">
                        Status: <strong>{getStatusLabel(status).toUpperCase()}</strong>
                    </div>
                )}
            </div>
        </div>
    );
}
