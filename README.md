# Security Assessment Platform

A comprehensive, multi-framework security assessment tool for CMMC 2.0 and FedRAMP Rev5 Moderate compliance assessments.

## Features

### Multi-Framework Support
- **CMMC 2.0 Level 2** - 110 controls based on NIST SP 800-171
- **FedRAMP Rev5 Moderate** - 323 controls based on NIST SP 800-53

### QA Assessment Section
Each control includes a comprehensive QA section with three assessment methods:
- **Examine** - Review documentation, policies, and system configurations
- **Interview** - Discuss with personnel responsible for implementation
- **Test** - Verify technical implementation through testing

Each method tracks:
- Assessment status (Satisfies, Other Than Satisfies, Partially Satisfies, N/A)
- Date assessed
- Assessor name
- Notes and observations
- Evidence/artifacts

### Risk Assessment
- Identified risk documentation
- Likelihood level (Low, Moderate, High)
- Impact level (Low, Moderate, High)
- Automatic risk exposure calculation
- Recommendations for mitigation

### POA&M Tracking
- Track remediation efforts for non-compliant controls
- Due date management
- Overdue alerts
- Remediation plan documentation

### Reporting & Export
- Export to CSV (spreadsheet format with full QA details)
- Export to JSON (complete data backup)
- Print-friendly summary reports
- Control family breakdown statistics

### Dashboard
- Overall assessment progress
- SPRS score calculation (CMMC)
- Status breakdown by control family
- Visual progress indicators

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/ryangmsi/assessment-platform.git

# Navigate to project directory
cd assessment-platform

# Install dependencies
npm install

# Start development server
npm run dev
```

### Building for Production

```bash
npm run build
```

## Technology Stack

- **React 18** with TypeScript
- **Vite** for build tooling
- **React Router** for navigation
- **Motion** (Framer Motion) for animations
- **Lucide React** for icons

## Data Storage

Assessment data is stored locally in the browser's localStorage. This ensures:
- Data privacy - no data leaves your machine
- Offline capability
- Persistent sessions

## Frameworks Data

### CMMC 2.0
- 110 security requirements
- 14 control families (AC, AT, AU, CA, CM, IA, IR, MA, MP, PE, PS, RA, SC, SI)
- SPRS score calculation
- DoD value and deficiency deductions

### FedRAMP Rev5 Moderate
- 323 security controls
- 18 control families (AC, AT, AU, CA, CM, CP, IA, IR, MA, MP, PE, PL, PS, RA, SA, SC, SI, SR)
- Assessment procedures with Examine/Interview/Test methods

## License

MIT License - See LICENSE file for details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

