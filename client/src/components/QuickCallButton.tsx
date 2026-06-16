import { useEffect, useState } from "react";

const PHONE = import.meta.env.VITE_PHARMACY_PHONE || "+201000000000";
const WHATSAPP = import.meta.env.VITE_PHARMACY_WHATSAPP || "+201000000000";

const QuickCallButton = () => {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth < 768);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  if (isMobile) {
    return (
      <a
        href={`tel:${PHONE}`}
        className="fixed bottom-5 right-5 z-50 rounded-full bg-blue-600 p-4 text-white shadow-xl transition hover:bg-blue-700"
      >
        Call Pharmacy
      </a>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 rounded-3xl bg-[#1e293b] p-4 shadow-2xl">
      <p className="text-sm font-semibold text-slate-100">
        Need assistance?
      </p>
      <div className="mt-2 flex flex-col gap-3">
        <a
          href={`https://wa.me/${WHATSAPP}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-green-500 px-4 py-2 text-sm text-white hover:bg-green-600"
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
};

export default QuickCallButton;
