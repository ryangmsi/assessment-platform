import { useParams, useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { motion } from 'motion/react';
import { STATUS_CONFIG, AssessmentStatus, RiskLevel, RISK_LEVELS } from '../types';
import {
  ArrowLeft,
  Save,
  FileText,
  Lightbulb,
  BookOpen,
  Wrench,
  HelpCircle,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MinusCircle,
  Clock,
  FileWarning,
  Calendar,
  Eye,
  Users,
  FlaskConical,
  User,
  AlertTriangle,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import styles from './ControlDetail.module.css';

export default function ControlDetail() {
  const { controlId } = useParams<{ controlId: string }>();
  const { state, dispatch, getControlDetails } = useAssessment();
  const navigate = useNavigate();

  const decodedId = controlId ? decodeURIComponent(controlId) : '';
  const controlDetails = getControlDetails(decodedId);
  const existingAssessment = state.currentAssessment?.controlAssessments[decodedId];

  const [status, setStatus] = useState<AssessmentStatus>(existingAssessment?.status || 'not_assessed');
  const [notes, setNotes] = useState(existingAssessment?.notes || '');
  const [evidence, setEvidence] = useState(existingAssessment?.evidence?.join('\n') || '');
  
  // QA Section States
  const [examineStatus, setExamineStatus] = useState<AssessmentStatus>(existingAssessment?.qa?.examineStatus || 'not_assessed');
  const [examineNotes, setExamineNotes] = useState(existingAssessment?.qa?.examineNotes || '');
  const [examineEvidence, setExamineEvidence] = useState(existingAssessment?.qa?.examineEvidence?.join('\n') || '');
  const [examineDate, setExamineDate] = useState(existingAssessment?.qa?.examineDate?.split('T')[0] || '');
  const [examineAssessor, setExamineAssessor] = useState(existingAssessment?.qa?.examineAssessor || state.currentAssessment?.assessorName || '');

  const [interviewStatus, setInterviewStatus] = useState<AssessmentStatus>(existingAssessment?.qa?.interviewStatus || 'not_assessed');
  const [interviewNotes, setInterviewNotes] = useState(existingAssessment?.qa?.interviewNotes || '');
  const [interviewPersonnel, setInterviewPersonnel] = useState(existingAssessment?.qa?.interviewPersonnel || '');
  const [interviewDate, setInterviewDate] = useState(existingAssessment?.qa?.interviewDate?.split('T')[0] || '');
  const [interviewAssessor, setInterviewAssessor] = useState(existingAssessment?.qa?.interviewAssessor || state.currentAssessment?.assessorName || '');

  const [testStatus, setTestStatus] = useState<AssessmentStatus>(existingAssessment?.qa?.testStatus || 'not_assessed');
  const [testNotes, setTestNotes] = useState(existingAssessment?.qa?.testNotes || '');
  const [testEvidence, setTestEvidence] = useState(existingAssessment?.qa?.testEvidence?.join('\n') || '');
  const [testDate, setTestDate] = useState(existingAssessment?.qa?.testDate?.split('T')[0] || '');
  const [testAssessor, setTestAssessor] = useState(existingAssessment?.qa?.testAssessor || state.currentAssessment?.assessorName || '');

  // Risk Assessment States
  const [identifiedRisk, setIdentifiedRisk] = useState(existingAssessment?.identifiedRisk || '');
  const [likelihoodLevel, setLikelihoodLevel] = useState<RiskLevel>(existingAssessment?.likelihoodLevel || '');
  const [impactLevel, setImpactLevel] = useState<RiskLevel>(existingAssessment?.impactLevel || '');
  const [recommendation, setRecommendation] = useState(existingAssessment?.recommendation || '');

  // POA&M States
  const [poamRequired, setPoamRequired] = useState(existingAssessment?.poamRequired || false);
  const [poamDueDate, setPoamDueDate] = useState(existingAssessment?.poamDueDate || '');
  const [poamNotes, setPoamNotes] = useState(existingAssessment?.poamNotes || '');
  
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'guidance' | 'procedures' | 'qa'>('qa');

  useEffect(() => {
    if (existingAssessment) {
      setStatus(existingAssessment.status);
      setNotes(existingAssessment.notes);
      setEvidence(existingAssessment.evidence?.join('\n') || '');
      
      // QA
      if (existingAssessment.qa) {
        setExamineStatus(existingAssessment.qa.examineStatus);
        setExamineNotes(existingAssessment.qa.examineNotes);
        setExamineEvidence(existingAssessment.qa.examineEvidence?.join('\n') || '');
        setExamineDate(existingAssessment.qa.examineDate?.split('T')[0] || '');
        setExamineAssessor(existingAssessment.qa.examineAssessor || state.currentAssessment?.assessorName || '');
        
        setInterviewStatus(existingAssessment.qa.interviewStatus);
        setInterviewNotes(existingAssessment.qa.interviewNotes);
        setInterviewPersonnel(existingAssessment.qa.interviewPersonnel);
        setInterviewDate(existingAssessment.qa.interviewDate?.split('T')[0] || '');
        setInterviewAssessor(existingAssessment.qa.interviewAssessor || state.currentAssessment?.assessorName || '');
        
        setTestStatus(existingAssessment.qa.testStatus);
        setTestNotes(existingAssessment.qa.testNotes);
        setTestEvidence(existingAssessment.qa.testEvidence?.join('\n') || '');
        setTestDate(existingAssessment.qa.testDate?.split('T')[0] || '');
        setTestAssessor(existingAssessment.qa.testAssessor || state.currentAssessment?.assessorName || '');
      }
      
      // Risk
      setIdentifiedRisk(existingAssessment.identifiedRisk || '');
      setLikelihoodLevel(existingAssessment.likelihoodLevel || '');
      setImpactLevel(existingAssessment.impactLevel || '');
      setRecommendation(existingAssessment.recommendation || '');
      
      // POA&M
      setPoamRequired(existingAssessment.poamRequired);
      setPoamDueDate(existingAssessment.poamDueDate || '');
      setPoamNotes(existingAssessment.poamNotes || '');
    }
  }, [existingAssessment, state.currentAssessment?.assessorName]);

  if (!controlDetails) {
    return (
      <div className={styles.notFound}>
        <h2>Control not found</h2>
        <button onClick={() => navigate('/')}>Return to Dashboard</button>
      </div>
    );
  }

  const familyId = decodedId.split(/[.-]/)[0];

  // Calculate overall status based on QA results
  const calculateOverallStatus = (): AssessmentStatus => {
    const statuses = [examineStatus, interviewStatus, testStatus].filter(s => s !== 'not_assessed');
    if (statuses.length === 0) return 'not_assessed';
    if (statuses.every(s => s === 'compliant')) return 'compliant';
    if (statuses.some(s => s === 'non_compliant')) return 'non_compliant';
    if (statuses.some(s => s === 'partially_compliant')) return 'partially_compliant';
    if (statuses.every(s => s === 'not_applicable')) return 'not_applicable';
    return 'not_assessed';
  };

  // Calculate risk exposure based on likelihood and impact
  const calculateRiskExposure = (): RiskLevel => {
    if (!likelihoodLevel || !impactLevel) return '';
    if (likelihoodLevel === 'high' || impactLevel === 'high') return 'high';
    if (likelihoodLevel === 'moderate' || impactLevel === 'moderate') return 'moderate';
    return 'low';
  };

  const handleSave = () => {
    const overallStatus = status !== 'not_assessed' ? status : calculateOverallStatus();
    
    dispatch({
      type: 'UPDATE_CONTROL_ASSESSMENT',
      payload: {
        controlId: decodedId,
        assessment: {
          status: overallStatus,
          notes,
          evidence: evidence.split('\n').filter(e => e.trim()),
          assessor: state.currentAssessment?.assessorName || '',
          qa: {
            examineStatus,
            examineNotes,
            examineEvidence: examineEvidence.split('\n').filter(e => e.trim()),
            examineDate: examineDate || null,
            examineAssessor,
            interviewStatus,
            interviewNotes,
            interviewPersonnel,
            interviewDate: interviewDate || null,
            interviewAssessor,
            testStatus,
            testNotes,
            testEvidence: testEvidence.split('\n').filter(e => e.trim()),
            testDate: testDate || null,
            testAssessor,
          },
          identifiedRisk,
          likelihoodLevel,
          impactLevel,
          riskExposureLevel: calculateRiskExposure(),
          recommendation,
          poamRequired,
          poamDueDate: poamDueDate || null,
          poamNotes,
        },
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const statusOptions: { value: AssessmentStatus; label: string; icon: React.ElementType }[] = [
    { value: 'not_assessed', label: 'Not Assessed', icon: Clock },
    { value: 'compliant', label: 'Satisfies', icon: CheckCircle2 },
    { value: 'partially_compliant', label: 'Partially Satisfies', icon: AlertCircle },
    { value: 'non_compliant', label: 'Other Than Satisfies', icon: XCircle },
    { value: 'not_applicable', label: 'Not Applicable', icon: MinusCircle },
  ];

  const renderStatusButtons = (
    currentStatus: AssessmentStatus,
    setStatusFn: (s: AssessmentStatus) => void,
    size: 'normal' | 'small' = 'normal'
  ) => (
    <div className={`${styles.statusGrid} ${size === 'small' ? styles.small : ''}`}>
      {statusOptions.map((option) => {
        const Icon = option.icon;
        const config = STATUS_CONFIG[option.value];
        return (
          <button
            key={option.value}
            className={`${styles.statusOption} ${currentStatus === option.value ? styles.selected : ''}`}
            style={{
              borderColor: currentStatus === option.value ? config.color : undefined,
              backgroundColor: currentStatus === option.value ? config.bgColor : undefined,
            }}
            onClick={() => setStatusFn(option.value)}
            type="button"
          >
            <Icon size={size === 'small' ? 18 : 24} style={{ color: config.color }} />
            <span style={{ color: currentStatus === option.value ? config.color : undefined }}>
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className={styles.page}>
      <motion.div 
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <button className={styles.backBtn} onClick={() => navigate(`/family/${familyId}`)}>
          <ArrowLeft size={20} />
          <span>Back to {familyId}</span>
        </button>

        <div className={styles.titleRow}>
          <div className={styles.ids}>
            <span className={styles.controlId}>{decodedId}</span>
            <span className={styles.controlName}>{controlDetails.name}</span>
          </div>
          <motion.button 
            className={`${styles.saveBtn} ${saved ? styles.saved : ''}`}
            onClick={handleSave}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Save size={18} />
            {saved ? 'Saved!' : 'Save Assessment'}
          </motion.button>
        </div>

        <h1>{controlDetails.description}</h1>
      </motion.div>

      <div className={styles.content}>
        <div className={styles.mainColumn}>
          {/* Tab Navigation */}
          <div className={styles.mainTabs}>
            <button 
              className={activeTab === 'qa' ? styles.active : ''}
              onClick={() => setActiveTab('qa')}
            >
              <FlaskConical size={18} />
              QA Assessment
            </button>
            <button 
              className={activeTab === 'procedures' ? styles.active : ''}
              onClick={() => setActiveTab('procedures')}
            >
              <HelpCircle size={18} />
              Procedures
            </button>
            <button 
              className={activeTab === 'guidance' ? styles.active : ''}
              onClick={() => setActiveTab('guidance')}
            >
              <Lightbulb size={18} />
              Guidance
            </button>
          </div>

          {/* QA Assessment Tab */}
          {activeTab === 'qa' && (
            <div className={styles.qaSection}>
              {/* Examine Section */}
              <motion.section 
                className={styles.qaCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className={styles.qaHeader}>
                  <Eye size={22} />
                  <h3>Examine</h3>
                  <span className={styles.qaDesc}>Review documentation, policies, and system configurations</span>
                </div>
                
                <div className={styles.qaContent}>
                  <div className={styles.qaRow}>
                    <div className={styles.qaField}>
                      <label>Assessment Result</label>
                      {renderStatusButtons(examineStatus, setExamineStatus, 'small')}
                    </div>
                  </div>
                  
                  <div className={styles.qaRow}>
                    <div className={styles.qaField}>
                      <label><Calendar size={14} /> Date Assessed</label>
                      <input type="date" value={examineDate} onChange={(e) => setExamineDate(e.target.value)} />
                    </div>
                    <div className={styles.qaField}>
                      <label><User size={14} /> Assessor</label>
                      <input type="text" value={examineAssessor} onChange={(e) => setExamineAssessor(e.target.value)} placeholder="Assessor name" />
                    </div>
                  </div>
                  
                  <div className={styles.qaField}>
                    <label>Observations / Notes</label>
                    <textarea 
                      value={examineNotes} 
                      onChange={(e) => setExamineNotes(e.target.value)} 
                      placeholder="Document what was examined and findings..."
                      rows={3}
                    />
                  </div>
                  
                  <div className={styles.qaField}>
                    <label>Evidence / Artifacts</label>
                    <textarea 
                      value={examineEvidence} 
                      onChange={(e) => setExamineEvidence(e.target.value)} 
                      placeholder="List evidence examined (one per line)..."
                      rows={2}
                    />
                  </div>
                </div>
              </motion.section>

              {/* Interview Section */}
              <motion.section 
                className={styles.qaCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <div className={styles.qaHeader}>
                  <Users size={22} />
                  <h3>Interview</h3>
                  <span className={styles.qaDesc}>Discuss with personnel responsible for implementation</span>
                </div>
                
                <div className={styles.qaContent}>
                  <div className={styles.qaRow}>
                    <div className={styles.qaField}>
                      <label>Assessment Result</label>
                      {renderStatusButtons(interviewStatus, setInterviewStatus, 'small')}
                    </div>
                  </div>
                  
                  <div className={styles.qaRow}>
                    <div className={styles.qaField}>
                      <label><Calendar size={14} /> Date Assessed</label>
                      <input type="date" value={interviewDate} onChange={(e) => setInterviewDate(e.target.value)} />
                    </div>
                    <div className={styles.qaField}>
                      <label><User size={14} /> Assessor</label>
                      <input type="text" value={interviewAssessor} onChange={(e) => setInterviewAssessor(e.target.value)} placeholder="Assessor name" />
                    </div>
                  </div>
                  
                  <div className={styles.qaField}>
                    <label>Personnel Interviewed</label>
                    <input 
                      type="text" 
                      value={interviewPersonnel} 
                      onChange={(e) => setInterviewPersonnel(e.target.value)} 
                      placeholder="Names and roles of personnel interviewed"
                    />
                  </div>
                  
                  <div className={styles.qaField}>
                    <label>Interview Notes</label>
                    <textarea 
                      value={interviewNotes} 
                      onChange={(e) => setInterviewNotes(e.target.value)} 
                      placeholder="Document interview questions asked and responses..."
                      rows={3}
                    />
                  </div>
                </div>
              </motion.section>

              {/* Test Section */}
              <motion.section 
                className={styles.qaCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <div className={styles.qaHeader}>
                  <FlaskConical size={22} />
                  <h3>Test</h3>
                  <span className={styles.qaDesc}>Verify technical implementation through testing</span>
                </div>
                
                <div className={styles.qaContent}>
                  <div className={styles.qaRow}>
                    <div className={styles.qaField}>
                      <label>Assessment Result</label>
                      {renderStatusButtons(testStatus, setTestStatus, 'small')}
                    </div>
                  </div>
                  
                  <div className={styles.qaRow}>
                    <div className={styles.qaField}>
                      <label><Calendar size={14} /> Date Assessed</label>
                      <input type="date" value={testDate} onChange={(e) => setTestDate(e.target.value)} />
                    </div>
                    <div className={styles.qaField}>
                      <label><User size={14} /> Assessor</label>
                      <input type="text" value={testAssessor} onChange={(e) => setTestAssessor(e.target.value)} placeholder="Assessor name" />
                    </div>
                  </div>
                  
                  <div className={styles.qaField}>
                    <label>Test Results / Observations</label>
                    <textarea 
                      value={testNotes} 
                      onChange={(e) => setTestNotes(e.target.value)} 
                      placeholder="Document test procedures performed and results..."
                      rows={3}
                    />
                  </div>
                  
                  <div className={styles.qaField}>
                    <label>Test Evidence</label>
                    <textarea 
                      value={testEvidence} 
                      onChange={(e) => setTestEvidence(e.target.value)} 
                      placeholder="List test evidence (screenshots, logs, etc.)..."
                      rows={2}
                    />
                  </div>
                </div>
              </motion.section>

              {/* Overall Assessment */}
              <motion.section 
                className={styles.section}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                <h2>
                  <CheckCircle2 size={20} />
                  Overall Assessment Result
                </h2>
                {renderStatusButtons(status, setStatus)}
                
                <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                  <label>Overall Assessment Notes</label>
                  <textarea
                    className={styles.textarea}
                    placeholder="Summary of overall assessment findings..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>
              </motion.section>

              {/* Risk Assessment */}
              <motion.section 
                className={`${styles.section} ${styles.riskSection}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
              >
                <h2>
                  <AlertTriangle size={20} />
                  Risk Assessment
                </h2>
                
                <div className={styles.riskGrid}>
                  <div className={styles.formGroup}>
                    <label>Identified Risk</label>
                    <textarea
                      placeholder="Describe the identified risk..."
                      value={identifiedRisk}
                      onChange={(e) => setIdentifiedRisk(e.target.value)}
                      rows={2}
                    />
                  </div>
                  
                  <div className={styles.riskRow}>
                    <div className={styles.formGroup}>
                      <label>Likelihood Level</label>
                      <select value={likelihoodLevel} onChange={(e) => setLikelihoodLevel(e.target.value as RiskLevel)}>
                        {Object.entries(RISK_LEVELS).map(([key, val]) => (
                          <option key={key} value={key}>{val.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className={styles.formGroup}>
                      <label>Impact Level</label>
                      <select value={impactLevel} onChange={(e) => setImpactLevel(e.target.value as RiskLevel)}>
                        {Object.entries(RISK_LEVELS).map(([key, val]) => (
                          <option key={key} value={key}>{val.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className={styles.formGroup}>
                      <label>Risk Exposure</label>
                      <div className={styles.riskExposure} style={{ color: RISK_LEVELS[calculateRiskExposure()].color }}>
                        {RISK_LEVELS[calculateRiskExposure()].label}
                      </div>
                    </div>
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>Recommendation for Mitigation</label>
                    <textarea
                      placeholder="Describe recommended remediation actions..."
                      value={recommendation}
                      onChange={(e) => setRecommendation(e.target.value)}
                      rows={2}
                    />
                  </div>
                </div>
              </motion.section>

              {/* POA&M Section */}
              {(status === 'non_compliant' || status === 'partially_compliant') && (
                <motion.section 
                  className={`${styles.section} ${styles.poamSection}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.5 }}
                >
                  <h2>
                    <FileWarning size={20} />
                    Plan of Action & Milestones (POA&M)
                  </h2>
                  
                  <label className={styles.checkbox}>
                    <input
                      type="checkbox"
                      checked={poamRequired}
                      onChange={(e) => setPoamRequired(e.target.checked)}
                    />
                    <span>POA&M entry required for this control</span>
                  </label>

                  {poamRequired && (
                    <div className={styles.poamFields}>
                      <div className={styles.formGroup}>
                        <label>
                          <Calendar size={16} />
                          Target Remediation Date
                        </label>
                        <input
                          type="date"
                          value={poamDueDate}
                          onChange={(e) => setPoamDueDate(e.target.value)}
                        />
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label>Remediation Plan</label>
                        <textarea
                          placeholder="Describe the planned remediation actions, responsible parties, and milestones..."
                          value={poamNotes}
                          onChange={(e) => setPoamNotes(e.target.value)}
                          rows={3}
                        />
                      </div>
                    </div>
                  )}
                </motion.section>
              )}
            </div>
          )}

          {/* Procedures Tab */}
          {activeTab === 'procedures' && (
            <motion.div 
              className={styles.proceduresSection}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {controlDetails.procedures.length > 0 ? (
                controlDetails.procedures.map((proc, idx) => (
                  <div key={idx} className={styles.procedureCard}>
                    <h4>Objective {idx + 1}</h4>
                    <p className={styles.procedureObjective}>{proc.objective}</p>
                    {proc.method && (
                      <div className={styles.procedureMethod}>
                        <strong>Method:</strong> {proc.method}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className={styles.emptyText}>No assessment procedures available.</p>
              )}
            </motion.div>
          )}

          {/* Guidance Tab */}
          {activeTab === 'guidance' && (
            <motion.div 
              className={styles.guidanceSection}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {controlDetails.guidance ? (
                <div className={styles.guidanceContent}>
                  <p>{controlDetails.guidance}</p>
                </div>
              ) : (
                <p className={styles.emptyText}>No guidance available for this control.</p>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
