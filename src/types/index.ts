export type AssessmentStatus = 'not_assessed' | 'compliant' | 'non_compliant' | 'partially_compliant' | 'not_applicable';

export type TestMethod = 'examine' | 'interview' | 'test';

export type RiskLevel = 'low' | 'moderate' | 'high' | '';

export type Framework = 'cmmc' | 'fedramp';

// CMMC Control Structure
export interface CMMCControl {
  nist_id: string;
  cmmc_id: string;
  control: string;
  questions: string;
  ppt_breakdown: string;
  tech_considerations: string;
  tech_solutions: string;
  cmmc_guidance: string;
  nist_guidance: string;
  dod_value: number;
  deficiency_deduction: number;
}

// FedRAMP Control Structure
export interface FedRAMPControl {
  family: string;
  control_id: string;
  control_name: string;
}

// FedRAMP Procedure Structure
export interface FedRAMPProcedure {
  family: string;
  control_name: string;
  control_id: string;
  assessment_procedure: string;
  assessment_objective: string;
  assessment_parameter: string;
  fedramp_guidance: string;
  test_method: string;
}

export interface Procedure {
  family: string;
  identifier: string;
  sort_as: string;
  requirement: string;
  objective: string;
  examine: string;
  interview: string;
  test: string;
}

export interface FamilyRequirement {
  type: string;
  identifier: string;
  requirement: string;
  discussion: string;
}

export interface CMMCData {
  controls: CMMCControl[];
  procedures: Procedure[];
  families: Record<string, FamilyRequirement[]>;
}

export interface FedRAMPData {
  framework: string;
  controls: FedRAMPControl[];
  procedures: FedRAMPProcedure[];
  families: Record<string, unknown[]>;
}

// QA Assessment for Examine, Interview, Test
export interface QAAssessment {
  examineStatus: AssessmentStatus;
  examineNotes: string;
  examineEvidence: string[];
  examineDate: string | null;
  examineAssessor: string;
  
  interviewStatus: AssessmentStatus;
  interviewNotes: string;
  interviewPersonnel: string;
  interviewDate: string | null;
  interviewAssessor: string;
  
  testStatus: AssessmentStatus;
  testNotes: string;
  testEvidence: string[];
  testDate: string | null;
  testAssessor: string;
}

export interface ControlAssessment {
  controlId: string;
  status: AssessmentStatus;
  notes: string;
  evidence: string[];
  assessor: string;
  assessedDate: string | null;
  
  // QA Section
  qa: QAAssessment;
  
  // Risk Assessment
  identifiedRisk: string;
  likelihoodLevel: RiskLevel;
  impactLevel: RiskLevel;
  riskExposureLevel: RiskLevel;
  recommendation: string;
  
  // POA&M
  poamRequired: boolean;
  poamDueDate: string | null;
  poamNotes: string;
}

export interface Assessment {
  id: string;
  name: string;
  organizationName: string;
  systemName: string;
  contractNumber: string;
  cageCode: string;
  assessorName: string;
  framework: Framework;
  createdAt: string;
  updatedAt: string;
  controlAssessments: Record<string, ControlAssessment>;
}

export interface FamilyInfo {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  description: string;
  controlCount: number;
}

export const CMMC_CONTROL_FAMILIES: FamilyInfo[] = [
  { id: 'AC', name: 'Access Control', shortName: 'AC', icon: 'Lock', description: 'Limit information system access', controlCount: 0 },
  { id: 'AT', name: 'Awareness and Training', shortName: 'AT', icon: 'GraduationCap', description: 'Ensure personnel are trained', controlCount: 0 },
  { id: 'AU', name: 'Audit and Accountability', shortName: 'AU', icon: 'FileSearch', description: 'Create and retain system audit logs', controlCount: 0 },
  { id: 'CA', name: 'Security Assessment', shortName: 'CA', icon: 'ClipboardCheck', description: 'Assess and monitor security controls', controlCount: 0 },
  { id: 'CM', name: 'Configuration Management', shortName: 'CM', icon: 'Settings', description: 'Establish and maintain baseline configurations', controlCount: 0 },
  { id: 'IA', name: 'Identification and Authentication', shortName: 'IA', icon: 'Fingerprint', description: 'Identify and authenticate users', controlCount: 0 },
  { id: 'IR', name: 'Incident Response', shortName: 'IR', icon: 'AlertTriangle', description: 'Establish incident handling capability', controlCount: 0 },
  { id: 'MA', name: 'Maintenance', shortName: 'MA', icon: 'Wrench', description: 'Perform maintenance on systems', controlCount: 0 },
  { id: 'MP', name: 'Media Protection', shortName: 'MP', icon: 'HardDrive', description: 'Protect system media', controlCount: 0 },
  { id: 'PE', name: 'Physical Protection', shortName: 'PE', icon: 'Building2', description: 'Limit physical access', controlCount: 0 },
  { id: 'PS', name: 'Personnel Security', shortName: 'PS', icon: 'Users', description: 'Screen individuals prior to authorization', controlCount: 0 },
  { id: 'RA', name: 'Risk Assessment', shortName: 'RA', icon: 'BarChart3', description: 'Assess risk to operations', controlCount: 0 },
  { id: 'SC', name: 'System and Communications Protection', shortName: 'SC', icon: 'Network', description: 'Monitor and control communications', controlCount: 0 },
  { id: 'SI', name: 'System and Information Integrity', shortName: 'SI', icon: 'Shield', description: 'Identify and manage flaws', controlCount: 0 },
];

