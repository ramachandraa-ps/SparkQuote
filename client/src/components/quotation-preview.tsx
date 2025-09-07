import { Card } from "@/components/ui/card";
import { Zap } from "lucide-react";
import { getBudgetAllocation } from "@/lib/quotation-presets";
import type { CompanySettings } from "@shared/schema";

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

interface QuotationPreviewProps {
  data: QuotationData;
  companySettings?: CompanySettings;
}

export function QuotationPreview({ data, companySettings }: QuotationPreviewProps) {
  if (!companySettings || data.budget <= 0) {
    return (
      <Card className="p-8">
        <div className="text-center text-muted-foreground">
          {!companySettings ? "Loading company settings..." : "Enter project details and budget to see quotation preview"}
        </div>
      </Card>
    );
  }

  const budgetAllocation = getBudgetAllocation(data.projectType, data.budget);
  const quotationDate = new Date().toLocaleDateString('en-IN');
  const quotationNumber = `QT-${String(companySettings.quotationCounter).padStart(4, '0')}`;

  const projectTypeDisplay = {
    mobile: 'Mobile Application',
    web: 'Web Application',
    both: 'Mobile + Web Application'
  };

  return (
    <Card id="quotation-preview" className="quotation-content">
      <div className="p-8 bg-white text-gray-900" style={{ fontFamily: 'Inter, sans-serif' }}>
        {/* Header */}
        <div className="flex justify-between items-start mb-8 pb-6 border-b-2 border-blue-600">
          <div>
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mr-4">
                <Zap className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-blue-600" data-testid="company-name">
                  {companySettings.name}
                </h1>
                <p className="text-sm text-gray-600">Professional Software Solutions</p>
              </div>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <p data-testid="company-address">📍 {companySettings.address}</p>
              <p data-testid="company-phone">📞 {companySettings.phone}</p>
              <p data-testid="company-email">✉️ {companySettings.email}</p>
              {companySettings.website && (
                <p data-testid="company-website">🌐 {companySettings.website}</p>
              )}
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">QUOTATION</h2>
            <div className="text-sm text-gray-600">
              <p><strong>Quote #:</strong> <span data-testid="quotation-number">{quotationNumber}</span></p>
              <p><strong>Date:</strong> <span data-testid="quotation-date">{quotationDate}</span></p>
            </div>
          </div>
        </div>

        {/* Client Information */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-2">Bill To:</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-semibold text-lg" data-testid="client-name">{data.clientName || 'Client Name'}</p>
            {data.clientCompany && <p className="text-gray-700" data-testid="client-company">{data.clientCompany}</p>}
            {data.clientAddress && <p className="text-gray-600" data-testid="client-address">{data.clientAddress}</p>}
            {data.clientEmail && <p className="text-gray-600" data-testid="client-email">{data.clientEmail}</p>}
            {data.clientPhone && <p className="text-gray-600" data-testid="client-phone">{data.clientPhone}</p>}
          </div>
        </div>

        {/* Project Details */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-2">Project Details:</h3>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="font-semibold text-lg text-blue-800" data-testid="project-name">
              {data.projectName || 'Project Name'}
            </p>
            {data.projectDescription && (
              <p className="text-gray-700 mt-2" data-testid="project-description">{data.projectDescription}</p>
            )}
            <p className="text-sm text-gray-600 mt-2">
              <strong>Project Type:</strong> <span data-testid="project-type">{projectTypeDisplay[data.projectType]}</span>
            </p>
          </div>
        </div>

        {/* Services Breakdown */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-2">Services & Pricing Breakdown:</h3>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-4 py-3 text-left font-semibold">Service</th>
                <th className="border border-gray-300 px-4 py-3 text-left font-semibold">Features Included</th>
                <th className="border border-gray-300 px-4 py-3 text-center font-semibold">%</th>
                <th className="border border-gray-300 px-4 py-3 text-right font-semibold">Amount (INR)</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(budgetAllocation).map(([category, details]) => (
                <tr key={category}>
                  <td className="border border-gray-300 px-4 py-3 font-medium">{category}</td>
                  <td className="border border-gray-300 px-4 py-3 text-sm">
                    <ul className="list-disc list-inside space-y-1">
                      {details.features.map((feature, index) => (
                        <li key={index}>{feature}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="border border-gray-300 px-4 py-3 text-center">{details.percentage}%</td>
                  <td className="border border-gray-300 px-4 py-3 text-right font-medium">
                    ₹{details.amount.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-blue-600 text-white">
                <td colSpan={3} className="border border-blue-600 px-4 py-4 text-right font-bold text-lg">
                  Total Project Cost:
                </td>
                <td className="border border-blue-600 px-4 py-4 text-right font-bold text-xl" data-testid="total-cost">
                  ₹{data.budget.toLocaleString('en-IN')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Timeline & Terms */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Project Timeline:</h3>
            <div className="bg-green-50 p-4 rounded-lg text-sm">
              <ul className="space-y-2">
                <li><strong>Planning & Design:</strong> 1-2 weeks</li>
                <li><strong>Development:</strong> 4-8 weeks</li>
                <li><strong>Testing & Review:</strong> 1-2 weeks</li>
                <li><strong>Deployment:</strong> 1 week</li>
              </ul>
              <p className="mt-3 font-medium text-green-800">Total Duration: 7-13 weeks</p>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Payment Terms:</h3>
            <div className="bg-orange-50 p-4 rounded-lg text-sm">
              <ul className="space-y-2">
                <li><strong>Advance Payment:</strong> 40% on project start</li>
                <li><strong>Milestone Payment:</strong> 40% on development completion</li>
                <li><strong>Final Payment:</strong> 20% on project delivery</li>
              </ul>
              <p className="mt-3 text-orange-800">Payment methods: Bank Transfer, UPI, Cheque</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t-2 border-gray-200 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-semibold mb-2">Terms & Conditions:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• This quotation is valid for 30 days</li>
                <li>• Additional features may incur extra charges</li>
                <li>• Source code will be provided upon full payment</li>
                <li>• 3 months free support included</li>
              </ul>
            </div>
            <div className="text-right">
              <div className="mb-4">
                <p className="text-sm text-gray-600">For any queries, contact us:</p>
                <p className="font-semibold">{companySettings.email}</p>
                <p className="font-semibold">{companySettings.phone}</p>
              </div>
              <div className="mt-8">
                <p className="text-sm text-gray-600">Authorized Signature</p>
                <div className="border-t border-gray-400 mt-8 pt-2 w-48 ml-auto">
                  <p className="text-sm font-medium">{companySettings.name}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
