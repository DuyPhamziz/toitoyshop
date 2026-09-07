import CategoryForm from "./CategoryForm";

export default function CategoryModal({ title, open, onClose, onSubmit, initialData, isLoading }) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={onClose}>
      <div
        className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-bold text-gray-800">{title}</h3>
          <button onClick={onClose} className="rounded px-2 py-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700">
            Đóng
          </button>
        </div>

        <CategoryForm initialData={initialData} onSubmit={onSubmit} isLoading={isLoading} />
      </div>
    </div>
  );
}
