import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { 
  Assessment, 
  ControlAssessment, 
  AssessmentStatus, 
  CMMCData, 
  FedRAMPData,
  Framework,
  createDefaultControlAssessment,
  CMMC_CONTROL_FAMILIES,
  FEDRAMP_CONTROL_FAMILIES,
} from '../types';
import cmmcData from '../data/cmmc_data.json';
import fedrampData from '../data/fedramp_data.json';

interface AssessmentState {
  currentAssessment: Assessment | null;
  cmmcData: CMMCData;
  fedrampData: FedRAMPData;
  isLoading: boolean;
}

type AssessmentAction =
  | { type: 'SET_ASSESSMENT'; payload: Assessment }
  | { type: 'UPDATE_CONTROL_ASSESSMENT'; payload: { controlId: string; assessment: Partial<ControlAssessment> } }
  | { type: 'CREATE_NEW_ASSESSMENT'; payload: Partial<Assessment> & { framework: Framework } }
  | { type: 'LOAD_ASSESSMENT'; payload: Assessment }
  | { type: 'SET_LOADING'; payload: boolean };

const initialState: AssessmentState = {
  currentAssessment: null,
  cmmcData: cmmcData as CMMCData,
  fedrampData: fedrampData as FedRAMPData,
  isLoading: true,
};

function createInitialControlAssessments(
  framework: Framework,
  cmmcControls: CMMCData['controls'],
  fedrampControls: FedRAMPData['controls']
): Record<string, ControlAssessment> {
  const assessments: Record<string, ControlAssessment> = {};
  
  if (framework === 'cmmc') {
    cmmcControls.forEach((control) => {
      assessments[control.cmmc_id] = createDefaultControlAssessment(control.cmmc_id);
    });
  } else {
    fedrampControls.forEach((control) => {
      assessments[control.control_id] = createDefaultControlAssessment(control.control_id);
    });
  }
  
  return assessments;
}

function assessmentReducer(state: AssessmentState, action: AssessmentAction): AssessmentState {
  switch (action.type) {
    case 'SET_ASSESSMENT':
      return { ...state, currentAssessment: action.payload };
    
    case 'UPDATE_CONTROL_ASSESSMENT': {
      if (!state.currentAssessment) return state;
      const { controlId, assessment } = action.payload;
      const existingAssessment = state.currentAssessment.controlAssessments[controlId] || 
        createDefaultControlAssessment(controlId);
      
      // Deep merge for QA section
      const mergedQA = assessment.qa 
        ? { ...existingAssessment.qa, ...assessment.qa }
        : existingAssessment.qa;
      
      const updatedAssessment: Assessment = {
        ...state.currentAssessment,
        updatedAt: new Date().toISOString(),
        controlAssessments: {
          ...state.currentAssessment.controlAssessments,
          [controlId]: {
            ...existingAssessment,
            ...assessment,
            qa: mergedQA,
            assessedDate: assessment.status && assessment.status !== 'not_assessed' 
              ? new Date().toISOString() 
              : existingAssessment.assessedDate,
          },
        },
      };
      
      localStorage.setItem('cmmc_assessment', JSON.stringify(updatedAssessment));
      return { ...state, currentAssessment: updatedAssessment };
    }
    
    case 'CREATE_NEW_ASSESSMENT': {
      const newAssessment: Assessment = {
        id: crypto.randomUUID(),
        name: action.payload.name || 'New Assessment',
        organizationName: action.payload.organizationName || '',
        systemName: action.payload.systemName || '',
        contractNumber: action.payload.contractNumber || '',
        cageCode: action.payload.cageCode || '',
        assessorName: action.payload.assessorName || '',
        framework: action.payload.framework,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        controlAssessments: createInitialControlAssessments(
          action.payload.framework,
          state.cmmcData.controls,
          state.fedrampData.controls
        ),
      };
      
      localStorage.setItem('cmmc_assessment', JSON.stringify(newAssessment));
      return { ...state, currentAssessment: newAssessment };
    }
    
    case 'LOAD_ASSESSMENT':
      return { ...state, currentAssessment: action.payload, isLoading: false };
    
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    default:
      return state;
  }
}

interface AssessmentContextType {
  state: AssessmentState;
  dispatch: React.Dispatch<AssessmentAction>;
  getControlsByFamily: (familyPrefix: string) => { id: string; name: string; description: string }[];
  getControlFamilies: () => typeof CMMC_CONTROL_FAMILIES;
  getAssessmentStats: () => {
    total: number;
    assessed: number;
    compliant: number;
    nonCompliant: number;
    partiallyCompliant: number;
    notApplicable: number;
    sprsScore: number;
    percentComplete: number;
  };
  getFamilyStats: (familyPrefix: string) => {
    total: number;
    compliant: number;
    nonCompliant: number;
    partiallyCompliant: number;
    notAssessed: number;
  };
  getControlDetails: (controlId: string) => {
    id: string;
    name: string;
    description: string;
    guidance: string;
    procedures: { objective: string; method: string }[];
  } | null;
}

const AssessmentContext = createContext<AssessmentContextType | null>(null);

