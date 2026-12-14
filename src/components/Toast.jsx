import { useEffect } from "react";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isError = type === "error";
  return (
    <div className={`toast toast-${type}`} role={isError ? "alert" : "status"}>
      <span className="toast-text">
        <strong>{isError ? "Problem: " : "Done: "}</strong>
        {message}
      </span>
      <button type="button" className="toast-close" onClick={onClose}>
        Dismiss
      </button>
    </div>
  );
}
