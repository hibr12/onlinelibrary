export default function Feedback({ state }) {
  return <>
    {state.error && <p role="alert">{state.error}</p>}
    {!state.data && !state.error && <p role="status">Loading…</p>}
    {state.notice && <p role="status">{state.notice}</p>}
  </>;
}
