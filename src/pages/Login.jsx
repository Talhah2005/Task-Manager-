import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, Mail, Lock } from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { auth } from "../firebase";
import { useState } from "react";
import { toast } from "sonner";
import {
  sendEmailVerification,
  signInWithEmailAndPassword,
} from "firebase/auth";
import useAppStore from "../store";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const initialValues = { email: "", password: "" };

  const loginSchema = Yup.object().shape({
    email: Yup.string().email("Invalid email").required("Email is required"),
    password: Yup.string().required("Password is required"),
  });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUserId } = useAppStore();

  const formik = useFormik({
    initialValues,
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const res = await signInWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        if (res) {
          if (res.user?.emailVerified) {
            toast("Login Successfully");
            setUserId(res.user.uid);
            navigate("/dashboard");
          } else {
            await sendEmailVerification(auth.currentUser);
            toast("Please verify your email to proceed (check Spam too).");
          }
        } else {
          toast("Please create an account to proceed");
        }
      } catch (error) {
        toast(error && error.message ? error.message : "Login failed");
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Ambient auras + subtle grid (matches dashboard/signup) */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-20 h-96 w-96 rounded-full bg-lime-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-10 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,transparent_95%,rgba(255,255,255,0.15)_95%),linear-gradient(to_bottom,transparent_95%,rgba(255,255,255,0.15)_95%)] [background-size:20px_20px]" />
      </div>

      <Card className="w-full max-w-sm relative rounded-2xl bg-slate-950/60 backdrop-blur-xl ring-1 ring-white/10 shadow-2xl">
        {/* Accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-lime-400 via-emerald-400 to-lime-400" />

        <CardHeader className="text-center pb-4 pt-6">
          <div className="mx-auto w-16 h-16 grid place-items-center rounded-2xl bg-gradient-to-br from-lime-500 to-emerald-600 mb-4 shadow-lg shadow-emerald-900/30">
            <Pencil className="w-8 h-8 text-slate-950" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight bg-gradient-to-r from-lime-400 to-emerald-300 bg-clip-text text-transparent">
            Login to your account
          </CardTitle>
          <CardDescription className="text-slate-300/80">
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col gap-6">
            {/* Email */}
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-sm font-medium text-slate-100">
                Email
              </Label>
              <div className="relative group">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-lime-400 transition-colors" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  className="h-12 rounded-lg border border-white/10 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-400
                             focus-visible:ring-2 focus-visible:ring-lime-400/50 focus:border-lime-300/40 transition-all"
                />
              </div>
            </div>
            {formik.errors.email && formik.touched.email && (
              <span className="text-rose-300 text-[12px] flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                {formik.errors.email}
              </span>
            )}

            {/* Password */}
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password" className="text-sm font-medium text-slate-100">
                  Password
                </Label>
                <Link
                  to="/forgot-password"
                  className="ml-auto inline-block text-sm text-lime-300 hover:text-lime-200 underline-offset-4 hover:underline transition-colors"
                >
                  Forgot your password?
                </Link>
              </div>
              <div className="relative group">
                <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-lime-400 transition-colors" />
                <Input
                  id="password"
                  name="password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  type="password"
                  required
                  className="h-12 rounded-lg border border-white/10 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-400 [color-scheme:dark]
                             focus-visible:ring-2 focus-visible:ring-lime-400/50 focus:border-lime-300/40 transition-all"
                />
              </div>
            </div>
            {formik.errors.password && formik.touched.password && (
              <span className="text-rose-300 text-[12px] flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                {formik.errors.password}
              </span>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex-col gap-4 pb-6">
          <Button
            onClick={() => formik.submitForm()}
            disabled={loading}
            className="w-full h-12 rounded-lg bg-gradient-to-r from-lime-500 to-emerald-600 text-slate-950
                       hover:from-lime-400 hover:to-emerald-500
                       disabled:opacity-60 disabled:cursor-not-allowed
                       shadow-[0_10px_30px_rgba(132,204,22,0.15)]
                       hover:shadow-[0_14px_40px_rgba(52,211,153,0.2)]
                       transition-all"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
                <span>Logging in…</span>
              </div>
            ) : (
              "Log In"
            )}
          </Button>

          <div className="text-sm text-center text-slate-300/80">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-medium text-lime-300 hover:text-lime-200 underline underline-offset-2 transition-colors"
            >
              Create New Account
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

export default Login;
