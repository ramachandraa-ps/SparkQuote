import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export default function Reports() {
  return (
    <Layout
      title="Reports & Analytics"
      subtitle="Business intelligence and insights"
      actions={
        <Button>
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      }
    >
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h3 className="text-lg font-medium mb-2">Reports & Analytics</h3>
          <p className="text-muted-foreground">Advanced reporting features coming soon...</p>
        </div>
      </div>
    </Layout>
  );
}
