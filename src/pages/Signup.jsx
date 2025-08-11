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
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";
import { useFormik } from "formik";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { auth, db } from "../firebase";
import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { UserPlus, User, Mail, Lock } from "lucide-react";

function Signup() {
  const [loading, setLoading] = useState(false);
  const initialValues = {
    email: "",
    password: "",
    name: "",
    confirmPassword: "",
  };

  const signupSchema = Yup.object().shape({
    name: Yup.string().required("Name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    password: Yup.string()
      .min(6, "Password Cannot be less than 6 characters")
      .required("Password is required"),
    confirmPassword: Yup.string()
      .required("Confirm password is required")
      .oneOf([Yup.ref("password"), null], "Passwords must match"),
  });

  const navigate = useNavigate();

  const formik = useFormik({
    initialValues,
    validationSchema: signupSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const createUser = await createUserWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        if (createUser) {
          await sendEmailVerification(auth.currentUser);
          await addDoc(collection(db, "users"), {
            name: values.name,
            email: values.email,
            timestamp: Date.now(),
          });
          toast(
            "User has been created. Please verify your email (check Spam too)."
          );
          formik.resetForm();
          navigate("/login");
        }
      } catch (error) {
        toast(error && error.message ? error.message : "Signup failed");
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Ambient auras + subtle grid to match dashboard */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-20 h-96 w-96 rounded-full bg-lime-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-10 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,transparent_95%,rgba(255,255,255,0.15)_95%),linear-gradient(to_bottom,transparent_95%,rgba(255,255,255,0.15)_95%)] [background-size:20px_20px]" />
      </div>

      <Card className="w-full max-w-sm relative rounded-2xl bg-slate-950/60 backdrop-blur-xl ring-1 ring-white/10 shadow-2xl">
        {/* Accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-lime-400 via-emerald-400 to-lime-400" />

        <CardHeader className="text-center pb-3 pt-6">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-lime-500 to-emerald-600 shadow-lg shadow-emerald-900/30">
            <UserPlus className="h-8 w-8 text-slate-950" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight bg-gradient-to-r from-lime-400 to-emerald-300 bg-clip-text text-transparent">
            Create an account
          </CardTitle>
          <CardDescription className="text-slate-300/80">
            Enter your details below to create your account
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col gap-5">
            {/* Name */}
            <div className="grid gap-2">
              <Label htmlFor="fullName" className="text-sm font-medium text-slate-100">
                Full Name
              </Label>
              <div className="relative group">
                <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-lime-400 transition-colors" />
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Muhammad Talha"
                  name="name"
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  className="h-11 rounded-lg border border-white/10 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-400
                             focus-visible:ring-2 focus-visible:ring-lime-400/50 focus:border-lime-300/40 transition-all"
                />
              </div>
              {formik.errors.name && formik.touched.name && (
                <span className="flex items-center gap-1 text-[12px] text-rose-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  {formik.errors.name}
                </span>
              )}
            </div>

            {/* Email */}
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-sm font-medium text-slate-100">
                Email
              </Label>
              <div className="relative group">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-lime-400 transition-colors" />
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  name="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  className="h-11 rounded-lg border border-white/10 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-400
                             focus-visible:ring-2 focus-visible:ring-lime-400/50 focus:border-lime-300/40 transition-all"
                />
              </div>
              {formik.errors.email && formik.touched.email && (
                <span className="flex items-center gap-1 text-[12px] text-rose-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  {formik.errors.email}
                </span>
              )}
            </div>

            {/* Password */}
            <div className="grid gap-2">
              <Label htmlFor="password" className="text-sm font-medium text-slate-100">
                Password
              </Label>
              <div className="relative group">
                <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-lime-400 transition-colors" />
                <Input
                  id="password"
                  name="password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  type="password"
                  className="h-12 rounded-lg border border-white/10 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-400 [color-scheme:dark]
                             focus-visible:ring-2 focus-visible:ring-lime-400/50 focus:border-lime-300/40 transition-all"
                />
              </div>
              {formik.errors.password && formik.touched.password && (
                <span className="flex items-center gap-1 text-[12px] text-rose-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  {formik.errors.password}
                </span>
              )}
            </div>

            {/* Confirm Password */}
            <div className="grid gap-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium text-slate-100">
                Confirm Password
              </Label>
              <div className="relative group">
                <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-lime-400 transition-colors" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formik.values.confirmPassword}
                  onChange={formik.handleChange}
                  type="password"
                  className="h-12 rounded-lg border border-white/10 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-400 [color-scheme:dark]
                             focus-visible:ring-2 focus-visible:ring-lime-400/50 focus:border-lime-300/40 transition-all"
                />
              </div>
              {formik.errors.confirmPassword && formik.touched.confirmPassword && (
                <span className="flex items-center gap-1 text-[12px] text-rose-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  {formik.errors.confirmPassword}
                </span>
              )}
            </div>
          </div>
        </CardContent>

        <CardFooter className="pb-6">
          <div className="w-full">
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
              {loading ? "Creating Account..." : "Create Account"}
            </Button>

            <p className="mt-4 text-center text-sm text-slate-300/80">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-lime-300 hover:text-lime-200 underline underline-offset-2 transition-colors"
              >
                Log in
              </Link>
            </p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

export default Signup;
