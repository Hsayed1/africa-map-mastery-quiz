import { useEffect, useState } from "react";
import { emptyProgress, loadProgress, saveProgress, type Progress } from "@/quiz/progress";

export function useProgress() {
  const [progress, setProgress] = useState(emptyProgress);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try { setProgress(loadProgress(localStorage)); } catch { setStorageError(true); }
    setReady(true);
  }, []);
  const persist = (next: Progress) => {
    setProgress(next);
    try { setStorageError(!saveProgress(localStorage, next)); } catch { setStorageError(true); }
  };
  return { progress, ready, storageError, persist };
}