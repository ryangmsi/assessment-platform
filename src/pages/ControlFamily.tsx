import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { motion } from 'motion/react';
import { STATUS_CONFIG, AssessmentStatus, CMMC_CONTROL_FAMILIES, FEDRAMP_CONTROL_FAMILIES } from '../types';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { useState } from 'react';
import styles from './ControlFamily.module.css';

export default function ControlFamily() {
  const { familyId } = useParams<{ familyId: string }>();
  const { state, getControlsByFamily, getFamilyStats } = useAssessment();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<AssessmentStatus | 'all'>('all');

  if (!familyId) return null;

  const controls = getControlsByFamily(familyId);
  const stats = getFamilyStats(familyId);
  
  const controlFamilies = state.currentAssessment?.framework === 'cmmc' 
    ? CMMC_CONTROL_FAMILIES 
    : FEDRAMP_CONTROL_FAMILIES;
  const familyInfo = controlFamilies.find(f => f.id === familyId);
  const familyName = familyInfo?.name || familyId;

  const filteredControls = controls.filter((control) => {
    if (filter === 'all') return true;
    const assessment = state.currentAssessment?.controlAssessments[control.id];
    return assessment?.status === filter || (!assessment && filter === 'not_assessed');
  });

  const getStatusIcon = (status: AssessmentStatus) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle2 size={18} />;
      case 'non_compliant':
        return <XCircle size={18} />;
      case 'partially_compliant':
        return <AlertCircle size={18} />;
      default:
        return <Clock size={18} />;
    }
  };

  return (
    <div className={styles.page}>
      <motion.div 
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <button className={styles.backBtn} onClick={() => navigate('/')}>
          <ArrowLeft size={20} />
          <span>Dashboard</span>
        </button>

        <div className={styles.titleSection}>
          <div className={styles.familyBadge}>{familyId}</div>
          <h1>{familyName}</h1>
          <p>{controls.length} security requirements</p>
        </div>
      </motion.div>

      <motion.div 
        className={styles.statsBar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <div className={`${styles.stat} ${styles.compliant}`}>
          <CheckCircle2 size={18} />
          <span>{stats.compliant} Satisfies</span>
        </div>
        <div className={`${styles.stat} ${styles.nonCompliant}`}>
          <XCircle size={18} />
          <span>{stats.nonCompliant} Other Than Satisfies</span>
        </div>
        <div className={`${styles.stat} ${styles.partial}`}>
          <AlertCircle size={18} />
          <span>{stats.partiallyCompliant} Partial</span>
        </div>
        <div className={`${styles.stat} ${styles.pending}`}>
          <Clock size={18} />
          <span>{stats.notAssessed} Pending</span>
        </div>
      </motion.div>

      <motion.div 
        className={styles.filterBar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <Filter size={18} />
        <span>Filter:</span>
        <div className={styles.filterOptions}>
          <button 
            className={filter === 'all' ? styles.active : ''} 
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={filter === 'not_assessed' ? styles.active : ''} 
            onClick={() => setFilter('not_assessed')}
          >
            Not Assessed
          </button>
          <button 
            className={filter === 'compliant' ? styles.active : ''} 
            onClick={() => setFilter('compliant')}
          >
            Satisfies
          </button>
          <button 
            className={filter === 'non_compliant' ? styles.active : ''} 
            onClick={() => setFilter('non_compliant')}
          >
            Other Than Satisfies
          </button>
          <button 
            className={filter === 'partially_compliant' ? styles.active : ''} 
            onClick={() => setFilter('partially_compliant')}
          >
            Partial
          </button>
        </div>
      </motion.div>

      <div className={styles.controlsList}>
        {filteredControls.map((control, index) => {
          const assessment = state.currentAssessment?.controlAssessments[control.id];
          const status = assessment?.status || 'not_assessed';
          const statusConfig = STATUS_CONFIG[status];

          return (
            <motion.div
              key={control.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.03 }}
            >
              <Link
                to={`/control/${encodeURIComponent(control.id)}`}
                className={styles.controlCard}
              >
                <div 
                  className={styles.statusIndicator}
                  style={{ backgroundColor: statusConfig.color }}
                />
                <div className={styles.controlInfo}>
                  <div className={styles.controlId}>
                    <span className={styles.cmmcId}>{control.id}</span>
                    {control.name !== control.id && (
                      <span className={styles.nistId}>{control.name}</span>
                    )}
                  </div>
                  <h3 className={styles.controlTitle}>{control.description}</h3>
                </div>
                <div 
                  className={styles.statusBadge}
                  style={{ 
                    backgroundColor: statusConfig.bgColor,
                    color: statusConfig.color 
                  }}
                >
                  {getStatusIcon(status)}
                  <span>{statusConfig.label}</span>
                </div>
                <ChevronRight className={styles.chevron} size={20} />
              </Link>
            </motion.div>
          );
        })}
      </div>

      {filteredControls.length === 0 && (
        <div className={styles.emptyState}>
          <p>No controls match the selected filter</p>
        </div>
      )}
    </div>
  );
}
