import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { useFormik } from "formik";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import { db } from "../firebase";

function EditTask({ task, isOpen, onClose }) {
  const [loading, setLoading] = useState(false);

  const editTaskSchema = Yup.object().shape({
    taskName: Yup.string().required("Task Name is required"),
    description: Yup.string().required("Description is required"),
    deadline: Yup.date()
      .min(new Date(), "Deadline must be today or in the future")
      .required("Deadline is required"),
  });

  const formik = useFormik({
    initialValues: { taskName: "", description: "", deadline: "" },
    validationSchema: editTaskSchema,
    onSubmit: async (values) => {
      if (!task?.id) return;
      setLoading(true);
      try {
        const docRef = doc(db, "tasks", task.id);
        await updateDoc(docRef, {
          taskName: values.taskName,
          description: values.description,
          deadline: values.deadline,
          // keep current status; don't force "Pending"
          timestamp: serverTimestamp(),
        });
        toast("Task has been updated!");
        onClose?.();
      } catch (error) {
        toast(error?.message || "Update failed");
      } finally {
        setLoading(false);
      }
    },
  });

  useEffect(() => {
    if (task) {
      formik.setValues({
        taskName: task.taskName || "",
        description: task.description || "",
        // if Firestore Timestamp, convert to yyyy-mm-dd
        deadline:
          typeof task.deadline === "string"
            ? task.deadline
            : task.deadline?.toDate
            ? new Date(task.deadline.toDate()).toISOString().slice(0, 10)
            : task.deadline || "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="sm:max-w-[520px] p-0 overflow-hidden rounded-2xl shadow-2xl border-0
                   ring-1 ring-black/10 bg-white/85 backdrop-blur-xl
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
              Edit Task
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-600 dark:text-slate-300/80">
              Update task details below.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={formik.handleSubmit} className="mt-4">
            <div className="grid gap-5">
              {/* Task Name */}
              <div className="grid gap-2">
                <Label htmlFor="edit-taskName" className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Task Name
                </Label>
                <Input
                  id="edit-taskName"
                  name="taskName"
                  type="text"
                  value={formik.values.taskName}
                  onChange={formik.handleChange}
                  placeholder="e.g. Update documentation"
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
                <Label htmlFor="edit-description" className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Description
                </Label>
                <Input
                  id="edit-description"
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
                <Label htmlFor="edit-deadline" className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Deadline
                </Label>
                <Input
                  id="edit-deadline"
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

            <DialogFooter className="mt-6">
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
                type="submit"
                disabled={loading}
                className="rounded-lg bg-gradient-to-r from-lime-500 to-emerald-600 text-slate-950
                           hover:from-lime-400 hover:to-emerald-500
                           disabled:opacity-60 disabled:cursor-not-allowed
                           shadow-[0_10px_30px_rgba(132,204,22,0.15)]
                           hover:shadow-[0_14px_40px_rgba(52,211,153,0.2)]
                           transition-all"
              >
                {loading ? "Updating..." : "Update"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default EditTask;
