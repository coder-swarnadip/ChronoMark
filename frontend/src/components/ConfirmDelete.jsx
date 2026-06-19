  import { FaPlus, FaUserCircle, FaTimes, FaExclamationCircle, FaSpinner } from "react-icons/fa";

  
  const ConfirmDelete = ({ message, onConfirm, onCancel }) => {
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-3 sm:items-center sm:p-4">
        <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-lg sm:p-6">
          <div className="mb-4 flex items-start justify-between">
            <FaExclamationCircle className="mr-4 h-9 w-9 text-rose-600" />
            <h3 className="flex-grow text-xl font-semibold text-slate-900">Confirm Action</h3>
            <button onClick={onCancel} className="text-slate-400 transition-colors hover:text-slate-600">
              <FaTimes className="w-5 h-5" />
            </button>
          </div>
          <p className="mb-6 text-center text-sm leading-6 text-slate-600">{message}</p>
          <div className="grid gap-3 sm:flex sm:justify-end">
            <button
              onClick={onCancel}
              className="rounded-lg border border-slate-300 px-5 py-2 font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="rounded-lg bg-rose-600 px-5 py-2 font-semibold text-white shadow-sm transition-colors hover:bg-rose-700"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  };


  export default ConfirmDelete;
