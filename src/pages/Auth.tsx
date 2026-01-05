import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";

const Auth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Sign in state
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");

  // Sign up state
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  // Password visibility
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Strong password rules
  const isStrongPassword = (password: string) => {
    const regex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-={}\[\]|:;"'<>,.?/]).{8,}$/;
    return regex.test(password);
  };

  // Strength meter logic
  const getPasswordStrength = (password: string) => {
    if (!password) return "";
    if (password.length < 6) return "Weak";
    if (password.length >= 6 && !isStrongPassword(password)) return "Medium";
    return "Strong";
  };

  const passwordStrength = getPasswordStrength(signUpPassword);

  // ---------- SIGN IN ----------
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: signInEmail,
        password: signInPassword,
      });

      if (error) throw error;
      toast.success("Welcome back!");
      navigate("/");
    } catch (error: any) {
      toast.error(error.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  // ---------- SIGN UP ----------
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isStrongPassword(signUpPassword)) {
      toast.error("Password must be 8+ chars, include uppercase, lowercase, number & special character.");
      return;
    }

    if (signUpPassword !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email: signUpEmail,
        password: signUpPassword,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: { full_name: fullName, phone: phone },
        },
      });

      if (error) throw error;
      toast.success("Account created successfully! Please verify your email.");
      navigate("/");
    } catch (error: any) {
      toast.error(error.message || "Failed to sign up");
    } finally {
      setLoading(false);
    }
  };

  // ---------- UI ----------
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 pt-32 pb-16 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl text-primary">Welcome</CardTitle>
            <CardDescription>Sign in or create a new account</CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              {/* ---------------- SIGN IN ---------------- */}
              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" placeholder="you@example.com"
                      value={signInEmail} onChange={(e) => setSignInEmail(e.target.value)} required />
                  </div>

                  <div className="space-y-2 relative">
                    <Label>Password</Label>
                    <Input type={showSignInPassword ? "text" : "password"}
                      placeholder="••••••••" value={signInPassword}
                      onChange={(e) => setSignInPassword(e.target.value)} required />
                    <button type="button"
                      onClick={() => setShowSignInPassword(!showSignInPassword)}
                      className="absolute right-3 top-9 text-sm text-primary hover:underline">
                      {showSignInPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              {/* ---------------- SIGN UP ---------------- */}
              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input type="text" placeholder="John Doe"
                      value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>

                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input type="tel" placeholder="+91 1234567890"
                      value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  </div>

                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" placeholder="you@example.com"
                      value={signUpEmail} onChange={(e) => setSignUpEmail(e.target.value)} required />
                  </div>

                  {/* Password */}
                  <div className="space-y-2 relative">
                    <Label>Password</Label>
                    <Input
                      type={showSignUpPassword ? "text" : "password"}
                      placeholder="8+ chars, UPPER, lower, number, symbol"
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      required
                    />
                    <button type="button"
                      onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                      className="absolute right-3 top-9 text-sm text-primary hover:underline">
                      {showSignUpPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  {/* Strength Meter */}
                  {signUpPassword && (
                    <p className={`text-sm font-medium ${
                      passwordStrength === "Weak" ? "text-red-500" :
                      passwordStrength === "Medium" ? "text-yellow-500" :
                      "text-green-600"
                    }`}>
                      Strength: {passwordStrength}
                    </p>
                  )}

                  {/* Confirm Password */}
                  <div className="space-y-2 relative">
                    <Label>Confirm Password</Label>
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-9 text-sm text-primary hover:underline">
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Creating account..." : "Sign Up"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
