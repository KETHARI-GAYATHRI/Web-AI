import { useParams, Link } from "wouter";
import { format } from "date-fns";
import { ArrowLeft, Download, Mail, MapPin, Phone, Briefcase, GraduationCap, Sparkles, CheckCircle, XCircle, FileText, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useGetCandidate, useShortlistCandidate, useRejectCandidate } from "@workspace/api-client-react";
import { MOCK_CANDIDATE_DETAIL } from "@/lib/mock-data";

export default function CandidatePage() {
  const params = useParams();
  const id = parseInt(params.id || "1", 10);
  const { toast } = useToast();

  const { data: apiCandidate, isLoading } = useGetCandidate(id, { query: { retry: false } });
  const shortlistMutation = useShortlistCandidate();
  const rejectMutation = useRejectCandidate();

  const candidate = apiCandidate || MOCK_CANDIDATE_DETAIL;

  const handleShortlist = async () => {
    try {
      await shortlistMutation.mutateAsync({ id });
      toast({ title: "Shortlisted", description: `${candidate.candidateName} added to shortlist.`, className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch {
      toast({ title: "Demo Mode", description: "Action simulated successfully.", variant: "default" });
    }
  };

  const handleReject = async () => {
    try {
      await rejectMutation.mutateAsync({ id });
      toast({ title: "Rejected", description: `${candidate.candidateName} marked as rejected.`, variant: "destructive" });
    } catch {
      toast({ title: "Demo Mode", description: "Action simulated successfully.", variant: "default" });
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-600 bg-emerald-100 border-emerald-200";
    if (score >= 75) return "text-blue-600 bg-blue-100 border-blue-200";
    if (score >= 60) return "text-amber-600 bg-amber-100 border-amber-200";
    return "text-slate-600 bg-slate-100 border-slate-200";
  };

  if (isLoading && !apiCandidate) {
    return <div className="h-full flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      {/* Top Nav & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Link href="/search" className="text-muted-foreground hover:text-foreground flex items-center gap-2 transition-colors font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Search
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="rounded-xl shadow-sm bg-white" onClick={() => toast({ title: "Downloading PDF", description: "Your download will begin shortly." })}>
            <FileDown className="w-4 h-4 mr-2" /> Download Original
          </Button>
          <Button onClick={handleReject} variant="outline" className="rounded-xl shadow-sm text-destructive hover:bg-destructive hover:text-destructive-foreground border-destructive/30 hover:border-destructive transition-colors">
            <XCircle className="w-4 h-4 mr-2" /> Reject
          </Button>
          <Button onClick={handleShortlist} className="rounded-xl shadow-md bg-success hover:bg-success/90 text-success-foreground border-0 transition-transform hover:-translate-y-0.5">
            <CheckCircle className="w-4 h-4 mr-2" /> Shortlist Candidate
          </Button>
        </div>
      </div>

      {/* Hero Header Card */}
      <Card className="border-0 shadow-lg bg-white overflow-hidden rounded-2xl glass-panel relative">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <FileText className="w-64 h-64" />
        </div>
        <CardContent className="p-8 sm:p-10 flex flex-col md:flex-row gap-8 relative z-10">
          <div className="flex-1 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-display font-bold text-foreground">{candidate.candidateName}</h1>
                  {candidate.status === 'shortlisted' && <Badge className="bg-success text-white">Shortlisted</Badge>}
                </div>
                <div className="flex flex-wrap gap-4 text-muted-foreground mt-3">
                  <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> {candidate.email}</span>
                  <span className="flex items-center gap-1.5"><Phone className="w-4 h-4" /> {candidate.phone}</span>
                  <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {candidate.location}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-4 border-t border-border/50">
              <div className="flex items-center gap-2 bg-muted/30 px-4 py-2 rounded-xl">
                <Briefcase className="w-5 h-5 text-primary" />
                <span className="font-semibold text-foreground">{candidate.experienceYears} Years Exp.</span>
              </div>
              <div className="flex items-center gap-2 bg-muted/30 px-4 py-2 rounded-xl">
                <GraduationCap className="w-5 h-5 text-primary" />
                <span className="font-semibold text-foreground">{candidate.education?.split('-')[0]}</span>
              </div>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${getScoreColor(candidate.relevanceScore || 0)}`}>
                <Sparkles className="w-5 h-5" />
                <span className="font-bold">{candidate.relevanceScore}% AI Match</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="insights" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-flex p-1 bg-muted/50 rounded-xl mb-6">
          <TabsTrigger value="insights" className="rounded-lg font-medium px-6 py-2.5">AI Insights</TabsTrigger>
          <TabsTrigger value="resume" className="rounded-lg font-medium px-6 py-2.5">Extracted Resume</TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left Column: Summary & Questions */}
            <div className="md:col-span-2 space-y-6">
              <Card className="border border-border/50 shadow-sm rounded-xl">
                <CardHeader className="bg-primary/5 pb-4 border-b border-border/50">
                  <CardTitle className="font-display flex items-center gap-2 text-primary">
                    <Sparkles className="w-5 h-5" /> Executive Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <p className="text-foreground/90 leading-relaxed text-lg">
                    {candidate.aiSummary}
                  </p>
                </CardContent>
              </Card>

              <Card className="border border-border/50 shadow-sm rounded-xl">
                <CardHeader>
                  <CardTitle className="font-display flex items-center gap-2">
                    Suggested Interview Questions
                  </CardTitle>
                  <CardDescription>Generated based on candidate's specific background</CardDescription>
                </CardHeader>
                <CardContent className="px-6 pb-6">
                  <ul className="space-y-4">
                    {candidate.interviewQuestions?.map((q, idx) => (
                      <li key={idx} className="flex gap-4 items-start bg-muted/20 p-4 rounded-xl">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                          {idx + 1}
                        </span>
                        <span className="text-foreground font-medium mt-0.5">{q}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Skills */}
            <div className="md:col-span-1 space-y-6">
              <Card className="border border-border/50 shadow-sm rounded-xl h-full">
                <CardHeader>
                  <CardTitle className="font-display">Extracted Skills</CardTitle>
                </CardHeader>
                <CardContent className="px-6 pb-6">
                  <div className="flex flex-wrap gap-2">
                    {candidate.skills?.map(skill => (
                      <Badge key={skill} variant="secondary" className="px-3 py-1.5 text-sm bg-secondary/60 hover:bg-secondary text-secondary-foreground font-medium rounded-lg">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="resume">
          <Card className="border border-border/50 shadow-sm rounded-xl">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-muted/20 pb-4">
              <div>
                <CardTitle className="font-display">Extracted Text</CardTitle>
                <CardDescription>Raw text parsed from {candidate.fileName || 'document'}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-8 font-mono text-sm leading-relaxed overflow-x-auto whitespace-pre-wrap rounded-b-xl border-t border-border/10 text-foreground/80">
                {candidate.parsedText || "No text could be extracted."}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
