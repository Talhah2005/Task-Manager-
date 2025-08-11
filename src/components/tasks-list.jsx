import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../firebase";
import { useEffect, useMemo, useState } from "react";
import { Trash, Check, Edit, User, Clock, Loader2, Circle } from "lucide-react";
import { toast } from "sonner";
import EditTask from "./editTasks";

function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user] = useAuthState(auth);

  const init = () => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }
    const collectionRef = collection(db, "tasks");
    const q = query(collectionRef, where("createdBy", "==", user.uid));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
  const data = [];
        querySnapshot.forEach((docSnap) => {
          data.push({ ...docSnap.data(), id: docSnap.id });
        });
        setTasks(data);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  };

  const deleteTask = async (id) => {
    if (!user) return toast("Please login first");
    try {
      await deleteDoc(doc(db, "tasks", id));
      toast("Task has been deleted");
    } catch (error) {
      toast(error && error.message ? error.message : "An error occurred");
    }
  };

  const markCompleted = async (task) => {
    if (!user) return toast("Please login first");
    try {
      const taskRef = doc(db, "tasks", task.id);
      await updateDoc(taskRef, {
        status: "Completed",
        completedAt: serverTimestamp(),
      });

      const today = new Date().toDateString();
      const completedRef = doc(db, "task-completed", `${user.uid}_${task.id}`);
      const completedSnap = await getDoc(completedRef);

      if (completedSnap.exists()) {
        const updatedLog = { ...completedSnap.data(), [today]: true };
        await setDoc(completedRef, updatedLog);
      } else {
        await setDoc(completedRef, {
          taskName: task.taskName,
          description: task.description,
          deadline: task.deadline,
          status: "Completed",
          createdBy: user.uid,
          taskId: task.id,
          [today]: true,
        });
      }
      toast(`${task.taskName} marked as completed`);
    } catch (error) {
      toast("Error marking task: " + (error && error.message ? error.message : "An error occurred"));
    }
  };

  const handleEditClick = (task) => {
    setEditingTask(task);
    setIsEditModalOpen(true);
  };
  const handleEditClose = () => {
    setEditingTask(null);
    setIsEditModalOpen(false);
  };

  const formatDeadline = (deadline) => {
    if (!deadline) return "No deadline";
    const date = new Date(deadline);
    return isNaN(date.getTime()) ? "No deadline" : date.toLocaleDateString();
  };

  useEffect(() => {
  let unsubscribe;
    if (user) {
      setLoading(true);
      unsubscribe = init();
    } else {
      setTasks([]);
      setLoading(false);
    }
    return () => {
      if (unsubscribe) unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const headerBadge = useMemo(() => {
    if (loading) return "Loading…";
    if (!tasks.length) return "0 tasks";
    const done = tasks.filter((t) => t.status === "Completed").length;
    return `${done}/${tasks.length} completed`;
  }, [tasks, loading]);

  if (!user) {
    return (
      <div className="rounded-2xl shadow-2xl overflow-hidden
                      ring-1 ring-black/10 bg-white/80 backdrop-blur-xl
                      dark:ring-white/10 dark:bg-slate-950/60 p-6 min-h-[calc(100vh-140px)]">
        <div className="text-center py-16 text-slate-600 dark:text-slate-300/80">
          <User size={48} className="mx-auto mb-4 opacity-60" />
          <p className="text-lg font-medium">Please login to view tasks</p>
          <p className="text-sm mt-1">You need to be authenticated to access this feature</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl shadow-2xl overflow-hidden
                    ring-1 ring-black/10 bg-white/80 backdrop-blur-xl
                    dark:ring-white/10 dark:bg-slate-950/60">
      {/* Accent bar (light & dark) */}
      <div className="h-1 w-full bg-gradient-to-r from-lime-500 via-emerald-400 to-lime-500" />

      <div className="p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight
                         text-slate-900 dark:text-transparent
                         dark:bg-gradient-to-r dark:from-lime-400 dark:to-emerald-300 dark:bg-clip-text">
            Task List
          </h2>
          <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold
                           bg-slate-100 text-slate-700 ring-1 ring-black/10
                           dark:bg-slate-900/60 dark:text-slate-200 dark:ring-white/10">
            <Circle className={`h-3 w-3 ${loading ? "animate-pulse" : ""} text-lime-600 dark:text-lime-400`} />
            {headerBadge}
          </span>
        </div>

        <div className="overflow-hidden rounded-xl ring-1 ring-black/10 dark:ring-white/10">
          <div className="overflow-x-auto">
            <Table className="min-w-full text-sm">
              <TableHeader>
                <TableRow className="sticky top-0 z-10 backdrop-blur
                                     bg-white/70 text-slate-800
                                     dark:bg-slate-900/70 dark:text-slate-100">
                  <TableHead className="font-semibold">Task</TableHead>
                  <TableHead className="font-semibold">Description</TableHead>
                  <TableHead className="font-semibold">Deadline</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="text-center font-semibold">Complete</TableHead>
                  <TableHead className="text-center font-semibold">Edit</TableHead>
                  <TableHead className="text-center font-semibold">Delete</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-slate-600 dark:text-slate-300/80">
                      <div className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading tasks…
                      </div>
                    </TableCell>
                  </TableRow>
                ) : tasks.length ? (
                  tasks.map((task) => (
                    <TableRow
                      key={task.id}
                      className="group transition-colors
                                 odd:bg-white even:bg-slate-50 hover:bg-slate-100
                                 dark:odd:bg-slate-950/40 dark:even:bg-slate-900/40 dark:hover:bg-slate-800/50"
                    >
                      <TableCell className="text-slate-900 dark:text-slate-100 font-medium">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              task.status === "Completed" ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                          />
                          {task.taskName}
                        </div>
                      </TableCell>

                      <TableCell className="text-slate-600 dark:text-slate-300 max-w-xs">
                        <p className="line-clamp-2 leading-relaxed">{task.description}</p>
                      </TableCell>

                      <TableCell className="text-slate-600 dark:text-slate-300">
                        <div className="inline-flex items-center gap-2 rounded-md px-2 py-1
                                        ring-1 ring-black/10 bg-slate-100
                                        dark:ring-white/10 dark:bg-slate-900/60">
                          <Clock size={14} className="opacity-80" />
                          {formatDeadline(task.deadline)}
                        </div>
                      </TableCell>

                      <TableCell>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ring-1
                          ${
                            task.status === "Completed"
                              ? "bg-emerald-100 text-emerald-800 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:ring-emerald-900"
                              : "bg-amber-100 text-amber-800 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:ring-amber-900"
                          }`}
                        >
                          {task.status === "Completed" ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          {task.status || "Pending"}
                        </span>
                      </TableCell>

                      <TableCell className="text-center">
                        {task.status !== "Completed" ? (
                          <button
                            onClick={() => markCompleted(task)}
                            title="Mark as completed"
                            className="inline-flex items-center justify-center rounded-md p-1.5
                                       text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 ring-1 ring-transparent hover:ring-emerald-200
                                       dark:text-emerald-300 dark:hover:text-emerald-200 dark:hover:bg-emerald-900/20 dark:hover:ring-emerald-900
                                       transition focus:outline-none focus:ring-2 focus:ring-emerald-300 dark:focus:ring-emerald-700"
                          >
                            <Check size={18} />
                          </button>
                        ) : (
                          <span className="inline-flex items-center justify-center rounded-md p-1.5 text-emerald-700 opacity-50 dark:text-emerald-400/70">
                            <Check size={18} />
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="text-center">
                        <button
                          onClick={() => handleEditClick(task)}
                          title="Edit task"
                          className="inline-flex items-center justify-center rounded-md p-1.5
                                     text-lime-700 hover:text-lime-800 hover:bg-lime-50 ring-1 ring-transparent hover:ring-lime-200
                                     dark:text-lime-300 dark:hover:text-lime-200 dark:hover:bg-lime-900/20 dark:hover:ring-lime-900
                                     transition focus:outline-none focus:ring-2 focus:ring-lime-300 dark:focus:ring-lime-700"
                        >
                          <Edit size={18} />
                        </button>
                      </TableCell>

                      <TableCell className="text-center">
                        <button
                          onClick={() => deleteTask(task.id)}
                          title="Delete task"
                          className="inline-flex items-center justify-center rounded-md p-1.5
                                     text-rose-700 hover:text-rose-800 hover:bg-rose-50 ring-1 ring-transparent hover:ring-rose-200
                                     dark:text-rose-300 dark:hover:text-rose-200 dark:hover:bg-rose-900/20 dark:hover:ring-rose-900
                                     transition focus:outline-none focus:ring-2 focus:ring-rose-300 dark:focus:ring-rose-700"
                        >
                          <Trash size={18} />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="py-14 text-center">
                      <div className="flex flex-col items-center gap-2 text-slate-600 dark:text-slate-300/80">
                        <User size={42} className="opacity-60" />
                        <p className="text-base font-medium">No tasks found</p>
                        <p className="text-sm">Add some tasks to get started</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <EditTask task={editingTask} isOpen={isEditModalOpen} onClose={handleEditClose} />
    </div>
  );
}

export default TaskList;
