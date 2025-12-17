import { useAssessment } from '../context/AssessmentContext';
import { motion } from 'motion/react';
import {
  FileText,
  Download,
  PieChart,
  BarChart3,
  FileSpreadsheet,
  Printer,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
} from 'lucide-react';
import styles from './Reports.module.css';

export default function Reports() {
  const { state, getAssessmentStats, getFamilyStats, getControlFamilies, getControlsByFamily } = useAssessment();
  const stats = getAssessmentStats();
  const controlFamilies = getControlFamilies();
  const isCMMC = state.currentAssessment?.framework === 'cmmc';

  const exportToCSV = () => {
    const headers = [
      'Control ID',
      'Control Name',
      'Overall Status',
      'Overall Notes',
      'Evidence',
      'Examine Status',
      'Examine Notes',
      'Examine Date',
      'Examine Assessor',
      'Interview Status',
      'Interview Notes',
      'Interview Personnel',
      'Interview Date',
      'Interview Assessor',
      'Test Status',
      'Test Notes',
      'Test Date',
      'Test Assessor',
      'Identified Risk',
      'Likelihood Level',
      'Impact Level',
      'Risk Exposure Level',
      'Recommendation',
      'POA&M Required',
      'POA&M Due Date',
      'POA&M Notes',
    ];

    const allControls = controlFamilies.flatMap(family => 
      getControlsByFamily(family.id)
    );

    const rows = allControls.map((control) => {
      const assessment = state.currentAssessment?.controlAssessments[control.id];
      return [
        control.id,
        `"${control.description.replace(/"/g, '""')}"`,
        assessment?.status || 'not_assessed',
        `"${(assessment?.notes || '').replace(/"/g, '""')}"`,
        `"${(assessment?.evidence || []).join('; ').replace(/"/g, '""')}"`,
        assessment?.qa?.examineStatus || 'not_assessed',
        `"${(assessment?.qa?.examineNotes || '').replace(/"/g, '""')}"`,
        assessment?.qa?.examineDate || '',
        assessment?.qa?.examineAssessor || '',
        assessment?.qa?.interviewStatus || 'not_assessed',
        `"${(assessment?.qa?.interviewNotes || '').replace(/"/g, '""')}"`,
        assessment?.qa?.interviewPersonnel || '',
        assessment?.qa?.interviewDate || '',
        assessment?.qa?.interviewAssessor || '',
        assessment?.qa?.testStatus || 'not_assessed',
        `"${(assessment?.qa?.testNotes || '').replace(/"/g, '""')}"`,
        assessment?.qa?.testDate || '',
        assessment?.qa?.testAssessor || '',
        `"${(assessment?.identifiedRisk || '').replace(/"/g, '""')}"`,
        assessment?.likelihoodLevel || '',
        assessment?.impactLevel || '',
        assessment?.riskExposureLevel || '',
        `"${(assessment?.recommendation || '').replace(/"/g, '""')}"`,
        assessment?.poamRequired ? 'Yes' : 'No',
        assessment?.poamDueDate || '',
        `"${(assessment?.poamNotes || '').replace(/"/g, '""')}"`,
      ];
    });

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `security-assessment-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToJSON = () => {
    const data = {
      assessment: state.currentAssessment,
      exportDate: new Date().toISOString(),
      summary: stats,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `security-assessment-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    window.print();
  };

  return (
    <div className={styles.page}>
      <motion.header 
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className={styles.headerContent}>
          <div className={styles.titleIcon}>
            <FileText size={28} />
          </div>
          <div>
            <h1>Assessment Reports</h1>
            <p>Generate and export assessment documentation</p>
          </div>
        </div>
      </motion.header>

      <div className={styles.exportSection}>
        <h2>Export Assessment Data</h2>
        <div className={styles.exportButtons}>
          <motion.button 
            className={styles.exportBtn}
            onClick={exportToCSV}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <FileSpreadsheet size={24} />
            <div>
              <span>Export to CSV</span>
              <small>Full assessment with QA details</small>
            </div>
            <Download size={18} />
          </motion.button>

          <motion.button 
            className={styles.exportBtn}
            onClick={exportToJSON}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <FileText size={24} />
            <div>
              <span>Export to JSON</span>
              <small>Full data backup</small>
            </div>
            <Download size={18} />
          </motion.button>

          <motion.button 
            className={styles.exportBtn}
            onClick={printReport}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Printer size={24} />
            <div>
              <span>Print Report</span>
              <small>Summary view</small>
            </div>
          </motion.button>
        </div>
      </div>

      <div className={styles.summarySection}>
        <h2>Assessment Summary</h2>
        
        <div className={styles.summaryCard}>
          <div className={styles.summaryHeader}>
            <div className={styles.orgInfo}>
              <h3>{state.currentAssessment?.organizationName || 'Organization'}</h3>
              <p>System: {state.currentAssessment?.systemName || 'N/A'}</p>
              <p>Framework: {isCMMC ? 'CMMC 2.0 Level 2' : 'FedRAMP Rev5 Moderate'}</p>
              <p>Assessor: {state.currentAssessment?.assessorName || 'N/A'}</p>
            </div>
            {isCMMC && (
              <div className={styles.sprsDisplay}>
                <span className={styles.sprsLabel}>SPRS Score</span>
                <span className={styles.sprsValue}>{stats.sprsScore}</span>
              </div>
            )}
          </div>

          <div className={styles.overallStats}>
            <div className={styles.statItem}>
              <PieChart size={20} />
              <span>{stats.percentComplete}%</span>
              <small>Complete</small>
            </div>
            <div className={styles.statItem}>
              <CheckCircle2 size={20} className={styles.compliant} />
              <span>{stats.compliant}</span>
              <small>Satisfies</small>
            </div>
            <div className={styles.statItem}>
              <XCircle size={20} className={styles.nonCompliant} />
              <span>{stats.nonCompliant}</span>
              <small>Other Than Satisfies</small>
            </div>
            <div className={styles.statItem}>
              <AlertCircle size={20} className={styles.partial} />
              <span>{stats.partiallyCompliant}</span>
              <small>Partial</small>
            </div>
            <div className={styles.statItem}>
              <Clock size={20} className={styles.pending} />
              <span>{stats.total - stats.assessed}</span>
              <small>Pending</small>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.breakdownSection}>
        <h2>
          <BarChart3 size={20} />
          Control Family Breakdown
        </h2>
        
        <div className={styles.familyTable}>
          <div className={styles.tableHeader}>
            <span>Family</span>
            <span>Total</span>
            <span>Satisfies</span>
            <span>Other Than</span>
            <span>Partial</span>
            <span>Pending</span>
            <span>Progress</span>
          </div>
          
          {controlFamilies.map((family, index) => {
            const familyStats = getFamilyStats(family.id);
            const progress = familyStats.total > 0 
              ? Math.round(((familyStats.compliant + familyStats.nonCompliant + familyStats.partiallyCompliant) / familyStats.total) * 100)
              : 0;

            return (
              <motion.div 
                key={family.id}
                className={styles.tableRow}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.03 }}
              >
                <span className={styles.familyName}>
                  <strong>{family.id}</strong>
                  {family.name}
                </span>
                <span>{familyStats.total}</span>
                <span className={styles.compliant}>{familyStats.compliant}</span>
                <span className={styles.nonCompliant}>{familyStats.nonCompliant}</span>
                <span className={styles.partial}>{familyStats.partiallyCompliant}</span>
                <span className={styles.pending}>{familyStats.notAssessed}</span>
                <span className={styles.progressCell}>
                  <div className={styles.progressBar}>
                    <div 
                      className={styles.progressFill}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span>{progress}%</span>
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
