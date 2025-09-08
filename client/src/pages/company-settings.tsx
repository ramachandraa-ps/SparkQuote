import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";

export default function CompanySettings() {
  return (
    <Layout
      title="Company Settings"
      subtitle="Configure your company information and branding"
      actions={
        <Button>
          <Save className="mr-2 h-4 w-4" />
          Save Settings
        </Button>
      }
    >
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h3 className="text-lg font-medium mb-2">Company Settings</h3>
          <p className="text-muted-foreground">Enhanced company settings with image upload coming soon...</p>
        </div>
      </div>
    </Layout>
  );
}