export const FEDRAMP_CONTROL_FAMILIES: FamilyInfo[] = [
  { id: 'AC', name: 'Access Control', shortName: 'AC', icon: 'Lock', description: 'Access control policies and procedures', controlCount: 0 },
  { id: 'AT', name: 'Awareness and Training', shortName: 'AT', icon: 'GraduationCap', description: 'Security awareness training', controlCount: 0 },
  { id: 'AU', name: 'Audit and Accountability', shortName: 'AU', icon: 'FileSearch', description: 'Audit events and accountability', controlCount: 0 },
  { id: 'CA', name: 'Assessment, Authorization, and Monitoring', shortName: 'CA', icon: 'ClipboardCheck', description: 'Security assessments', controlCount: 0 },
  { id: 'CM', name: 'Configuration Management', shortName: 'CM', icon: 'Settings', description: 'Baseline configurations', controlCount: 0 },
  { id: 'CP', name: 'Contingency Planning', shortName: 'CP', icon: 'LifeBuoy', description: 'Contingency plan development', controlCount: 0 },
  { id: 'IA', name: 'Identification and Authentication', shortName: 'IA', icon: 'Fingerprint', description: 'User identification and authentication', controlCount: 0 },
  { id: 'IR', name: 'Incident Response', shortName: 'IR', icon: 'AlertTriangle', description: 'Incident response capabilities', controlCount: 0 },
  { id: 'MA', name: 'Maintenance', shortName: 'MA', icon: 'Wrench', description: 'System maintenance', controlCount: 0 },
  { id: 'MP', name: 'Media Protection', shortName: 'MP', icon: 'HardDrive', description: 'Media access and protection', controlCount: 0 },
  { id: 'PE', name: 'Physical and Environmental Protection', shortName: 'PE', icon: 'Building2', description: 'Physical access controls', controlCount: 0 },
  { id: 'PL', name: 'Planning', shortName: 'PL', icon: 'Map', description: 'Security planning', controlCount: 0 },
  { id: 'PS', name: 'Personnel Security', shortName: 'PS', icon: 'Users', description: 'Personnel screening', controlCount: 0 },
  { id: 'RA', name: 'Risk Assessment', shortName: 'RA', icon: 'BarChart3', description: 'Risk assessment processes', controlCount: 0 },
  { id: 'SA', name: 'System and Services Acquisition', shortName: 'SA', icon: 'ShoppingCart', description: 'System development lifecycle', controlCount: 0 },
  { id: 'SC', name: 'System and Communications Protection', shortName: 'SC', icon: 'Network', description: 'Communications protection', controlCount: 0 },
  { id: 'SI', name: 'System and Information Integrity', shortName: 'SI', icon: 'Shield', description: 'Flaw remediation', controlCount: 0 },
  { id: 'SR', name: 'Supply Chain Risk Management', shortName: 'SR', icon: 'Truck', description: 'Supply chain security', controlCount: 0 },
];

export const STATUS_CONFIG: Record<AssessmentStatus, { label: string; color: string; bgColor: string }> = {
  not_assessed: { label: 'Not Assessed', color: '#64748b', bgColor: 'rgba(100, 116, 139, 0.15)' },
  compliant: { label: 'Satisfies', color: '#00ff88', bgColor: 'rgba(0, 255, 136, 0.15)' },
  non_compliant: { label: 'Other Than Satisfies', color: '#ff4757', bgColor: 'rgba(255, 71, 87, 0.15)' },
  partially_compliant: { label: 'Partially Satisfies', color: '#ffaa00', bgColor: 'rgba(255, 170, 0, 0.15)' },
  not_applicable: { label: 'Not Applicable', color: '#a855f7', bgColor: 'rgba(168, 85, 247, 0.15)' },
};

export const RISK_LEVELS: Record<RiskLevel, { label: string; color: string }> = {
  '': { label: 'Not Set', color: '#64748b' },
  low: { label: 'Low', color: '#00ff88' },
  moderate: { label: 'Moderate', color: '#ffaa00' },
  high: { label: 'High', color: '#ff4757' },
};

// Helper to create default QA assessment
export function createDefaultQAAssessment(): QAAssessment {
  return {
    examineStatus: 'not_assessed',
    examineNotes: '',
    examineEvidence: [],
    examineDate: null,
    examineAssessor: '',
    interviewStatus: 'not_assessed',
    interviewNotes: '',
    interviewPersonnel: '',
    interviewDate: null,
    interviewAssessor: '',
    testStatus: 'not_assessed',
    testNotes: '',
    testEvidence: [],
    testDate: null,
    testAssessor: '',
  };
}

// Helper to create default control assessment
export function createDefaultControlAssessment(controlId: string): ControlAssessment {
  return {
    controlId,
    status: 'not_assessed',
    notes: '',
    evidence: [],
    assessor: '',
    assessedDate: null,
    qa: createDefaultQAAssessment(),
    identifiedRisk: '',
    likelihoodLevel: '',
    impactLevel: '',
    riskExposureLevel: '',
    recommendation: '',
    poamRequired: false,
    poamDueDate: null,
    poamNotes: '',
  };
}
