interface PresetDetails {
  percentage: number;
  features: string[];
  amount: number;
}

interface BudgetAllocation {
  [category: string]: PresetDetails;
}

const presetConfigurations = {
  mobile: {
    low: { // Up to ₹75,000
      'User Authentication': { percentage: 15, features: ['Basic Login/Signup', 'Email Verification'] },
      'UI/UX Design': { percentage: 25, features: ['Basic Wireframes', 'Simple UI Design'] },
      'Core Features': { percentage: 35, features: ['3-4 Core Screens', 'Basic Navigation'] },
      'Backend Development': { percentage: 15, features: ['Basic API Development', 'Database Setup'] },
      'Testing & Deployment': { percentage: 10, features: ['Basic Testing', 'Play Store Submission'] }
    },
    medium: { // ₹75,001 - ₹2,00,000
      'User Authentication': { percentage: 12, features: ['Advanced Login/Signup', 'Social Authentication', 'Email Verification'] },
      'UI/UX Design': { percentage: 22, features: ['Detailed Wireframes', 'Custom UI Design', 'User Flow Analysis'] },
      'Core Features': { percentage: 30, features: ['5-8 Core Screens', 'Advanced Navigation', 'Push Notifications'] },
      'Backend Development': { percentage: 18, features: ['REST API Development', 'Database Management', 'File Storage'] },
      'Integration': { percentage: 8, features: ['Third-party Integrations', 'Payment Gateway'] },
      'Testing & Deployment': { percentage: 10, features: ['Comprehensive Testing', 'App Store Submission', 'Basic Analytics'] }
    },
    high: { // ₹2,00,001+
      'User Authentication': { percentage: 10, features: ['Multi-factor Authentication', 'Social Login', 'Role-based Access'] },
      'UI/UX Design': { percentage: 20, features: ['Advanced UI/UX', 'Responsive Design', 'Brand Guidelines'] },
      'Core Features': { percentage: 25, features: ['10+ Screens', 'Complex Navigation', 'Real-time Features'] },
      'Backend Development': { percentage: 20, features: ['Scalable API Architecture', 'Advanced Database', 'Cloud Integration'] },
      'Integration & APIs': { percentage: 10, features: ['Multiple Third-party APIs', 'Advanced Integrations'] },
      'Security & Performance': { percentage: 8, features: ['Security Audit', 'Performance Optimization'] },
      'Testing & Deployment': { percentage: 7, features: ['Automated Testing', 'CI/CD Pipeline', 'Advanced Analytics'] }
    }
  },
  web: {
    low: { // Up to ₹50,000
      'User Authentication': { percentage: 15, features: ['Basic Login System', 'User Registration'] },
      'Frontend Development': { percentage: 35, features: ['Responsive Design', '3-5 Pages', 'Basic Functionality'] },
      'Backend Development': { percentage: 25, features: ['Basic Server Setup', 'Database Integration'] },
      'Hosting & Deployment': { percentage: 15, features: ['Basic Hosting', 'Domain Setup'] },
      'Testing & Support': { percentage: 10, features: ['Basic Testing', '1 Month Support'] }
    },
    medium: { // ₹50,001 - ₹1,50,000
      'User Authentication': { percentage: 12, features: ['Advanced Authentication', 'User Roles', 'Password Recovery'] },
      'Frontend Development': { percentage: 30, features: ['Modern UI Framework', '6-10 Pages', 'Interactive Features'] },
      'Backend Development': { percentage: 25, features: ['RESTful APIs', 'Database Optimization', 'File Management'] },
      'Integration': { percentage: 10, features: ['Third-party Services', 'Payment Integration'] },
      'Security & Performance': { percentage: 8, features: ['SSL Certificate', 'Performance Optimization'] },
      'Testing & Deployment': { percentage: 10, features: ['Comprehensive Testing', 'Production Deployment'] },
      'Support & Maintenance': { percentage: 5, features: ['3 Months Support', 'Documentation'] }
    },
    high: { // ₹1,50,001+
      'User Authentication': { percentage: 8, features: ['Enterprise Authentication', 'SSO Integration', 'Advanced Security'] },
      'Frontend Development': { percentage: 25, features: ['Advanced UI/UX', '15+ Pages', 'Progressive Web App'] },
      'Backend Development': { percentage: 25, features: ['Microservices Architecture', 'Advanced APIs', 'Scalable Database'] },
      'Integration & APIs': { percentage: 12, features: ['Multiple API Integrations', 'Custom Integrations'] },
      'Security & Compliance': { percentage: 10, features: ['Security Audit', 'Compliance Setup', 'Data Protection'] },
      'Performance & Analytics': { percentage: 8, features: ['Advanced Analytics', 'Performance Monitoring'] },
      'Testing & Deployment': { percentage: 7, features: ['Automated Testing', 'CI/CD Pipeline'] },
      'Support & Maintenance': { percentage: 5, features: ['6 Months Support', 'Training'] }
    }
  },
  both: {
    low: { // Up to ₹1,25,000
      'User Authentication': { percentage: 12, features: ['Unified Login System', 'Cross-platform Auth'] },
      'Mobile App Development': { percentage: 35, features: ['Basic Mobile App', '4-6 Screens'] },
      'Web Application': { percentage: 30, features: ['Basic Web Interface', '4-6 Pages'] },
      'Backend Development': { percentage: 15, features: ['Shared API Backend', 'Database Setup'] },
      'Testing & Deployment': { percentage: 8, features: ['Basic Testing', 'Deployment Setup'] }
    },
    medium: { // ₹1,25,001 - ₹3,50,000
      'User Authentication': { percentage: 10, features: ['Advanced Cross-platform Auth', 'Social Login'] },
      'Mobile App Development': { percentage: 28, features: ['Feature-rich Mobile App', '8-12 Screens'] },
      'Web Application': { percentage: 28, features: ['Interactive Web App', '8-12 Pages'] },
      'Backend Development': { percentage: 18, features: ['Robust API Layer', 'Advanced Database'] },
      'Integration': { percentage: 8, features: ['Third-party Integrations', 'Sync Features'] },
      'Testing & Deployment': { percentage: 8, features: ['Comprehensive Testing', 'Multi-platform Deployment'] }
    },
    high: { // ₹3,50,001+
      'User Authentication': { percentage: 8, features: ['Enterprise-grade Authentication', 'Advanced Security'] },
      'Mobile App Development': { percentage: 25, features: ['Advanced Mobile App', '15+ Screens', 'Offline Support'] },
      'Web Application': { percentage: 25, features: ['Advanced Web Platform', '15+ Pages', 'Real-time Features'] },
      'Backend Development': { percentage: 20, features: ['Scalable Microservices', 'Cloud Architecture'] },
      'Integration & APIs': { percentage: 10, features: ['Complex Integrations', 'Custom APIs'] },
      'Security & Performance': { percentage: 7, features: ['Security Audit', 'Performance Optimization'] },
      'Testing & Deployment': { percentage: 5, features: ['Automated Testing', 'CI/CD Pipeline', 'Monitoring'] }
    }
  }
};

export function getBudgetAllocation(projectType: 'mobile' | 'web' | 'both', budget: number): BudgetAllocation {
  let budgetRange: 'low' | 'medium' | 'high' = 'low';
  
  if (projectType === 'mobile') {
    budgetRange = budget > 200000 ? 'high' : budget > 75000 ? 'medium' : 'low';
  } else if (projectType === 'web') {
    budgetRange = budget > 150000 ? 'high' : budget > 50000 ? 'medium' : 'low';
  } else if (projectType === 'both') {
    budgetRange = budget > 350000 ? 'high' : budget > 125000 ? 'medium' : 'low';
  }
  
  const presets = presetConfigurations[projectType][budgetRange];
  const allocation: BudgetAllocation = {};
  
  Object.entries(presets).forEach(([category, details]) => {
    allocation[category] = {
      ...details,
      amount: Math.round((details.percentage / 100) * budget)
    };
  });
  
  return allocation;
}
