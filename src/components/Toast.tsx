export interface ToastState {
  msg: string;
  kind?: "ok" | "warn";
  key: number;
}

export function Toast({ toast }: { toast: ToastState | null }) {
  return (
    <div className={`toast ${toast ? "show" : ""} ${toast?.kind ?? ""}`}>{toast?.msg}</div>
  );
}
