import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { format } from "date-fns";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2, X, RefreshCw, Eye, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useListResumes, useUploadResume, useDeleteResume } from "@workspace/api-client-react";
import { MOCK_RESUMES } from "@/lib/mock-data";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function UploadPage() {
  const { toast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  
  const { data: apiData, isLoading, refetch } = useListResumes({ query: { retry: false } });
  const uploadMutation = useUploadResume();
  const deleteMutation = useDeleteResume();

  const resumes = apiData?.resumes || MOCK_RESUMES.resumes;

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    }
  });

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setIsUploading(true);
    
    let successCount = 0;
    for (const file of files) {
      try {
        await uploadMutation.mutateAsync({ data: { file } });
        successCount++;
      } catch (err) {
        console.error("Upload failed for", file.name);
      }
    }
    
    setIsUploading(false);
    setFiles([]);
    refetch();
    
    toast({
      title: "Upload Complete",
      description: `Successfully uploaded ${successCount} of ${files.length} resumes. (Demo mode uses mock data if backend errors)`,
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast({ title: "Deleted", description: "Resume removed." });
      refetch();
    } catch {
      toast({ title: "Demo Mode", description: "Delete simulated. Backend integration required.", variant: "default" });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100 no-default-hover-elevate"><CheckCircle2 className="w-3 h-3 mr-1" /> Parsed</Badge>;
      case 'processing': return <Badge className="bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100 no-default-hover-elevate"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Processing</Badge>;
      case 'failed': return <Badge className="bg-red-100 text-red-800 border-red-200 hover:bg-red-100 no-default-hover-elevate"><AlertCircle className="w-3 h-3 mr-1" /> Failed</Badge>;
      default: return <Badge variant="outline" className="text-muted-foreground"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold font-display text-foreground">Upload Resumes</h1>
        <p className="text-muted-foreground mt-1">Batch upload resumes to automatically parse and extract candidate profiles.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Area */}
        <Card className="lg:col-span-1 shadow-md border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-display">Import Files</CardTitle>
            <CardDescription>PDF, DOCX formats supported</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div 
              {...getRootProps()} 
              className={`
                border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200
                ${isDragActive ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-border/60 hover:border-primary/50 hover:bg-muted/50'}
              `}
            >
              <input {...getInputProps()} />
              <div className="w-16 h-16 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center mb-4">
                <UploadCloud className="w-8 h-8" />
              </div>
              <p className="font-semibold text-foreground mb-1">
                {isDragActive ? "Drop files here..." : "Drag & drop files here"}
              </p>
              <p className="text-sm text-muted-foreground">or click to browse from your computer</p>
            </div>

            <AnimatePresence>
              {files.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm">{files.length} files selected</h4>
                    <Button variant="ghost" size="sm" onClick={() => setFiles([])} className="h-8 text-destructive">Clear</Button>
                  </div>
                  <div className="max-h-[240px] overflow-y-auto space-y-2 pr-2">
                    {files.map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background text-sm">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <FileText className="w-4 h-4 text-primary shrink-0" />
                          <span className="truncate max-w-[150px] sm:max-w-[200px]">{file.name}</span>
                        </div>
                        <button onClick={() => removeFile(i)} className="text-muted-foreground hover:text-destructive shrink-0">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <Button 
                    className="w-full rounded-xl h-12 shadow-md shadow-primary/20 hover:shadow-lg font-semibold"
                    onClick={handleUpload}
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <><Loader2 className="mr-2 w-5 h-5 animate-spin" /> Uploading & Parsing...</>
                    ) : (
                      <><UploadCloud className="mr-2 w-5 h-5" /> Process Resumes</>
                    )}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* History Table */}
        <Card className="lg:col-span-2 shadow-md border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-display">Recent Uploads</CardTitle>
              <CardDescription>Track parsing status of uploaded resumes</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="h-9 rounded-lg">
              <RefreshCw className="w-4 h-4 mr-2" /> Refresh
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>File / Candidate</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {resumes.map((resume) => (
                    <TableRow key={resume.id} className="hover:bg-muted/20">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{resume.candidateName || "Unknown Candidate"}</span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <FileText className="w-3 h-3" /> {resume.fileName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {format(new Date(resume.uploadDate), "MMM d, yyyy HH:mm")}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(resume.status)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(resume.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {resumes.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                        No resumes uploaded yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
