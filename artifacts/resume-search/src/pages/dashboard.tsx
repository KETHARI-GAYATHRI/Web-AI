import { useState } from "react";
import { useLocation } from "wouter";
import { Search, Users, FileText, CheckCircle2, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useGetStats } from "@workspace/api-client-react";
import { MOCK_DASHBOARD_STATS, MOCK_EXPERIENCE_REPORT } from "@/lib/mock-data";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ['#1E3A8A', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'];

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: apiStats, isLoading } = useGetStats({
    query: { retry: false }
  });

  const stats = apiStats || MOCK_DASHBOARD_STATS;
  const expData = MOCK_EXPERIENCE_REPORT.data;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const statCards = [
    { title: "Total Resumes", value: stats.totalResumes, icon: FileText, color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Processed Candidates", value: stats.totalCandidates, icon: Users, color: "text-indigo-500", bg: "bg-indigo-50" },
    { title: "Shortlisted", value: stats.shortlisted, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
    { title: "Pending Review", value: stats.pendingReview, icon: Clock, color: "text-amber-500", bg: "bg-amber-50" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground">Welcome back, HR Admin</h1>
          <p className="text-muted-foreground mt-1">Here's what's happening with your hiring pipeline today.</p>
        </div>
      </div>

      {/* Giant Search Bar */}
      <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0 shadow-lg overflow-hidden relative">
        <div className="absolute top-0 right-0 p-12 opacity-10">
          <Search className="w-48 h-48" />
        </div>
        <CardContent className="p-8 md:p-12 relative z-10">
          <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display drop-shadow-sm">Find your next great hire</h2>
          <form onSubmit={handleSearch} className="flex gap-3 max-w-3xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
              <Input 
                className="w-full h-14 pl-12 pr-4 text-lg rounded-xl bg-white text-foreground placeholder:text-muted-foreground border-0 shadow-inner focus-visible:ring-4 focus-visible:ring-primary/30"
                placeholder="E.g. 'Senior React developer with 5+ years experience'"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button size="lg" type="submit" className="h-14 px-8 rounded-xl bg-white text-primary hover:bg-white/90 shadow-md hover:-translate-y-0.5 transition-transform font-bold text-lg">
              Search
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border border-border/50 shadow-sm hover:shadow-md transition-shadow group">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${card.bg} ${card.color} group-hover:scale-110 transition-transform`}>
                  <card.icon className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">{card.title}</p>
                  <h3 className="text-3xl font-bold font-display tracking-tight text-foreground">
                    {isLoading ? "-" : card.value.toLocaleString()}
                  </h3>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display">Top Extracted Skills</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.topSkills}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="skill"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {stats.topSkills.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 600 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display">Candidate Experience Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" fill="#1E3A8A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
