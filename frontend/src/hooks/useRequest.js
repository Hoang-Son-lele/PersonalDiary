import { useEffect, useState } from "react";
export function useRequest(load, dependencies) {
  const [state, set] = useState({});
  const [version, retry] = useState(0);
  useEffect(() => {
    let active = true;
    set({});
    load()
      .then((result) => {
        if (active) set(result);
      })
      .catch((error) => {
        if (active) set({ error: error.message, status: error.status });
      });
    return () => {
      active = false;
    };
  }, [...dependencies, version]);
  return { ...state, reload: () => retry((v) => v + 1) };
}
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(action) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}
