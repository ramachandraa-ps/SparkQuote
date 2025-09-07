import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChartGantt, UserCheck } from "lucide-react";
import { getBudgetAllocation } from "@/lib/quotation-presets";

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

interface QuotationFormProps {
  data: QuotationData;
  onChange: (data: QuotationData) => void;
}

export function QuotationForm({ data, onChange }: QuotationFormProps) {
  const handleChange = (field: keyof QuotationData, value: string | number) => {
    onChange({
      ...data,
      [field]: value
    });
  };

  const budgetAllocation = getBudgetAllocation(data.projectType, data.budget);

  return (
    <>
      {/* Project Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ChartGantt className="text-primary mr-2 h-5 w-5" />
            Project Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="projectType">Project Type</Label>
            <Select 
              value={data.projectType} 
              onValueChange={(value: 'mobile' | 'web' | 'both') => handleChange('projectType', value)}
            >
              <SelectTrigger data-testid="select-project-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mobile">Mobile App</SelectItem>
                <SelectItem value="web">Web Application</SelectItem>
                <SelectItem value="both">Mobile + Web App</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="budget">Estimated Budget (INR)</Label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-muted-foreground">₹</span>
              <Input
                id="budget"
                type="number"
                placeholder="50000"
                value={data.budget || ''}
                onChange={(e) => handleChange('budget', parseInt(e.target.value) || 0)}
                className="pl-8"
                data-testid="input-budget"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="projectName">Project Name</Label>
            <Input
              id="projectName"
              placeholder="Enter project name"
              value={data.projectName}
              onChange={(e) => handleChange('projectName', e.target.value)}
              data-testid="input-project-name"
            />
          </div>
          
          <div>
            <Label htmlFor="projectDescription">Description</Label>
            <Textarea
              id="projectDescription"
              rows={3}
              placeholder="Brief project description"
              value={data.projectDescription}
              onChange={(e) => handleChange('projectDescription', e.target.value)}
              data-testid="textarea-project-description"
            />
          </div>
        </CardContent>
      </Card>

      {/* Client Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserCheck className="text-primary mr-2 h-5 w-5" />
            Client Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="clientName">Client Name</Label>
            <Input
              id="clientName"
              placeholder="Enter client name"
              value={data.clientName}
              onChange={(e) => handleChange('clientName', e.target.value)}
              data-testid="input-client-name"
            />
          </div>
          
          <div>
            <Label htmlFor="clientCompany">Company</Label>
            <Input
              id="clientCompany"
              placeholder="Enter company name"
              value={data.clientCompany}
              onChange={(e) => handleChange('clientCompany', e.target.value)}
              data-testid="input-client-company"
            />
          </div>
          
          <div>
            <Label htmlFor="clientEmail">Email</Label>
            <Input
              id="clientEmail"
              type="email"
              placeholder="client@company.com"
              value={data.clientEmail}
              onChange={(e) => handleChange('clientEmail', e.target.value)}
              data-testid="input-client-email"
            />
          </div>
          
          <div>
            <Label htmlFor="clientPhone">Phone</Label>
            <Input
              id="clientPhone"
              type="tel"
              placeholder="+91 9876543210"
              value={data.clientPhone}
              onChange={(e) => handleChange('clientPhone', e.target.value)}
              data-testid="input-client-phone"
            />
          </div>
          
          <div>
            <Label htmlFor="clientAddress">Address</Label>
            <Textarea
              id="clientAddress"
              rows={2}
              placeholder="Client address"
              value={data.clientAddress}
              onChange={(e) => handleChange('clientAddress', e.target.value)}
              data-testid="textarea-client-address"
            />
          </div>
        </CardContent>
      </Card>

      {/* Budget Allocation */}
      {data.budget > 0 && (
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <ChartGantt className="text-primary mr-2 h-5 w-5" />
              Budget Allocation & Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {Object.entries(budgetAllocation).map(([category, details]) => (
                <div key={category} className="border border-border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium">{category}</h4>
                    <div className="text-right">
                      <span className="text-lg font-semibold text-primary" data-testid={`amount-${category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
                        ₹{details.amount.toLocaleString('en-IN')}
                      </span>
                      <span className="text-sm text-muted-foreground ml-2">({details.percentage}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2 mb-2">
                    <div 
                      className="bg-primary h-2 rounded-full" 
                      style={{ width: `${details.percentage}%` }}
                    />
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {details.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <span className="w-2 h-2 bg-accent rounded-full mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              
              <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                <div className="flex justify-between items-center">
                  <h4 className="text-lg font-semibold">Total Project Budget</h4>
                  <span className="text-2xl font-bold text-primary" data-testid="total-budget">
                    ₹{data.budget.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
