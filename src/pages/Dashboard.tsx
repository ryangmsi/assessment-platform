import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { motion } from 'motion/react';
import {
  Shield,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  ChevronRight,
  Lock,
  GraduationCap,
  FileSearch,
  ClipboardCheck,
  Settings,
  Fingerprint,
  AlertTriangle,
  Wrench,
  HardDrive,
  Building2,
  Users,
  BarChart3,
  Network,
  ShieldCheck,
  Target,
  LifeBuoy,
  Map,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import styles from './Dashboard.module.css';

const familyIcons: Record<string, React.ElementType> = {
  AC: Lock,
  AT: GraduationCap,
  AU: FileSearch,
  CA: ClipboardCheck,
  CM: Settings,
  CP: LifeBuoy,
  IA: Fingerprint,
  IR: AlertTriangle,
  MA: Wrench,
  MP: HardDrive,
  PE: Building2,
  PL: Map,
  PS: Users,
  RA: BarChart3,
  SA: ShoppingCart,
  SC: Network,
  SI: ShieldCheck,
  SR: Truck,
};

export default function Dashboard() {
  const { state, getAssessmentStats, getFamilyStats, getControlFamilies } = useAssessment();
  const navigate = useNavigate();
  const stats = getAssessmentStats();
  const controlFamilies = getControlFamilies();
  
  const isCMMC = state.currentAssessment?.framework === 'cmmc';

  const getScoreColor = (score: number) => {
    if (score >= 100) return 'var(--accent-primary)';
    if (score >= 70) return 'var(--accent-secondary)';
    if (score >= 40) return 'var(--accent-warning)';
    return 'var(--accent-danger)';
  };

  const getScoreGrade = (score: number) => {
    if (score >= 100) return { grade: 'A', label: 'Excellent' };
    if (score >= 80) return { grade: 'B', label: 'Good' };
    if (score >= 60) return { grade: 'C', label: 'Fair' };
    if (score >= 40) return { grade: 'D', label: 'Needs Work' };
    return { grade: 'F', label: 'Critical' };
  };

  const scoreInfo = getScoreGrade(stats.sprsScore);

  return (
    <div className={styles.dashboard}>
      <motion.header 
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className={styles.headerContent}>
          <h1>Assessment Dashboard</h1>
          <p>{state.currentAssessment?.organizationName || 'Organization'} • {state.currentAssessment?.systemName || 'System'}</p>
        </div>
        <div className={styles.headerBadge}>
          <span>{isCMMC ? 'CMMC Level 2' : 'FedRAMP Moderate'}</span>
          <span className={styles.badge171}>{isCMMC ? 'NIST 800-171' : 'NIST 800-53 Rev5'}</span>
        </div>
      </motion.header>

      <div className={styles.scoreSection}>
        {isCMMC && (
          <motion.div 
            className={styles.sprsCard}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className={styles.sprsHeader}>
              <Target size={24} />
              <span>SPRS Score</span>
            </div>
            <div className={styles.sprsScore} style={{ color: getScoreColor(stats.sprsScore) }}>
              {stats.sprsScore}
            </div>
            <div className={styles.sprsRange}>
              <span>Range: -203 to 110</span>
            </div>
            <div className={styles.sprsGrade}>
              <span className={styles.gradeLabel} style={{ color: getScoreColor(stats.sprsScore) }}>
                {scoreInfo.grade}
              </span>
              <span className={styles.gradeName}>{scoreInfo.label}</span>
            </div>
            <div className={styles.sprsBar}>
              <div 
                className={styles.sprsProgress}
                style={{ 
                  width: `${Math.max(0, (stats.sprsScore + 203) / 313 * 100)}%`,
                  background: `linear-gradient(90deg, var(--accent-danger), var(--accent-warning), var(--accent-primary))`
                }}
              />
            </div>
          </motion.div>
        )}

        <motion.div 
          className={styles.progressCard}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className={styles.progressHeader}>
            <Shield size={24} />
            <span>Assessment Progress</span>
          </div>
          <div className={styles.progressCircle}>
            <svg viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="var(--bg-tertiary)"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${stats.percentComplete * 2.64} 264`}
                transform="rotate(-90 50 50)"
                style={{ filter: 'drop-shadow(0 0 8px rgba(0, 255, 136, 0.5))' }}
              />
            </svg>
            <div className={styles.progressValue}>
              <span className={styles.progressPercent}>{stats.percentComplete}%</span>
              <span className={styles.progressLabel}>Complete</span>
            </div>
          </div>
          <div className={styles.progressStats}>
            <span>{stats.assessed} of {stats.total} controls assessed</span>
          </div>
        </motion.div>

        <motion.div 
          className={styles.statsGrid}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className={`${styles.statCard} ${styles.compliant}`}>
            <CheckCircle2 size={24} />
            <div className={styles.statValue}>{stats.compliant}</div>
            <div className={styles.statLabel}>Satisfies</div>
          </div>
          <div className={`${styles.statCard} ${styles.nonCompliant}`}>
            <AlertCircle size={24} />
            <div className={styles.statValue}>{stats.nonCompliant}</div>
            <div className={styles.statLabel}>Other Than Satisfies</div>
          </div>
          <div className={`${styles.statCard} ${styles.partial}`}>
            <TrendingUp size={24} />
            <div className={styles.statValue}>{stats.partiallyCompliant}</div>
            <div className={styles.statLabel}>Partial</div>
          </div>
          <div className={`${styles.statCard} ${styles.pending}`}>
            <Clock size={24} />
            <div className={styles.statValue}>{stats.total - stats.assessed}</div>
            <div className={styles.statLabel}>Pending</div>
          </div>
        </motion.div>
      </div>

      <section className={styles.familiesSection}>
        <h2>Control Families</h2>
        <div className={styles.familiesGrid}>
          {controlFamilies.map((family, index) => {
            const Icon = familyIcons[family.id] || Shield;
            const familyStats = getFamilyStats(family.id);
            const progress = familyStats.total > 0 
              ? Math.round(((familyStats.compliant + familyStats.nonCompliant + familyStats.partiallyCompliant) / familyStats.total) * 100)
              : 0;
            const complianceRate = familyStats.total > 0 && (familyStats.compliant + familyStats.nonCompliant + familyStats.partiallyCompliant) > 0
              ? Math.round((familyStats.compliant / (familyStats.compliant + familyStats.nonCompliant + familyStats.partiallyCompliant)) * 100)
              : 0;

            return (
              <motion.div
                key={family.id}
                className={styles.familyCard}
                onClick={() => navigate(`/family/${family.id}`)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + index * 0.03 }}
                whileHover={{ scale: 1.02, y: -4 }}
              >
                <div className={styles.familyIcon}>
                  <Icon size={24} />
                </div>
                <div className={styles.familyInfo}>
                  <h3>{family.name}</h3>
                  <p>{family.description}</p>
                  <div className={styles.familyMeta}>
                    <span className={styles.familyControls}>{familyStats.total} controls</span>
                    <span className={styles.familyRate}>{complianceRate}% satisfies</span>
                  </div>
                </div>
                <div className={styles.familyProgress}>
                  <div className={styles.familyProgressBar}>
                    <div 
                      className={styles.familyProgressFill}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className={styles.familyProgressText}>{progress}%</span>
                </div>
                <ChevronRight className={styles.familyChevron} size={20} />
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
