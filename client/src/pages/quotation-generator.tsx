import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { QuotationForm } from "@/components/quotation-form";
import { QuotationPreview } from "@/components/quotation-preview";
import { CompanySettingsModal } from "@/components/company-settings-modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { generatePDF } from "@/lib/pdf-generator";
import { Download, Settings, Save, FileText } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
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
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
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
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const { data: companySettings, isLoading: isCompanyLoading } = useQuery<CompanySettings>({
    queryKey: ['/api/company-settings'],
  });

  // Save quotation mutation
  const saveQuotationMutation = useMutation({
    mutationFn: async (quotationData: QuotationData) => {
      const endpoint = id ? `/api/quotations/${id}` : '/api/quotations';
      const method = id ? 'PUT' : 'POST';
      
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectType: quotationData.projectType,
          budget: quotationData.budget,
          projectName: quotationData.projectName,
          projectDescription: quotationData.projectDescription,
          clientName: quotationData.clientName,
          clientCompany: quotationData.clientCompany,
          clientEmail: quotationData.clientEmail,
          clientPhone: quotationData.clientPhone,
          clientAddress: quotationData.clientAddress,
          budgetAllocation: JSON.stringify(quotationData.budgetAllocation || {}),
          status: 'draft'
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to save quotation');
      }
      
      return response.json();
    },
    onMutate: () => {
      setSaveStatus('saving');
    },
    onSuccess: (savedQuotation) => {
      setSaveStatus('saved');
      queryClient.invalidateQueries({ queryKey: ['/api/quotations'] });
      toast({
        title: "Success",
        description: id ? "Quotation updated successfully" : "Quotation saved successfully",
      });
      
      // Navigate to quotations list after successful save
      setTimeout(() => {
        navigate('/quotations');
      }, 1500);
    },
    onError: (error) => {
      setSaveStatus('error');
      toast({
        title: "Error",
        description: "Failed to save quotation",
        variant: "destructive",
      });
    },
  });

  const handleSaveQuotation = async () => {
    if (!quotationData.projectName || !quotationData.clientName || quotationData.budget <= 0) {
      toast({
        title: "Incomplete Information",
        description: "Please fill in project name, client name, and budget before saving",
        variant: "destructive",
      });
      return;
    }

    saveQuotationMutation.mutate(quotationData);
  };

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
    <>
      <Layout
        title="Quotation Generator"
        subtitle="Create professional quotations for mobile & web app projects"
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setIsCompanyModalOpen(true)}
              data-testid="button-company-settings"
            >
              <Settings className="mr-2 h-4 w-4" />
              Company Settings
            </Button>
            <Button
              variant="outline"
              onClick={handleSaveQuotation}
              disabled={saveQuotationMutation.isPending}
              data-testid="button-save-quotation"
            >
              {saveQuotationMutation.isPending ? (
                <>
                  <FileText className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {saveStatus === 'saved' ? 'Saved!' : 'Save Quotation'}
                </>
              )}
            </Button>
            <Button
              onClick={handleDownloadPDF}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
              data-testid="button-download-pdf"
            >
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          </>
        }
      >
        <div className="space-y-6">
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
      </Layout>

      <CompanySettingsModal
        isOpen={isCompanyModalOpen}
        onClose={() => setIsCompanyModalOpen(false)}
        companySettings={companySettings}
      />
    </>
  );
}
