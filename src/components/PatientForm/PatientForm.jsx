import { formatAge } from '../../utils/ageCalculator';
import './PatientForm.css';

export function PatientForm({ childInfo, updateChildInfo, chronologicalAge, adjustedAge, t }) {
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        updateChildInfo(name, type === 'checkbox' ? checked : value);
    };

    return (
        <div className="patient-form">
            <h2>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                </svg>
                {t.childInfo}
            </h2>

            <div className="form-grid">
                <div className="form-group">
                    <label htmlFor="name">{t.childName}</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={childInfo.name}
                        onChange={handleChange}
                        placeholder={t.placeholderName}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="dateOfBirth">{t.dob}</label>
                    <input
                        type="date"
                        id="dateOfBirth"
                        name="dateOfBirth"
                        value={childInfo.dateOfBirth}
                        onChange={handleChange}
                        max={childInfo.testDate}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="testDate">{t.testDate}</label>
                    <input
                        type="date"
                        id="testDate"
                        name="testDate"
                        value={childInfo.testDate}
                        onChange={handleChange}
                    />
                </div>
            </div>

            <div className="form-row-checkbox">
                <input
                    type="checkbox"
                    id="isPremature"
                    name="isPremature"
                    checked={childInfo.isPremature}
                    onChange={handleChange}
                />
                <label htmlFor="isPremature">{t.premature}</label>
            </div>

            {childInfo.isPremature && (
                <div className="gestational-input">
                    <div className="form-group" style={{ maxWidth: '200px', marginTop: 'var(--spacing-sm)' }}>
                        <label htmlFor="gestationalWeeks">{t.gestationalWeeks}</label>
                        <input
                            type="number"
                            id="gestationalWeeks"
                            name="gestationalWeeks"
                            value={childInfo.gestationalWeeks || ''}
                            onChange={handleChange}
                            min="22"
                            max="42"
                            placeholder={t.fullTerm}
                        />
                    </div>
                </div>
            )}

            {childInfo.dateOfBirth && (
                <div className="age-display">
                    <div className="age-item">
                        <div className="age-label">{t.chronologicalAge}</div>
                        <div className="age-value">
                            {formatAge(chronologicalAge)}
                        </div>
                    </div>

                    {childInfo.isPremature && childInfo.gestationalWeeks && (
                        <>
                            <div className="age-divider" />
                            <div className="age-item">
                                <div className="age-label">{t.adjustedAge}</div>
                                <div className="age-value">
                                    {formatAge(adjustedAge)}
                                </div>
                            </div>
                        </>
                    )}

                    <div className="age-divider" />
                    <div className="age-item">
                        <div className="age-label">{t.ageForChart}</div>
                        <div className="age-value">
                            {adjustedAge.toFixed(1)} <span className="age-unit">{t.months}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
