import { useState } from 'react';
import { useAssessment } from './hooks/useAssessment';
import { PatientForm } from './components/PatientForm/PatientForm';
import { DenverChart } from './components/DenverChart/DenverChart';
import { MarkingModal } from './components/MarkingModal/MarkingModal';
import { ResultsPanel } from './components/ResultsPanel/ResultsPanel';
import { translations } from './utils/translations';
import './App.css';

function App() {
  const [lang, setLang] = useState('en');
  const t = translations[lang];

  const {
    childInfo,
    results,
    chronologicalAge,
    adjustedAge,
    allMilestones,
    domains,
    metadata,
    updateChildInfo,
    markMilestone,
    clearMilestone,
    resetAssessment,
    getInterpretation,
    getMilestoneWithStatus
  } = useAssessment();

  const [selectedMilestone, setSelectedMilestone] = useState(null);

  const handleMilestoneClick = (milestone) => {
    setSelectedMilestone(milestone);
  };

  const handleCloseModal = () => {
    setSelectedMilestone(null);
  };

  const handleExportPDF = () => {
    // TODO: Implement PDF export
    alert(lang === 'en' ? 'PDF export feature coming soon!' : 'Fitur ekspor PDF akan segera hadir!');
  };

  const interpretation = getInterpretation();

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <div className="logo-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2a10 10 0 1 0 10 10" />
                <path d="M12 12V6" />
                <path d="M12 12l4 4" />
                <circle cx="12" cy="12" r="1" fill="currentColor" />
              </svg>
            </div>
            <div className="logo-text">
              <h1>{t.title}</h1>
              <span>{t.subtitle}</span>
            </div>
          </div>

          <div className="header-right">
            <div className="powered-by">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
              {t.poweredBy}
            </div>

            <div className="lang-toggle">
              <button
                className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
                onClick={() => setLang('en')}
              >
                EN
              </button>
              <button
                className={`lang-btn ${lang === 'id' ? 'active' : ''}`}
                onClick={() => setLang('id')}
              >
                ID
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Disclaimer */}
      <div className="disclaimer-banner">
        <strong>{t.disclaimer}</strong> {metadata.disclaimer}
      </div>

      {/* Main content */}
      <main className="app-main">
        {/* Left column - Chart area */}
        <div className="chart-area">
          <PatientForm
            childInfo={childInfo}
            updateChildInfo={updateChildInfo}
            chronologicalAge={chronologicalAge}
            adjustedAge={adjustedAge}
            t={t}
          />

          <DenverChart
            milestones={allMilestones}
            domains={domains}
            results={results}
            ageInMonths={adjustedAge}
            onMilestoneClick={handleMilestoneClick}
            getMilestoneWithStatus={getMilestoneWithStatus}
            t={t}
          />
        </div>

        {/* Right column - Sidebar */}
        <aside className="sidebar">
          <ResultsPanel
            interpretation={interpretation}
            results={results}
            domains={domains}
            allMilestones={allMilestones}
            onReset={resetAssessment}
            onExport={handleExportPDF}
            t={t}
          />

          <div className="help-card">
            <h3>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              {t.quickHelp}
            </h3>
            <ul className="help-list">
              <li><kbd>{t.clickToMark}</kbd> {t.onMilestone}</li>
              <li><kbd>{t.keyboardHints.p}</kbd> {t.pass}</li>
              <li><kbd>{t.keyboardHints.f}</kbd> {t.fail}</li>
              <li><kbd>{t.keyboardHints.n}</kbd> {t.noOpportunity}</li>
              <li><kbd>{t.keyboardHints.r}</kbd> {t.refusal}</li>
              <li><kbd>Enter</kbd> {t.confirmSel}</li>
              <li><kbd>Esc</kbd> {t.closeModal}</li>
            </ul>
          </div>
        </aside>
      </main>

      {/* Marking Modal */}
      {selectedMilestone && (
        <MarkingModal
          milestone={selectedMilestone}
          currentStatus={results[selectedMilestone.id]}
          ageInMonths={adjustedAge}
          onMark={markMilestone}
          onClear={clearMilestone}
          onClose={handleCloseModal}
          t={t}
        />
      )}
    </div>
  );
}

export default App;
