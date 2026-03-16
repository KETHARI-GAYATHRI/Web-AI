import { useState } from "react";
import { Download, FileBarChart, PieChart as PieChartIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useExportCandidates } from "@workspace/api-client-react";
import { MOCK_SKILLS_REPORT, MOCK_EDUCATION_REPORT } from "@/lib/mock-data";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ['#1E3A8A', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'];
const EDU_COLORS = ['#047857', '#10B981', '#34D399', '#6EE7B7'];

export default function ReportsPage() {
  const { toast } = useToast();
  const [format, setFormat] = useState("csv");
  const exportMutation = useExportCandidates();

  const handleExport = async () => {
    try {
      await exportMutation.mutateAsync({ data: { format: format as "csv" | "pdf" } });
      toast({ title: "Export Started", description: `Your ${format.toUpperCase()} report is generating.` });
    } catch {
      toast({ title: "Demo Mode", description: `Simulating ${format.toUpperCase()} export.` });
    }
  };

  const skillsData = MOCK_SKILLS_REPORT.data;
  const eduData = MOCK_EDUCATION_REPORT.data;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground">Analytics & Reports</h1>
          <p className="text-muted-foreground mt-1">Deep dive into your candidate pool demographics and skills.</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-border/50">
          <Select value={format} onValueChange={setFormat}>
            <SelectTrigger className="w-32 border-0 bg-muted/50 rounded-lg">
              <SelectValue placeholder="Format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csv">CSV Excel</SelectItem>
              <SelectItem value="pdf">PDF Report</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleExport} className="rounded-lg shadow-sm font-semibold hover:-translate-y-0.5 transition-transform">
            <Download className="w-4 h-4 mr-2" /> Export Data
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Skills Report */}
        <Card className="shadow-md border-border/50">
          <CardHeader className="border-b border-border/50 bg-muted/10 pb-4">
            <div className="flex items-center gap-2">
              <FileBarChart className="w-5 h-5 text-primary" />
              <CardTitle className="font-display text-xl">Top Skills Market</CardTitle>
            </div>
            <CardDescription>Most frequently extracted skills across all uploaded resumes</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillsData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                  <YAxis dataKey="skill" type="category" axisLine={false} tickLine={false} tick={{ fill: '#374151', fontSize: 13, fontWeight: 500 }} />
                  <RechartsTooltip 
                    cursor={{ fill: '#F3F4F6' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="count" fill="#3B82F6" radius={[0, 6, 6, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Education Report */}
        <Card className="shadow-md border-border/50">
          <CardHeader className="border-b border-border/50 bg-muted/10 pb-4">
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-emerald-600" />
              <CardTitle className="font-display text-xl">Education Distribution</CardTitle>
            </div>
            <CardDescription>Highest degree attained by candidates</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={eduData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="level"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {eduData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={EDU_COLORS[index % EDU_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 600 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
