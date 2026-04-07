import React from "react";

export function Toast({ msg }) {
  const [visible, setVisible] = React.useState(false); // To hide banner or make it visible
  React.useEffect(() => {
    if (msg) {
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 5000);
      return () => clearTimeout(t);
    }
  }, [msg]);

  return (
    <div
      className={`fixed bottom-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <span>{msg?.user} has completed a quiz! 🎉</span>
    </div>
  );
}
