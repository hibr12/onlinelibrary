import { useEffect, useState } from "react";
import { libraryApi } from "./libraryApi";

export function useResource(path) {
  const [result, setResult] = useState({});
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState("");

  useEffect(() => {
    let active = true;
    libraryApi(path).then(data => {
      if (active) setResult({ path, data });
    }).catch(error => {
      if (active) setResult({ path, error: error.message });
    });
    return () => { active = false; };
  }, [path, version]);

  async function submit(action, values, message) {
    setFailure("");
    setNotice("");
    setBusy(true);
    try {
      const response = await libraryApi(action, values);
      setNotice(message);
      setVersion(v => v + 1);
      return response;
    } catch (error) {
      setFailure(error.message);
    } finally {
      setBusy(false);
    }
  }

  const current = result.path === path ? result : {};
  return { data: current.data, error: failure || current.error, busy, notice, submit };
}
