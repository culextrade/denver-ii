import './ResultsPanel.css';

export function ResultsPanel({
    interpretation,
    results,
    domains,
    allMilestones,
    onReset,
    onExport,
    t
}) {
    const hasResults = Object.keys(results).length > 0;

    if (!hasResults) {
        return (
            <div className="results-panel">
                <div className="results-header">
                    <h2>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                            <polyline points="10 9 9 9 8 9" />
                        </svg>
                        {t.results}
                    </h2>
                </div>

                <div className="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
                        <rect x="9" y="3" width="6" height="4" rx="2" />
                        <path d="M9 14l2 2 4-4" />
                    </svg>
                    <p>{t.startMarking}</p>
                </div>
            </div>
        );
    }

    const { counts } = interpretation;

    // Get domain summaries
    const domainSummaries = domains.map(domain => {
        const domainMilestones = Object.entries(results).filter(([id]) => {
            const milestone = allMilestones.find(m => m.id === id);
            return milestone?.domain === domain.id;
        });

        return {
            ...domain,
            tested: domainMilestones.length
        };
    });

    const interpretationKey = interpretation.interpretation; // normal, suspect, untestable
    const interpretationLabel = t.interpretations[interpretationKey];
    const interpretationDesc = t.interpretations[`${interpretationKey}Desc`];

    return (
        <div className="results-panel">
            <div className="results-header">
                <h2>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                    {t.results}
                </h2>
            </div>

            {/* Overall interpretation */}
            <div className={`interpretation-box ${interpretationKey}`}>
                <div className="interpretation-label">{t.overallInterpretation}</div>
                <div className="interpretation-value">{interpretationLabel}</div>
                <div className="interpretation-description">{interpretationDesc}</div>
            </div>

            {/* Stats grid */}
            <div className="stats-grid">
                <div className="stat-item">
                    <div className="stat-value pass">{counts.passes}</div>
                    <div className="stat-label">{t.passes}</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value caution">{counts.cautions}</div>
                    <div className="stat-label">{t.cautions}</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value delay">{counts.delays}</div>
                    <div className="stat-label">{t.delays}</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value refusal">{counts.refusals}</div>
                    <div className="stat-label">{t.refusals}</div>
                </div>
            </div>

            {/* Domain breakdown */}
            <div className="domain-breakdown">
                <h3>{t.itemsTested}</h3>
                {domainSummaries.map(domain => (
                    <div key={domain.id} className="domain-row">
                        <div className="domain-color" style={{ background: domain.color }} />
                        <span className="domain-name">{t.domains[domain.id]}</span>
                        <span className="domain-mini-stats">
                            <span className="mini-stat">{domain.tested} {t.items}</span>
                        </span>
                    </div>
                ))}
            </div>

            {/* Actions */}
            <div className="results-actions">
                <button className="btn btn-secondary" onClick={onReset}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                        <path d="M3 3v5h5" />
                    </svg>
                    {t.reset}
                </button>
                <button className="btn btn-primary" onClick={onExport}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    {t.exportPDF}
                </button>
            </div>
        </div>
    );
}
