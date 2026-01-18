import { useState, useEffect, useCallback } from 'react';
import './MarkingModal.css';

export function MarkingModal({
    milestone,
    currentStatus,
    ageInMonths,
    onMark,
    onClear,
    onClose,
    t
}) {
    const [selectedStatus, setSelectedStatus] = useState(currentStatus || null);

    // Determine age relationship to milestone
    const getAgeInterpretation = () => {
        if (!milestone) return null;
        const { percentiles } = milestone;

        if (ageInMonths < percentiles.p25) {
            return { type: 'before-range', message: t.ageAnalysis.younger };
        } else if (ageInMonths > percentiles.p90) {
            return { type: 'past-range', message: t.ageAnalysis.delayWarn };
        } else if (ageInMonths > percentiles.p75) {
            return { type: 'past-range', message: t.ageAnalysis.cautionWarn };
        }
        return { type: 'in-range', message: t.ageAnalysis.normalRange };
    };

    const ageInterpretation = getAgeInterpretation();

    // Handle keyboard shortcuts
    const handleKeyDown = useCallback((e) => {
        const k = e.key.toLowerCase();

        if (k === t.keyboardHints.p.toLowerCase()) {
            setSelectedStatus('pass');
        } else if (k === t.keyboardHints.f.toLowerCase()) {
            setSelectedStatus('fail');
        } else if (k === t.keyboardHints.n.toLowerCase()) {
            setSelectedStatus('no_opportunity');
        } else if (k === t.keyboardHints.r.toLowerCase()) {
            setSelectedStatus('refusal');
        } else if (k === 'escape') {
            onClose();
        } else if (k === 'enter') {
            if (selectedStatus) {
                onMark(milestone.id, selectedStatus);
                onClose();
            }
        }
    }, [milestone, selectedStatus, onMark, onClose, t]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    if (!milestone) return null;

    const options = [
        { id: 'pass', label: t.pass, icon: '✓', key: t.keyboardHints.p },
        { id: 'fail', label: t.fail, icon: '✗', key: t.keyboardHints.f },
        { id: 'no_opportunity', label: t.noOpportunity, icon: '—', key: t.keyboardHints.n },
        { id: 'refusal', label: t.refusal, icon: '⊘', key: t.keyboardHints.r }
    ];

    const handleSave = () => {
        if (selectedStatus) {
            onMark(milestone.id, selectedStatus);
        }
        onClose();
    };

    const handleClear = () => {
        onClear(milestone.id);
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal marking-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <span className="modal-title">{t.markMilestone}</span>
                    <button className="modal-close" onClick={onClose}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="milestone-info">
                    <h3>{t.milestones?.[milestone.id] || milestone.name}</h3>
                    <p>{milestone.description}</p>

                    <div className="milestone-percentiles">
                        <div className="percentile-item">
                            <div className="percentile-label">25%</div>
                            <div className="percentile-value">{milestone.percentiles.p25.toFixed(1)}m</div>
                        </div>
                        <div className="percentile-item">
                            <div className="percentile-label">50%</div>
                            <div className="percentile-value">{milestone.percentiles.p50.toFixed(1)}m</div>
                        </div>
                        <div className="percentile-item">
                            <div className="percentile-label">75%</div>
                            <div className="percentile-value">{milestone.percentiles.p75.toFixed(1)}m</div>
                        </div>
                        <div className="percentile-item">
                            <div className="percentile-label">90%</div>
                            <div className="percentile-value">{milestone.percentiles.p90.toFixed(1)}m</div>
                        </div>
                    </div>

                    {ageInterpretation && (
                        <div className={`age-interpretation ${ageInterpretation.type}`}>
                            {ageInterpretation.message}
                        </div>
                    )}
                </div>

                <div className="marking-options">
                    {options.map(option => (
                        <button
                            key={option.id}
                            className={`marking-option ${option.id} ${selectedStatus === option.id ? 'selected' : ''}`}
                            onClick={() => setSelectedStatus(option.id)}
                        >
                            <span className="option-icon">{option.icon}</span>
                            <span className="option-label">{option.label}</span>
                            <span className="option-key">{option.key}</span>
                        </button>
                    ))}
                </div>

                <div className="modal-actions">
                    {currentStatus && (
                        <button className="btn btn-secondary" onClick={handleClear}>
                            {t.clear}
                        </button>
                    )}
                    <button className="btn btn-secondary" onClick={onClose}>
                        {t.cancel}
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={handleSave}
                        disabled={!selectedStatus}
                    >
                        {t.save}
                    </button>
                </div>
            </div>
        </div>
    );
}