export function AssessmentProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(assessmentReducer, initialState);

  useEffect(() => {
    const saved = localStorage.getItem('cmmc_assessment');
    if (saved) {
      try {
        const assessment = JSON.parse(saved) as Assessment;
        // Migrate old assessments without QA section
        if (assessment.controlAssessments) {
          Object.keys(assessment.controlAssessments).forEach(key => {
            if (!assessment.controlAssessments[key].qa) {
              assessment.controlAssessments[key].qa = {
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
          });
        }
        dispatch({ type: 'LOAD_ASSESSMENT', payload: assessment });
      } catch {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    } else {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const getControlFamilies = () => {
    const framework = state.currentAssessment?.framework || 'cmmc';
    return framework === 'cmmc' ? CMMC_CONTROL_FAMILIES : FEDRAMP_CONTROL_FAMILIES;
  };

  const getControlsByFamily = (familyPrefix: string) => {
    const framework = state.currentAssessment?.framework || 'cmmc';
    
    if (framework === 'cmmc') {
      return state.cmmcData.controls
        .filter((control) => control.cmmc_id.startsWith(familyPrefix + '.'))
        .map((control) => ({
          id: control.cmmc_id,
          name: control.nist_id,
          description: control.control,
        }));
    } else {
      return state.fedrampData.controls
        .filter((control) => control.family === familyPrefix)
        .map((control) => ({
          id: control.control_id,
          name: control.control_id,
          description: control.control_name,
        }));
    }
  };

  const getControlDetails = (controlId: string) => {
    const framework = state.currentAssessment?.framework || 'cmmc';
    
    if (framework === 'cmmc') {
      const control = state.cmmcData.controls.find((c) => c.cmmc_id === controlId);
      if (!control) return null;
      
      // Get procedures from the main procedures list
      const procedures = state.cmmcData.procedures
        .filter((p) => p.identifier.startsWith(control.nist_id))
        .map((p) => ({
          objective: p.objective,
          method: `Examine: ${p.examine || 'N/A'}\nInterview: ${p.interview || 'N/A'}\nTest: ${p.test || 'N/A'}`,
        }));
      
      return {
        id: control.cmmc_id,
        name: control.nist_id,
        description: control.control,
        guidance: control.cmmc_guidance || control.nist_guidance,
        procedures,
      };
    } else {
      const control = state.fedrampData.controls.find((c) => c.control_id === controlId);
      if (!control) return null;
      
      const procedures = state.fedrampData.procedures
        .filter((p) => p.control_id === controlId)
        .map((p) => ({
          objective: p.assessment_objective,
          method: p.test_method,
        }));
      
      return {
        id: control.control_id,
        name: control.control_id,
        description: control.control_name,
        guidance: '',
        procedures,
      };
    }
  };

  const getAssessmentStats = () => {
    const framework = state.currentAssessment?.framework || 'cmmc';
    const controls = framework === 'cmmc' 
      ? state.cmmcData.controls 
      : state.fedrampData.controls;
    const assessments = state.currentAssessment?.controlAssessments || {};
    
    let compliant = 0;
    let nonCompliant = 0;
    let partiallyCompliant = 0;
    let notApplicable = 0;
    let sprsDeduction = 0;

    controls.forEach((control) => {
      const controlId = framework === 'cmmc' 
        ? (control as typeof state.cmmcData.controls[0]).cmmc_id 
        : (control as typeof state.fedrampData.controls[0]).control_id;
      const assessment = assessments[controlId];
      
      if (assessment) {
        switch (assessment.status) {
          case 'compliant':
            compliant++;
            break;
          case 'non_compliant':
            nonCompliant++;
            if (framework === 'cmmc') {
              const cmmcControl = control as typeof state.cmmcData.controls[0];
              sprsDeduction += Math.abs(cmmcControl.deficiency_deduction);
            }
            break;
          case 'partially_compliant':
            partiallyCompliant++;
            if (framework === 'cmmc') {
              const cmmcControl = control as typeof state.cmmcData.controls[0];
              sprsDeduction += Math.abs(cmmcControl.deficiency_deduction) * 0.5;
            }
            break;
          case 'not_applicable':
            notApplicable++;
            break;
        }
      }
    });

    const assessed = compliant + nonCompliant + partiallyCompliant + notApplicable;
    const sprsScore = Math.max(110 - sprsDeduction, -203);

    return {
      total: controls.length,
      assessed,
      compliant,
      nonCompliant,
      partiallyCompliant,
      notApplicable,
      sprsScore: Math.round(sprsScore),
      percentComplete: controls.length > 0 ? Math.round((assessed / controls.length) * 100) : 0,
    };
  };

  const getFamilyStats = (familyPrefix: string) => {
    const controls = getControlsByFamily(familyPrefix);
    const assessments = state.currentAssessment?.controlAssessments || {};
    
    let compliant = 0;
    let nonCompliant = 0;
    let partiallyCompliant = 0;
    let notAssessed = 0;

    controls.forEach((control) => {
      const assessment = assessments[control.id];
      if (!assessment || assessment.status === 'not_assessed') {
        notAssessed++;
      } else {
        switch (assessment.status) {
          case 'compliant':
            compliant++;
            break;
          case 'non_compliant':
            nonCompliant++;
            break;
          case 'partially_compliant':
            partiallyCompliant++;
            break;
        }
      }
    });

    return {
      total: controls.length,
      compliant,
      nonCompliant,
      partiallyCompliant,
      notAssessed,
    };
  };

  return (
    <AssessmentContext.Provider value={{ 
      state, 
      dispatch, 
      getControlsByFamily, 
      getControlFamilies,
      getAssessmentStats, 
      getFamilyStats,
      getControlDetails 
    }}>
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment() {
  const context = useContext(AssessmentContext);
  if (!context) {
    throw new Error('useAssessment must be used within an AssessmentProvider');
  }
  return context;
}
