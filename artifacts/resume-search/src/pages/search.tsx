import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Search as SearchIcon, Filter, Briefcase, GraduationCap, MapPin, SlidersHorizontal, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { useSearchCandidates } from "@workspace/api-client-react";
import { MOCK_SEARCH_RESULTS } from "@/lib/mock-data";
import { Link } from "wouter";

export default function SearchPage() {
  // Use query param for initial search if navigated from dashboard
  const searchParams = new URLSearchParams(window.location.search);
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [expRange, setExpRange] = useState([0, 15]);
  
  const searchMutation = useSearchCandidates();
  
  // Auto search on mount if query param exists
  useEffect(() => {
    if (initialQuery) {
      handleSearch(new Event('submit') as any);
    } else {
      // Fetch default results
      searchMutation.mutate({ data: { query: "" } });
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchMutation.mutate({ 
      data: { 
        query,
        minExperience: expRange[0],
        maxExperience: expRange[1]
      } 
    });
  };

  const isPending = searchMutation.isPending;
  const results = searchMutation.data || MOCK_SEARCH_RESULTS; // Fallback to mock on error/empty
  const candidates = results.candidates;

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-500";
    if (score >= 75) return "text-blue-500";
    if (score >= 60) return "text-amber-500";
    return "text-muted-foreground";
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return "bg-emerald-500";
    if (score >= 75) return "bg-blue-500";
    if (score >= 60) return "bg-amber-500";
    return "bg-muted-foreground";
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold font-display text-foreground">Candidate Search</h1>
        <p className="text-muted-foreground mt-1">Search via natural language, skills, or job descriptions.</p>
      </div>

      <Card className="border-0 shadow-md bg-card overflow-hidden rounded-2xl glass-panel">
        <form onSubmit={handleSearch} className="flex p-2">
          <div className="relative flex-1 flex items-center">
            <SearchIcon className="absolute left-4 w-6 h-6 text-primary" />
            <Input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Paste a job description or enter keywords..."
              className="w-full h-14 pl-14 text-lg border-0 shadow-none focus-visible:ring-0 rounded-xl"
            />
          </div>
          <Separator orientation="vertical" className="h-10 mx-2 self-center" />
          <Button type="submit" size="lg" className="h-14 px-8 rounded-xl font-bold shadow-md shadow-primary/20 hover:shadow-lg transition-all" disabled={isPending}>
            {isPending ? "Searching..." : "Search"}
          </Button>
        </form>
      </Card>

      <div className="flex flex-col lg:flex-row gap-8 flex-1">
        {/* Filters Sidebar */}
        <div className="w-full lg:w-72 shrink-0 space-y-6">
          <div className="flex items-center gap-2 text-foreground font-display font-semibold text-lg">
            <Filter className="w-5 h-5" /> Filters
          </div>
          
          <Card className="border-border/50 shadow-sm rounded-xl overflow-hidden">
            <CardContent className="p-5 space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold">Experience (Years)</label>
                  <span className="text-xs text-muted-foreground font-mono">{expRange[0]} - {expRange[1]}+</span>
                </div>
                <Slider 
                  defaultValue={[0, 15]} 
                  max={20} 
                  step={1} 
                  value={expRange}
                  onValueChange={setExpRange}
                  className="w-full" 
                />
              </div>
              
              <Separator />
              
              <div className="space-y-3">
                <label className="text-sm font-semibold">Education Level</label>
                <div className="space-y-2">
                  {['Bachelors', 'Masters', 'PhD', 'Bootcamp'].map(level => (
                    <label key={level} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="checkbox" className="rounded text-primary border-border focus:ring-primary h-4 w-4" />
                      {level}
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results List */}
        <div className="flex-1 space-y-4 pb-8">
          <div className="flex justify-between items-end mb-2">
            <h3 className="font-semibold text-foreground">
              {isPending ? "Analyzing candidates..." : `Showing top ${candidates.length} matching candidates`}
            </h3>
            <Button variant="ghost" size="sm" className="text-muted-foreground h-8 hover:text-foreground hover:bg-muted/50">
              <SlidersHorizontal className="w-4 h-4 mr-2" /> Sort by Relevance
            </Button>
          </div>

          {candidates.map((candidate, i) => (
            <motion.div 
              key={candidate.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="border border-border/50 shadow-sm hover:shadow-md transition-shadow hover-elevate">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Left: Info */}
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h2 className="text-xl font-bold font-display text-foreground group-hover:text-primary transition-colors">
                            {candidate.candidateName}
                          </h2>
                          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mt-2">
                            <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {candidate.experienceYears} Years</span>
                            <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4" /> {candidate.education?.split('-')[0] || "Degree"}</span>
                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {candidate.location}</span>
                          </div>
                        </div>
                        
                        {/* Mobile Score */}
                        <div className="md:hidden flex flex-col items-end">
                          <span className={`text-2xl font-bold ${getScoreColor(candidate.relevanceScore)}`}>{candidate.relevanceScore}</span>
                          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Match</span>
                        </div>
                      </div>

                      <p className="mt-4 text-sm text-foreground/80 line-clamp-2">
                        {candidate.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {candidate.skills?.slice(0, 6).map(skill => (
                          <Badge key={skill} variant="secondary" className="bg-secondary/50 hover:bg-secondary text-secondary-foreground font-medium rounded-md px-2.5 py-0.5">
                            {skill}
                          </Badge>
                        ))}
                        {(candidate.skills?.length || 0) > 6 && (
                          <Badge variant="outline" className="text-muted-foreground border-dashed">+{candidate.skills!.length - 6} more</Badge>
                        )}
                      </div>
                    </div>

                    {/* Right: Score & Action (Desktop) */}
                    <div className="hidden md:flex flex-col items-end justify-between border-l border-border/50 pl-6 shrink-0 w-48">
                      <div className="flex flex-col items-center justify-center w-full bg-slate-50 dark:bg-slate-900 rounded-xl p-4">
                        <div className="relative w-16 h-16 flex items-center justify-center mb-1">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-muted/30" />
                            <circle 
                              cx="32" cy="32" r="28" 
                              stroke="currentColor" 
                              strokeWidth="6" 
                              fill="transparent" 
                              strokeDasharray={`${28 * 2 * Math.PI}`} 
                              strokeDashoffset={`${28 * 2 * Math.PI * (1 - candidate.relevanceScore / 100)}`} 
                              className={`${getScoreColor(candidate.relevanceScore)} transition-all duration-1000 ease-out`} 
                            />
                          </svg>
                          <span className={`absolute font-bold text-lg ${getScoreColor(candidate.relevanceScore)}`}>{candidate.relevanceScore}</span>
                        </div>
                        <span className="text-xs uppercase font-bold text-muted-foreground tracking-wider">AI Match</span>
                      </div>
                      
                      <Link href={`/candidates/${candidate.id}`} className="w-full">
                        <Button className="w-full rounded-lg font-semibold bg-primary hover:bg-primary/90 mt-4">
                          View Profile <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </Link>
                    </div>

                    {/* Mobile View Button */}
                    <div className="md:hidden mt-4 pt-4 border-t border-border/50 w-full">
                      <Link href={`/candidates/${candidate.id}`} className="w-full">
                        <Button className="w-full rounded-lg font-semibold bg-primary hover:bg-primary/90">
                          View Profile
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {candidates.length === 0 && !isPending && (
            <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed border-border">
              <SearchIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold text-foreground">No matching candidates found</h3>
              <p className="text-muted-foreground max-w-md mx-auto mt-2">Try adjusting your filters or using different keywords to broaden your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
