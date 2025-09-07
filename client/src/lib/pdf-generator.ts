import type { CompanySettings } from "@shared/schema";
import { getBudgetAllocation } from "./quotation-presets";

interface QuotationData {
  projectType: 'mobile' | 'web' | 'both';
  budget: number;
  projectName: string;
  projectDescription: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress: string;
}

export async function generatePDF(data: QuotationData, companySettings: CompanySettings): Promise<void> {
  const budgetAllocation = getBudgetAllocation(data.projectType, data.budget);
  const quotationDate = new Date().toLocaleDateString('en-IN');
  const quotationNumber = `QT-${String(companySettings.quotationCounter).padStart(4, '0')}`;
  
  const projectTypeDisplay = {
    mobile: 'Mobile Application',
    web: 'Web Application',
    both: 'Mobile + Web Application'
  };

  // Create HTML content for PDF
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Quotation ${quotationNumber}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { 
          font-family: 'Inter', Arial, sans-serif; 
          line-height: 1.4; 
          color: #333;
          padding: 20px;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 3px solid #2563eb;
        }
        .logo-section {
          display: flex;
          align-items: flex-start;
        }
        .logo {
          width: 50px;
          height: 50px;
          background: #2563eb;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 15px;
          font-size: 24px;
          color: white;
        }
        .company-info h1 {
          font-size: 24px;
          color: #2563eb;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .company-info .tagline {
          font-size: 12px;
          color: #666;
          margin-bottom: 15px;
        }
        .contact-info {
          font-size: 12px;
          color: #666;
        }
        .quotation-info {
          text-align: right;
        }
        .quotation-info h2 {
          font-size: 32px;
          font-weight: bold;
          color: #333;
          margin-bottom: 10px;
        }
        .quotation-details {
          font-size: 12px;
          color: #666;
        }
        .section {
          margin-bottom: 25px;
        }
        .section-title {
          font-size: 18px;
          font-weight: 600;
          color: #333;
          margin-bottom: 15px;
          padding-bottom: 8px;
          border-bottom: 1px solid #e5e7eb;
        }
        .bill-to {
          background: #f9fafb;
          padding: 15px;
          border-radius: 8px;
        }
        .project-details {
          background: #eff6ff;
          padding: 15px;
          border-radius: 8px;
        }
        .project-name {
          font-size: 18px;
          font-weight: 600;
          color: #1e40af;
          margin-bottom: 8px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
        }
        th, td {
          border: 1px solid #d1d5db;
          padding: 12px;
          text-align: left;
          font-size: 12px;
        }
        th {
          background: #f3f4f6;
          font-weight: 600;
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .total-row {
          background: #2563eb;
          color: white;
          font-weight: bold;
        }
        .features-list {
          list-style-type: disc;
          margin-left: 15px;
        }
        .features-list li {
          margin-bottom: 2px;
        }
        .timeline-terms {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 25px;
        }
        .timeline, .payment-terms {
          padding: 15px;
          border-radius: 8px;
          font-size: 12px;
        }
        .timeline {
          background: #f0fdf4;
        }
        .payment-terms {
          background: #fff7ed;
        }
        .footer {
          border-top: 2px solid #e5e7eb;
          padding-top: 20px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .terms-conditions {
          font-size: 12px;
        }
        .signature-section {
          text-align: right;
        }
        .signature-line {
          border-top: 1px solid #666;
          margin-top: 40px;
          padding-top: 8px;
          width: 200px;
          margin-left: auto;
        }
        @media print {
          body { padding: 0; }
          .header { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <!-- Header -->
      <div class="header">
        <div class="logo-section">
          <div class="logo">⚡</div>
          <div class="company-info">
            <h1>${companySettings.name}</h1>
            <div class="tagline">Professional Software Solutions</div>
            <div class="contact-info">
              <div>📍 ${companySettings.address}</div>
              <div>📞 ${companySettings.phone}</div>
              <div>✉️ ${companySettings.email}</div>
              ${companySettings.website ? `<div>🌐 ${companySettings.website}</div>` : ''}
            </div>
          </div>
        </div>
        <div class="quotation-info">
          <h2>QUOTATION</h2>
          <div class="quotation-details">
            <div><strong>Quote #:</strong> ${quotationNumber}</div>
            <div><strong>Date:</strong> ${quotationDate}</div>
          </div>
        </div>
      </div>

      <!-- Bill To -->
      <div class="section">
        <h3 class="section-title">Bill To:</h3>
        <div class="bill-to">
          <div style="font-weight: 600; font-size: 16px; margin-bottom: 5px;">${data.clientName}</div>
          ${data.clientCompany ? `<div>${data.clientCompany}</div>` : ''}
          ${data.clientAddress ? `<div>${data.clientAddress}</div>` : ''}
          ${data.clientEmail ? `<div>${data.clientEmail}</div>` : ''}
          ${data.clientPhone ? `<div>${data.clientPhone}</div>` : ''}
        </div>
      </div>

      <!-- Project Details -->
      <div class="section">
        <h3 class="section-title">Project Details:</h3>
        <div class="project-details">
          <div class="project-name">${data.projectName}</div>
          ${data.projectDescription ? `<div style="margin-bottom: 8px;">${data.projectDescription}</div>` : ''}
          <div><strong>Project Type:</strong> ${projectTypeDisplay[data.projectType]}</div>
        </div>
      </div>

      <!-- Services Breakdown -->
      <div class="section">
        <h3 class="section-title">Services & Pricing Breakdown:</h3>
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Features Included</th>
              <th class="text-center">%</th>
              <th class="text-right">Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(budgetAllocation).map(([category, details]) => `
              <tr>
                <td style="font-weight: 500;">${category}</td>
                <td>
                  <ul class="features-list">
                    ${details.features.map(feature => `<li>${feature}</li>`).join('')}
                  </ul>
                </td>
                <td class="text-center">${details.percentage}%</td>
                <td class="text-right" style="font-weight: 500;">₹${details.amount.toLocaleString('en-IN')}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr class="total-row">
              <td colspan="3" class="text-right" style="font-size: 14px;">Total Project Cost:</td>
              <td class="text-right" style="font-size: 16px; font-weight: bold;">₹${data.budget.toLocaleString('en-IN')}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Timeline & Terms -->
      <div class="timeline-terms">
        <div class="timeline">
          <h4 style="font-weight: 600; margin-bottom: 10px;">Project Timeline:</h4>
          <ul style="margin-left: 15px;">
            <li><strong>Planning & Design:</strong> 1-2 weeks</li>
            <li><strong>Development:</strong> 4-8 weeks</li>
            <li><strong>Testing & Review:</strong> 1-2 weeks</li>
            <li><strong>Deployment:</strong> 1 week</li>
          </ul>
          <div style="margin-top: 10px; font-weight: 600; color: #059669;">Total Duration: 7-13 weeks</div>
        </div>
        <div class="payment-terms">
          <h4 style="font-weight: 600; margin-bottom: 10px;">Payment Terms:</h4>
          <ul style="margin-left: 15px;">
            <li><strong>Advance Payment:</strong> 40% on project start</li>
            <li><strong>Milestone Payment:</strong> 40% on development completion</li>
            <li><strong>Final Payment:</strong> 20% on project delivery</li>
          </ul>
          <div style="margin-top: 10px; color: #ea580c;">Payment methods: Bank Transfer, UPI, Cheque</div>
        </div>
      </div>

      <!-- Footer -->
      <div class="footer">
        <div class="terms-conditions">
          <h4 style="font-weight: 600; margin-bottom: 8px;">Terms & Conditions:</h4>
          <ul style="margin-left: 15px;">
            <li>This quotation is valid for 30 days</li>
            <li>Additional features may incur extra charges</li>
            <li>Source code will be provided upon full payment</li>
            <li>3 months free support included</li>
          </ul>
        </div>
        <div class="signature-section">
          <div style="margin-bottom: 15px; font-size: 12px;">
            <div>For any queries, contact us:</div>
            <div style="font-weight: 600;">${companySettings.email}</div>
            <div style="font-weight: 600;">${companySettings.phone}</div>
          </div>
          <div>
            <div style="font-size: 12px; color: #666;">Authorized Signature</div>
            <div class="signature-line">
              <div style="font-size: 12px; font-weight: 500;">${companySettings.name}</div>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  // Create a new window for PDF generation
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Unable to open print window');
  }

  printWindow.document.write(htmlContent);
  printWindow.document.close();
  printWindow.focus();

  // Wait for content to load, then print
  setTimeout(() => {
    printWindow.print();
  }, 1000);
}
