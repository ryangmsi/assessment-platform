import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { useEffect } from 'react';
import {
  LayoutDashboard,
  Shield,
  FileWarning,
  FileText,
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
  LifeBuoy,
  Map,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import styles from './Layout.module.css';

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

export default function Layout() {
  const { state, getControlFamilies, getFamilyStats } = useAssessment();
  const navigate = useNavigate();

  useEffect(() => {
    if (!state.isLoading && !state.currentAssessment) {
      navigate('/setup');
    }
  }, [state.isLoading, state.currentAssessment, navigate]);

  if (state.isLoading) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingContent}>
          <Shield className={styles.loadingIcon} size={64} />
          <h1>Assessment Platform</h1>
          <div className={styles.loadingBar}>
            <div className={styles.loadingProgress}></div>
          </div>
          <p>Initializing assessment framework...</p>
        </div>
      </div>
    );
  }

  if (!state.currentAssessment) {
    return null;
  }

  const controlFamilies = getControlFamilies();
  const frameworkLabel = state.currentAssessment.framework === 'cmmc' ? 'CMMC 2.0' : 'FedRAMP Rev5';

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <Shield className={styles.logoIcon} />
          <div className={styles.logoText}>
            <span className={styles.logoTitle}>Assessment</span>
            <span className={styles.logoSubtitle}>Platform</span>
          </div>
        </div>

        <div className={styles.frameworkBadge}>
          {frameworkLabel}
        </div>

        <nav className={styles.nav}>
          <div className={styles.navSection}>
            <NavLink
              to="/"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`
              }
              end
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </NavLink>
          </div>

          <div className={styles.navSection}>
            <div className={styles.navSectionTitle}>Control Families</div>
            {controlFamilies.map((family) => {
              const Icon = familyIcons[family.id] || Shield;
              const stats = getFamilyStats(family.id);
              const progress = stats.total > 0 
                ? Math.round(((stats.compliant + stats.nonCompliant + stats.partiallyCompliant) / stats.total) * 100)
                : 0;

              return (
                <NavLink
                  key={family.id}
                  to={`/family/${family.id}`}
                  className={({ isActive }) =>
                    `${styles.navLink} ${styles.familyLink} ${isActive ? styles.active : ''}`
                  }
                >
                  <Icon size={18} />
                  <span className={styles.familyName}>{family.name}</span>
                  <span className={styles.familyProgress}>{progress}%</span>
                  <ChevronRight size={16} className={styles.chevron} />
                </NavLink>
              );
            })}
          </div>

          <div className={styles.navSection}>
            <div className={styles.navSectionTitle}>Management</div>
            <NavLink
              to="/poam"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`
              }
            >
              <FileWarning size={20} />
              <span>POA&M Tracker</span>
            </NavLink>
            <NavLink
              to="/reports"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`
              }
            >
              <FileText size={20} />
              <span>Reports</span>
            </NavLink>
          </div>
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.assessmentInfo}>
            <span className={styles.assessmentLabel}>Current Assessment</span>
            <span className={styles.assessmentName}>{state.currentAssessment.name}</span>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.mainContent}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
