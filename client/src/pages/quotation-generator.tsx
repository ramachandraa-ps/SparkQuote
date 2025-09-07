import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { QuotationForm } from "@/components/quotation-form";
import { QuotationPreview } from "@/components/quotation-preview";
import { CompanySettingsModal } from "@/components/company-settings-modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { generatePDF } from "@/lib/pdf-generator";
import { Download, Settings } from "lucide-react";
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

export default function QuotationGenerator() {
  const [quotationData, setQuotationData] = useState<QuotationData>({
    projectType: 'mobile',
    budget: 0,
    projectName: '',
    projectDescription: '',
    clientName: '',
    clientCompany: '',
    clientEmail: '',
    clientPhone: '',
    clientAddress: ''
  });
  
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const { toast } = useToast();

  const { data: companySettings, isLoading: isCompanyLoading } = useQuery<CompanySettings>({
    queryKey: ['/api/company-settings'],
  });

  const handleDownloadPDF = async () => {
    if (!companySettings) {
      toast({
        title: "Error",
        description: "Company settings not loaded",
        variant: "destructive",
      });
      return;
    }

    if (!quotationData.projectName || !quotationData.clientName || quotationData.budget <= 0) {
      toast({
        title: "Incomplete Information",
        description: "Please fill in project name, client name, and budget before generating PDF",
        variant: "destructive",
      });
      return;
    }

    try {
      await generatePDF(quotationData, companySettings);
      toast({
        title: "Success",
        description: "Quotation PDF generated successfully!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate PDF",
        variant: "destructive",
      });
    }
  };

  if (isCompanyLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-muted/20">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold" data-testid="page-title">Quotation Generator</h2>
              <p className="text-muted-foreground">Create professional quotations for mobile & web app projects</p>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => setIsCompanyModalOpen(true)}
                data-testid="button-company-settings"
              >
                <Settings className="mr-2 h-4 w-4" />
                Company Settings
              </Button>
              <Button
                onClick={handleDownloadPDF}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
                data-testid="button-download-pdf"
              >
                <Download className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <QuotationForm 
                data={quotationData}
                onChange={setQuotationData}
              />
            </div>
            
            <QuotationPreview 
              data={quotationData}
              companySettings={companySettings}
            />
          </div>
        </main>
      </div>

      <CompanySettingsModal
        isOpen={isCompanyModalOpen}
        onClose={() => setIsCompanyModalOpen(false)}
        companySettings={companySettings}
      />
    </div>
  );
}
