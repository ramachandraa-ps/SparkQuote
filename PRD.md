# 📋 SparkQuote - Product Requirements Document (PRD)

## 🎯 **Product Overview**

SparkQuote is a comprehensive quotation management system designed for service companies to create, manage, and track professional quotations with team collaboration and analytics.

## 🔍 **Current Implementation Analysis**

### ✅ **What's Working:**
- Basic quotation form with client information
- PDF generation functionality
- User authentication (admin/sales/HR roles)
- Company settings modal
- SQLite database with proper schema
- Session management

### ❌ **What's Missing:**
1. **Navigation System** - Sidebar links don't work, only single page
2. **Dashboard** - No analytics or overview screen
3. **User Management** - No way to create/manage team members
4. **Reports Section** - No reporting functionality
5. **Quotation Management** - No list/edit/track quotations
6. **Client Management** - No client database
7. **Image Uploads** - No company logo/signature upload
8. **Proper Routing** - Single page app needs multiple screens

---

## 📱 **Application Architecture**

### **User Roles & Permissions**
1. **Admin** - Full access to all features
2. **Sales Team** - Create quotations, view own quotations, client management
3. **HR Team** - View quotations, basic reporting

### **Core Modules**

#### 1. **Dashboard (NEW)**
- **Purpose**: Admin overview of business metrics
- **Features**:
  - Total quotations created (this month/year)
  - Total revenue generated
  - Conversion rate (sent vs accepted quotations)
  - Team performance metrics
  - Recent activity feed
  - Quick action buttons

#### 2. **Quotation Management (ENHANCED)**
- **Current**: Basic form + PDF generation
- **Enhancement Needed**:
  - List all quotations with filters
  - Edit existing quotations
  - Track quotation status (draft/sent/accepted/rejected)
  - Save quotations to database
  - Send quotations via email
  - Entire Budget Allocation & Features section is editable by the user like they can play with those content's



#### 3. **User Management (NEW)**
- **Purpose**: Admin manages team members
- **Features**:
  - Add new users (sales/HR team members)
  - Assign roles and permissions
  - View user activity
  - Enable/disable user accounts
  - Reset passwords

#### 4. **Client Management (NEW)**
- **Purpose**: Centralized client database
- **Features**:
  - Add/edit client information
  - Client history and quotations
  - Client notes and follow-ups
  - Import/export client data

#### 5. **Reports & Analytics (NEW)**
- **Purpose**: Business intelligence and tracking
- **Features**:
  - Quotation reports (by date, user, status)
  - Revenue analytics
  - Team performance reports
  - Client analysis
  - Export reports to PDF/Excel

#### 6. **Company Settings (ENHANCED)**
- **Current**: Basic company information
- **Enhancement Needed**:
  - Upload company logo (for quotations)
  - Upload authorized signatory image
  - Customize quotation templates
  - Email settings for sending quotations

---

## 🎨 **User Interface Specifications**

### **Navigation Structure**
```
Sidebar Navigation:
├── 📊 Dashboard (Admin only)
├── 📄 Quotations
├── 👥 Clients  
├── 📈 Reports
├── ⚙️  Company Settings (Admin only)
├── 👤 User Management (Admin only)
└── 🚪 Logout
```

### **Screen Specifications**

#### 1. **Dashboard Screen**
```
Header: "Dashboard - Business Overview"
Cards:
- Total Quotations (number + percentage change)
- Total Revenue (amount + percentage change) 
- Conversion Rate (percentage + trend)
- Active Team Members (count)

Charts:
- Monthly quotation trends (line chart)
- Revenue by project type (pie chart)
- Team performance (bar chart)

Recent Activity:
- Latest quotations created
- Recent user activities
```

#### 2. **Quotations Screen**
```
Header: "Quotations" + "Create New" button
Table: 
- Quotation Number | Client | Project | Amount | Status | Date | Actions
Filters: Status, Date Range, Team Member, Project Type
Actions: View, Edit, Duplicate, Send, Download PDF
```

#### 3. **User Management Screen**
```
Header: "User Management" + "Add User" button  
Table:
- Name | Email | Role | Status | Last Active | Actions
Modal: Add/Edit User Form
- Email, First Name, Last Name, Role, Password
```

#### 4. **Client Management Screen**
```
Header: "Clients" + "Add Client" button
Table:
- Name | Company | Email | Phone | Last Quotation | Actions  
Modal: Add/Edit Client Form
- Name, Company, Email, Phone, Address, Notes
```

#### 5. **Reports Screen**
```
Tabs: 
- Quotation Reports
- Revenue Analytics  
- Team Performance
- Client Analysis

Each tab has filters and export options
Charts and data tables for each report type
```

#### 6. **Enhanced Company Settings**
```
Sections:
1. Company Information (existing)
2. Branding:
   - Company Logo Upload
   - Authorized Signatory Upload  
3. Quotation Settings:
   - Default terms and conditions
   - Tax settings
```

---

## 🔧 **Technical Implementation Requirements**

### **Frontend (React + TypeScript)**
1. **Routing**: Implement proper React routing for multiple screens
2. **State Management**: Use React Query for server state
3. **UI Components**: Consistent design system with shadcn/ui
4. **File Uploads**: Image upload with preview and validation
5. **Charts**: Add recharts for dashboard analytics

### **Backend (Node.js + Express)**
1. **Image Storage**: File upload handling and storage
2. **Enhanced APIs**: CRUD operations for all entities
3. **Email Integration**: Send quotations via email
4. **Report Generation**: Data aggregation for analytics

### **Database (SQLite/Turso)**
1. **File Storage**: Add file paths to company settings
2. **Quotation Tracking**: Enhanced quotation schema with status
3. **Activity Logging**: Track user activities for reports

---

## 🚀 **Implementation Priority**

### **Phase 1: Core Navigation & Structure**
1. ✅ Implement React routing
2. ✅ Create all page components
3. ✅ Fix sidebar navigation

### **Phase 2: Dashboard & Analytics**  
1. ✅ Admin dashboard with key metrics
2. ✅ Charts and data visualization
3. ✅ Activity tracking

### **Phase 3: User & Client Management**
1. ✅ User management CRUD operations
2. ✅ Client management system
3. ✅ Role-based access control

### **Phase 4: Enhanced Features**
1. ✅ Image upload functionality
2. ✅ Enhanced quotation management
3. ✅ Reports and analytics

### **Phase 5: Polish & Testing**
1. ✅ UI/UX improvements
2. ✅ End-to-end testing
3. ✅ Performance optimization

---

## 🎯 **Success Metrics**

1. **User Adoption**: Team members actively using the system
2. **Efficiency**: Reduced time to create and send quotations
3. **Visibility**: Admin has clear view of team performance
4. **Professional Output**: Branded quotations with logos/signatures
5. **Data Insights**: Regular use of reporting features

---

This PRD ensures SparkQuote becomes a complete, professional quotation management system that meets all your business requirements.
