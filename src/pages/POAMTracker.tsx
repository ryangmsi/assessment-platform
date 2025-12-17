import { useAssessment } from '../context/AssessmentContext';
import { motion } from 'motion/react';
import { STATUS_CONFIG } from '../types';
import {
  FileWarning,
  Calendar,
  AlertCircle,
  Clock,
  CheckCircle2,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import styles from './POAMTracker.module.css';

export default function POAMTracker() {
  const { state, getControlsByFamily, getControlFamilies } = useAssessment();
  const [sortBy, setSortBy] = useState<'dueDate' | 'control'>('dueDate');
  const [showOnlyActive, setShowOnlyActive] = useState(true);

  const controlFamilies = getControlFamilies();
  
  // Get all controls from all families
  const allControls = controlFamilies.flatMap(family => 
    getControlsByFamily(family.id).map(control => ({
      ...control,
      family: family.id
    }))
  );

  const poamItems = allControls
    .map((control) => {
      const assessment = state.currentAssessment?.controlAssessments[control.id];
      if (!assessment) return null;
      if (assessment.status !== 'non_compliant' && assessment.status !== 'partially_compliant') return null;
      
      return {
        control,
        assessment,
        dueDate: assessment.poamDueDate ? new Date(assessment.poamDueDate) : null,
        isOverdue: assessment.poamDueDate ? new Date(assessment.poamDueDate) < new Date() : false,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .filter((item) => !showOnlyActive || item.assessment.poamRequired)
    .sort((a, b) => {
      if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.getTime() - b.dueDate.getTime();
      }
      return a.control.id.localeCompare(b.control.id);
    });

  const overdueCount = poamItems.filter((item) => item.isOverdue).length;
  const upcomingCount = poamItems.filter((item) => !item.isOverdue && item.dueDate).length;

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
            <FileWarning size={28} />
          </div>
          <div>
            <h1>Plan of Action & Milestones</h1>
            <p>Track remediation efforts for non-compliant controls</p>
          </div>
        </div>
      </motion.header>

      <motion.div 
        className={styles.statsBar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <div className={`${styles.stat} ${styles.total}`}>
          <AlertCircle size={20} />
          <div>
            <span className={styles.statValue}>{poamItems.length}</span>
            <span className={styles.statLabel}>Total Items</span>
          </div>
        </div>
        <div className={`${styles.stat} ${styles.overdue}`}>
          <Clock size={20} />
          <div>
            <span className={styles.statValue}>{overdueCount}</span>
            <span className={styles.statLabel}>Overdue</span>
          </div>
        </div>
        <div className={`${styles.stat} ${styles.upcoming}`}>
          <Calendar size={20} />
          <div>
            <span className={styles.statValue}>{upcomingCount}</span>
            <span className={styles.statLabel}>Scheduled</span>
          </div>
        </div>
      </motion.div>

      <motion.div 
        className={styles.filterBar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <div className={styles.filterGroup}>
          <Filter size={18} />
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={showOnlyActive}
              onChange={(e) => setShowOnlyActive(e.target.checked)}
            />
            <span>Show only active POA&M items</span>
          </label>
        </div>
        <div className={styles.sortGroup}>
          <span>Sort by:</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'dueDate' | 'control')}>
            <option value="dueDate">Due Date</option>
            <option value="control">Control ID</option>
          </select>
        </div>
      </motion.div>

      {poamItems.length === 0 ? (
        <motion.div 
          className={styles.emptyState}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <CheckCircle2 size={64} />
          <h2>No POA&M Items</h2>
          <p>
            {showOnlyActive 
              ? 'No active POA&M items found. Non-compliant controls without POA&M tracking enabled are not shown.'
              : 'All controls are either compliant or not yet assessed.'}
          </p>
        </motion.div>
      ) : (
        <div className={styles.poamList}>
          {poamItems.map((item, index) => {
            const statusConfig = STATUS_CONFIG[item.assessment.status];
            
            return (
              <motion.div
                key={item.control.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 + index * 0.03 }}
              >
                <Link
                  to={`/control/${encodeURIComponent(item.control.id)}`}
                  className={`${styles.poamCard} ${item.isOverdue ? styles.overdue : ''}`}
                >
                  <div className={styles.poamHeader}>
                    <div className={styles.controlId}>{item.control.id}</div>
                    <div 
                      className={styles.statusBadge}
                      style={{ 
                        backgroundColor: statusConfig.bgColor,
                        color: statusConfig.color 
                      }}
                    >
                      {statusConfig.label}
                    </div>
                  </div>
                  
                  <h3>{item.control.description}</h3>
                  
                  <div className={styles.poamMeta}>
                    {item.dueDate && (
                      <div className={`${styles.dueDate} ${item.isOverdue ? styles.overdue : ''}`}>
                        <Calendar size={16} />
                        <span>
                          {item.isOverdue ? 'Overdue: ' : 'Due: '}
                          {item.dueDate.toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {!item.dueDate && item.assessment.poamRequired && (
                      <div className={styles.noDueDate}>
                        <AlertCircle size={16} />
                        <span>No due date set</span>
                      </div>
                    )}
                    {item.assessment.riskExposureLevel && (
                      <span className={styles.riskLevel}>
                        Risk: {item.assessment.riskExposureLevel}
                      </span>
                    )}
                  </div>
                  
                  {item.assessment.poamNotes && (
                    <div className={styles.poamNotes}>
                      <strong>Remediation Plan:</strong>
                      <p>{item.assessment.poamNotes}</p>
                    </div>
                  )}
                  
                  <ChevronRight className={styles.chevron} size={20} />
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
