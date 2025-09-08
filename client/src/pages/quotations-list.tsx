import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Eye, Edit, Download, Copy } from "lucide-react";
import { useState } from "react";

interface Quotation {
  id: string;
  quotationNumber: string;
  projectName: string;
  clientName: string;
  clientCompany?: string;
  budget: number;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  createdAt: string;
  projectType: 'mobile' | 'web' | 'both';
}

const statusColors = {
  draft: 'bg-gray-100 text-gray-800',
  sent: 'bg-blue-100 text-blue-800', 
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800'
};

export default function QuotationsList() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [projectTypeFilter, setProjectTypeFilter] = useState<string>("all");

  const { data: quotations = [], isLoading } = useQuery({
    queryKey: ['/api/quotations'],
  });

  // Filter quotations based on search and filters
  const filteredQuotations = quotations.filter((quotation: Quotation) => {
    const matchesSearch = 
      quotation.projectName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.quotationNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || quotation.status === statusFilter;
    const matchesProjectType = projectTypeFilter === "all" || quotation.projectType === projectTypeFilter;
    
    return matchesSearch && matchesStatus && matchesProjectType;
  });

  const handleView = (id: string) => {
    // TODO: Implement view quotation modal or page
    console.log('View quotation:', id);
  };

  const handleEdit = (id: string) => {
    navigate(`/quotations/edit/${id}`);
  };

  const handleDownload = (quotation: Quotation) => {
    // TODO: Implement PDF download
    console.log('Download quotation:', quotation.id);
  };

  const handleDuplicate = (quotation: Quotation) => {
    // TODO: Implement quotation duplication
    console.log('Duplicate quotation:', quotation.id);
  };

  if (isLoading) {
    return (
      <Layout title="Quotations" subtitle="Manage your quotations">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title="Quotations" 
      subtitle={`${filteredQuotations.length} quotation${filteredQuotations.length !== 1 ? 's' : ''} found`}
      actions={
        <Button onClick={() => navigate('/quotations/create')}>
          <Plus className="mr-2 h-4 w-4" />
          Create New Quotation
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search quotations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <Select value={projectTypeFilter} onValueChange={setProjectTypeFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Project Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="mobile">Mobile App</SelectItem>
                  <SelectItem value="web">Web App</SelectItem>
                  <SelectItem value="both">Mobile & Web</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Quotations List */}
        {filteredQuotations.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="text-center">
                <h3 className="text-lg font-medium mb-2">No quotations found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm || statusFilter !== "all" || projectTypeFilter !== "all" 
                    ? "Try adjusting your filters or search term."
                    : "Get started by creating your first quotation."
                  }
                </p>
                <Button onClick={() => navigate('/quotations/create')}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create New Quotation
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredQuotations.map((quotation: Quotation) => (
              <Card key={quotation.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">
                          {quotation.projectName || 'Untitled Project'}
                        </h3>
                        <Badge className={statusColors[quotation.status]}>
                          {quotation.status.charAt(0).toUpperCase() + quotation.status.slice(1)}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">Quotation #:</span>
                          <div>{quotation.quotationNumber}</div>
                        </div>
                        <div>
                          <span className="font-medium">Client:</span>
                          <div>{quotation.clientName}</div>
                          {quotation.clientCompany && (
                            <div className="text-xs">{quotation.clientCompany}</div>
                          )}
                        </div>
                        <div>
                          <span className="font-medium">Budget:</span>
                          <div className="font-semibold text-foreground">₹{quotation.budget.toLocaleString()}</div>
                        </div>
                        <div>
                          <span className="font-medium">Created:</span>
                          <div>{new Date(quotation.createdAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleView(quotation.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(quotation.id)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDownload(quotation)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDuplicate(quotation)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
