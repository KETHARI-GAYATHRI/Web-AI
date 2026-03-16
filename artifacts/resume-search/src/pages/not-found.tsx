import { Link } from "wouter";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mx-auto">
          <AlertCircle className="w-10 h-10 text-muted-foreground" />
        </div>
        <h1 className="text-4xl font-display font-bold">404</h1>
        <p className="text-xl text-muted-foreground">Oops! The page you're looking for doesn't exist or has been moved.</p>
        <Link href="/">
          <Button size="lg" className="rounded-xl mt-4">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
