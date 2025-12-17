import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { Framework } from '../types';
import { motion } from 'motion/react';
import { Shield, Building2, Server, FileText, User, ArrowRight, CheckCircle2 } from 'lucide-react';
import styles from './Setup.module.css';

export default function Setup() {
  const navigate = useNavigate();
  const { dispatch } = useAssessment();
  const [formData, setFormData] = useState({
    name: '',
    organizationName: '',
    systemName: '',
    contractNumber: '',
    cageCode: '',
    assessorName: '',
    framework: 'cmmc' as Framework,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch({ type: 'CREATE_NEW_ASSESSMENT', payload: formData });
    navigate('/');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className={styles.setup}>
      <div className={styles.background}>
        <div className={styles.grid}></div>
        <div className={styles.glow}></div>
      </div>

      <motion.div 
        className={styles.container}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className={styles.header}>
          <motion.div 
            className={styles.logo}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Shield size={48} />
          </motion.div>
          <h1>Security Assessment Platform</h1>
          <p>Multi-Framework Compliance Assessment Tool</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <h2>New Assessment Setup</h2>

          {/* Framework Selection */}
          <div className={styles.frameworkSection}>
            <label>Select Framework</label>
            <div className={styles.frameworkOptions}>
              <motion.button
                type="button"
                className={`${styles.frameworkBtn} ${formData.framework === 'cmmc' ? styles.selected : ''}`}
                onClick={() => setFormData((prev) => ({ ...prev, framework: 'cmmc' }))}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {formData.framework === 'cmmc' && <CheckCircle2 size={20} />}
                <div>
                  <span className={styles.frameworkName}>CMMC 2.0</span>
                  <span className={styles.frameworkDesc}>Level 2 • NIST 800-171</span>
                  <span className={styles.frameworkStats}>110 Controls • 14 Domains</span>
                </div>
              </motion.button>

              <motion.button
                type="button"
                className={`${styles.frameworkBtn} ${formData.framework === 'fedramp' ? styles.selected : ''}`}
                onClick={() => setFormData((prev) => ({ ...prev, framework: 'fedramp' }))}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {formData.framework === 'fedramp' && <CheckCircle2 size={20} />}
                <div>
                  <span className={styles.frameworkName}>FedRAMP Rev5</span>
                  <span className={styles.frameworkDesc}>Moderate Baseline</span>
                  <span className={styles.frameworkStats}>323 Controls • 18 Families</span>
                </div>
              </motion.button>
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label htmlFor="name">
              <FileText size={18} />
              Assessment Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="e.g., FY2024 Annual Security Assessment"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="organizationName">
                <Building2 size={18} />
                Organization Name
              </label>
              <input
                type="text"
                id="organizationName"
                name="organizationName"
                placeholder="Your Organization"
                value={formData.organizationName}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="systemName">
                <Server size={18} />
                System Name
              </label>
              <input
                type="text"
                id="systemName"
                name="systemName"
                placeholder="Information System Name"
                value={formData.systemName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="contractNumber">
                Contract Number
              </label>
              <input
                type="text"
                id="contractNumber"
                name="contractNumber"
                placeholder="Contract #"
                value={formData.contractNumber}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="cageCode">
                CAGE Code
              </label>
              <input
                type="text"
                id="cageCode"
                name="cageCode"
                placeholder="5-character code"
                value={formData.cageCode}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="assessorName">
              <User size={18} />
              Lead Assessor Name
            </label>
            <input
              type="text"
              id="assessorName"
              name="assessorName"
              placeholder="Your Name"
              value={formData.assessorName}
              onChange={handleChange}
              required
            />
          </div>

          <motion.button 
            type="submit" 
            className={styles.submitBtn}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Start Assessment
            <ArrowRight size={20} />
          </motion.button>
        </form>

        <div className={styles.footer}>
          <p>Assessment data is stored locally in your browser</p>
        </div>
      </motion.div>
    </div>
  );
}
