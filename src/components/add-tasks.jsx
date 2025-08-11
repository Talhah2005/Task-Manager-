import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../firebase";
import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

function AddTask() {
  const [loading, setLoading] = useState(false);
  const [user] = useAuthState(auth);

  const initialValues = { taskName: "", description: "", deadline: "" };

  const addTaskSchema = Yup.object().shape({
    taskName: Yup.string().required("Task Name is required"),
    description: Yup.string().required("Description is required"),
    deadline: Yup.date()
      .min(new Date(), "Deadline must be today or in the future")
      .required("Deadline is required"),
  });

  const formik = useFormik({
    initialValues,
    validationSchema: addTaskSchema,
    onSubmit: async (values) => {
      if (!user) {
        toast("Please login first");
        return;
      }

      setLoading(true);
      try {
        const collectionRef = collection(db, "tasks");
        const taskNameToCheck = values.taskName.toLowerCase();

        const q = query(
          collectionRef,
          where("taskName", "==", taskNameToCheck),
          where("createdBy", "==", user.uid)
        );
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          toast("A task with this name already exists in your records.");
          setLoading(false);
          return;
        }

        const data = {
          taskName: values.taskName,
          description: values.description,
          deadline: values.deadline,
          status: "Pending",
          createdBy: user.uid,
          createdByEmail: user.email,
          timestamp: serverTimestamp(),
        };

        const docRef = await addDoc(collectionRef, data);
        if (docRef) {
          formik.resetForm();
          toast("Task has been added!");
        }
      } catch (error) {
        toast(error && error.message ? error.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <Dialog>
      <form>
        <DialogTrigger asChild>
          <Button
            type="button"
            className="rounded-lg bg-gradient-to-r from-lime-500 to-emerald-600 text-slate-950
                       hover:from-lime-400 hover:to-emerald-500
                       shadow-[0_10px_30px_rgba(132,204,22,0.15)]
                       hover:shadow-[0_14px_40px_rgba(52,211,153,0.2)]
                       transition-all"
          >
            + Add Task
          </Button>
        </DialogTrigger>

        <DialogContent
          className="sm:max-w-[520px] border-0 overflow-hidden p-0
                     ring-1 ring-black/10 bg-white/85 backdrop-blur-xl shadow-2xl rounded-2xl
                     dark:ring-white/10 dark:bg-slate-950/80"
        >
          {/* Accent bar */}
          <div className="h-1 w-full bg-gradient-to-r from-lime-500 via-emerald-400 to-lime-500" />

          <div className="p-6">
            <DialogHeader>
              <DialogTitle
                className="text-2xl font-semibold tracking-tight text-slate-900
                           dark:text-transparent dark:bg-gradient-to-r dark:from-lime-400 dark:to-emerald-300 dark:bg-clip-text"
              >
                Add New Task
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-600 dark:text-slate-300/80">
                Fill in the details below to create a task.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-5 py-5">
              {/* Task Name */}
              <div className="grid gap-2">
                <Label htmlFor="taskName" className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Task Name
                </Label>
                <Input
                  id="taskName"
                  name="taskName"
                  type="text"
                  value={formik.values.taskName}
                  onChange={formik.handleChange}
                  placeholder="e.g. Prepare weekly report"
                  className="h-11 rounded-lg
                             border border-black/10 bg-white/70 text-slate-900 placeholder:text-slate-400
                             focus-visible:ring-2 focus-visible:ring-lime-400/50 focus:border-lime-300/40
                             dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-400
                             transition-all"
                />
                {formik.errors.taskName && formik.touched.taskName && (
                  <span className="text-xs text-rose-300">{formik.errors.taskName}</span>
                )}
              </div>

              {/* Description */}
              <div className="grid gap-2">
                <Label htmlFor="description" className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Description
                </Label>
                <Input
                  id="description"
                  name="description"
                  type="text"
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  placeholder="Short description"
                  className="h-11 rounded-lg
                             border border-black/10 bg-white/70 text-slate-900 placeholder:text-slate-400
                             focus-visible:ring-2 focus-visible:ring-lime-400/50 focus:border-lime-300/40
                             dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-400
                             transition-all"
                />
                {formik.errors.description && formik.touched.description && (
                  <span className="text-xs text-rose-300">{formik.errors.description}</span>
                )}
              </div>

              {/* Deadline */}
              <div className="grid gap-2">
                <Label htmlFor="deadline" className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Deadline
                </Label>
                <Input
                  id="deadline"
                  name="deadline"
                  type="date"
                  value={formik.values.deadline}
                  onChange={formik.handleChange}
                  className="h-11 rounded-lg
                             border border-black/10 bg-white/70 text-slate-900
                             focus-visible:ring-2 focus-visible:ring-lime-400/50 focus:border-lime-300/40
                             dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-100
                             transition-all"
                />
                {formik.errors.deadline && formik.touched.deadline && (
                  <span className="text-xs text-rose-300">{formik.errors.deadline}</span>
                )}
              </div>
            </div>

            <DialogFooter className="mt-2">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-lg
                             border border-black/10 bg-white/60 text-slate-800 hover:bg-white/80
                             dark:border-white/10 dark:bg-transparent dark:text-slate-200
                             dark:hover:bg-white/5 transition-colors"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="button"
                onClick={() => formik.submitForm()}
                disabled={loading || !user}
                className="rounded-lg bg-gradient-to-r from-lime-500 to-emerald-600 text-slate-950
                           hover:from-lime-400 hover:to-emerald-500
                           disabled:opacity-60 disabled:cursor-not-allowed
                           shadow-[0_10px_30px_rgba(132,204,22,0.15)]
                           hover:shadow-[0_14px_40px_rgba(52,211,153,0.2)]
                           transition-all"
              >
                {loading ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </form>
    </Dialog>
  );
}

export default AddTask;
