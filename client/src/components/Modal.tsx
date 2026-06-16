const Modal = ({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
    <div className="w-full max-w-xl rounded-3xl bg-[#1e293b] p-6 shadow-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-100">
          {title}
        </h2>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-100"
        >
          Close
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  </div>
);

export default Modal;
