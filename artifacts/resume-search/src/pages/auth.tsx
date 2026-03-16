import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { Search, Mail, Lock, Building2, User as UserIcon, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLogin, useSignup } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  company: z.string().optional(),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { setToken } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("login");

  const loginMutation = useLogin();
  const signupMutation = useSignup();

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", company: "", email: "", password: "" },
  });

  const onLogin = async (values: z.infer<typeof loginSchema>) => {
    try {
      const result = await loginMutation.mutateAsync({ data: values });
      if (result.token) {
        setToken(result.token);
        toast({ title: "Welcome back!", description: "Successfully logged in." });
        setLocation("/");
      }
    } catch (error) {
      toast({ 
        title: "Login Failed", 
        description: "Invalid credentials or service unavailable. Using mock login for demo.",
        variant: "destructive" 
      });
      // Fallback for demo purposes
      setToken("demo_token_123");
      setLocation("/");
    }
  };

  const onSignup = async (values: z.infer<typeof signupSchema>) => {
    try {
      const result = await signupMutation.mutateAsync({ data: values });
      if (result.token) {
        setToken(result.token);
        toast({ title: "Account Created", description: "Welcome to ResumeAI." });
        setLocation("/");
      }
    } catch (error) {
      toast({ 
        title: "Signup Failed", 
        description: "Service unavailable. Using mock signup for demo.",
        variant: "destructive" 
      });
      // Fallback for demo purposes
      setToken("demo_token_123");
      setLocation("/");
    }
  };

  return (
    <div className="min-h-screen w-full flex relative overflow-hidden bg-background">
      {/* Background Image Area */}
      <div className="hidden lg:flex w-1/2 relative bg-primary/5">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Abstract Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/40 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        
        <div className="relative z-10 w-full h-full flex flex-col justify-between p-16 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
              <Search className="w-6 h-6 text-white" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight">ResumeAI</span>
          </div>
          
          <div className="max-w-md">
            <h1 className="font-display text-5xl font-bold leading-tight mb-6 text-white drop-shadow-lg">
              Find the perfect candidate, <span className="text-blue-300">faster.</span>
            </h1>
            <p className="text-xl text-blue-100 font-medium drop-shadow-md">
              AI-powered resume parsing, semantic search, and candidate scoring for modern HR teams.
            </p>
          </div>
        </div>
      </div>

      {/* Form Area */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="flex items-center gap-3 lg:hidden mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg">
              <Search className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-foreground">ResumeAI</span>
          </div>

          <Card className="border-0 shadow-2xl shadow-primary/5 rounded-2xl overflow-hidden glass-panel">
            <CardHeader className="space-y-1 pb-8 px-8 pt-8">
              <CardTitle className="text-3xl font-display font-bold tracking-tight">Welcome</CardTitle>
              <CardDescription className="text-base text-muted-foreground">
                Sign in to your account or create a new one.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8 p-1 bg-muted/50 rounded-xl">
                  <TabsTrigger value="login" className="rounded-lg font-medium py-2">Sign In</TabsTrigger>
                  <TabsTrigger value="signup" className="rounded-lg font-medium py-2">Sign Up</TabsTrigger>
                </TabsList>
                
                <TabsContent value="login">
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-5">
                      <FormField
                        control={loginForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold text-foreground/80">Email</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="absolute left-3.5 top-3 h-5 w-5 text-muted-foreground" />
                                <Input placeholder="name@company.com" className="pl-11 h-12 rounded-xl border-border/50 bg-background/50 focus:bg-background transition-colors" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <div className="flex justify-between items-center">
                              <FormLabel className="text-sm font-semibold text-foreground/80">Password</FormLabel>
                              <a href="#" className="text-sm text-primary hover:underline font-medium">Forgot?</a>
                            </div>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3.5 top-3 h-5 w-5 text-muted-foreground" />
                                <Input type="password" placeholder="••••••••" className="pl-11 h-12 rounded-xl border-border/50 bg-background/50 focus:bg-background transition-colors" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit" className="w-full h-12 rounded-xl text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all mt-4" disabled={loginMutation.isPending}>
                        {loginMutation.isPending ? "Signing in..." : "Sign In"}
                        {!loginMutation.isPending && <ArrowRight className="ml-2 w-5 h-5" />}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
                
                <TabsContent value="signup">
                  <Form {...signupForm}>
                    <form onSubmit={signupForm.handleSubmit(onSignup)} className="space-y-4">
                      <FormField
                        control={signupForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold text-foreground/80">Full Name</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <UserIcon className="absolute left-3.5 top-3 h-5 w-5 text-muted-foreground" />
                                <Input placeholder="John Doe" className="pl-11 h-11 rounded-xl border-border/50 bg-background/50 focus:bg-background transition-colors" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signupForm.control}
                        name="company"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold text-foreground/80">Company (Optional)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Building2 className="absolute left-3.5 top-3 h-5 w-5 text-muted-foreground" />
                                <Input placeholder="Acme Inc." className="pl-11 h-11 rounded-xl border-border/50 bg-background/50 focus:bg-background transition-colors" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signupForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold text-foreground/80">Email</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="absolute left-3.5 top-3 h-5 w-5 text-muted-foreground" />
                                <Input placeholder="name@company.com" className="pl-11 h-11 rounded-xl border-border/50 bg-background/50 focus:bg-background transition-colors" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signupForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold text-foreground/80">Password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3.5 top-3 h-5 w-5 text-muted-foreground" />
                                <Input type="password" placeholder="••••••••" className="pl-11 h-11 rounded-xl border-border/50 bg-background/50 focus:bg-background transition-colors" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit" className="w-full h-12 rounded-xl text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all mt-4" disabled={signupMutation.isPending}>
                        {signupMutation.isPending ? "Creating account..." : "Create Account"}
                        {!signupMutation.isPending && <ArrowRight className="ml-2 w-5 h-5" />}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
