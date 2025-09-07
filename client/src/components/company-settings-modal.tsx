import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Building } from "lucide-react";
import type { CompanySettings, InsertCompanySettings } from "@shared/schema";

interface CompanySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  companySettings?: CompanySettings;
}

export function CompanySettingsModal({ isOpen, onClose, companySettings }: CompanySettingsModalProps) {
  const [formData, setFormData] = useState<InsertCompanySettings>({
    name: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    logoUrl: "",
    quotationCounter: 1,
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (companySettings) {
      setFormData({
        name: companySettings.name,
        address: companySettings.address,
        phone: companySettings.phone,
        email: companySettings.email,
        website: companySettings.website || "",
        logoUrl: companySettings.logoUrl || "",
        quotationCounter: companySettings.quotationCounter,
      });
    }
  }, [companySettings]);

  const updateMutation = useMutation({
    mutationFn: async (data: InsertCompanySettings) => {
      const response = await apiRequest("PUT", "/api/company-settings", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/company-settings'] });
      toast({
        title: "Success",
        description: "Company settings updated successfully!",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update company settings",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  const handleChange = (field: keyof InsertCompanySettings, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Building className="text-primary mr-2" />
            Company Settings
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
              data-testid="input-company-name"
            />
          </div>
          
          <div>
            <Label htmlFor="companyAddress">Address</Label>
            <Textarea
              id="companyAddress"
              rows={3}
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              required
              data-testid="textarea-company-address"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="companyPhone">Phone</Label>
              <Input
                id="companyPhone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                required
                data-testid="input-company-phone"
              />
            </div>
            <div>
              <Label htmlFor="companyEmail">Email</Label>
              <Input
                id="companyEmail"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                required
                data-testid="input-company-email"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="companyWebsite">Website</Label>
            <Input
              id="companyWebsite"
              type="url"
              value={formData.website}
              onChange={(e) => handleChange('website', e.target.value)}
              data-testid="input-company-website"
            />
          </div>
          
          <div>
            <Label htmlFor="companyLogo">Logo URL</Label>
            <Input
              id="companyLogo"
              type="url"
              value={formData.logoUrl}
              onChange={(e) => handleChange('logoUrl', e.target.value)}
              placeholder="https://example.com/logo.png"
              data-testid="input-company-logo"
            />
          </div>
          
          <div>
            <Label htmlFor="quotationCounter">Next Quotation Number</Label>
            <Input
              id="quotationCounter"
              type="number"
              min="0"
              value={formData.quotationCounter}
              onChange={(e) => handleChange('quotationCounter', parseInt(e.target.value) || 1)}
              required
              data-testid="input-quotation-counter"
            />
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateMutation.isPending}
              data-testid="button-save"
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
