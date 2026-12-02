
interface Props {
  label: string;
}

export default function FileInput({ label }: Props) {
  return (
    <div className="min-w-0">
      <label className="mb-1.5 block text-sm font-semibold text-gray-700">
        {label}
      </label>

      <input
        type="file"
        accept="image/*,application/pdf"
        className="
          block w-full min-w-0 rounded-lg border border-gray-300
          bg-white text-sm text-gray-600
          file:mr-3 file:border-0 file:border-r file:border-gray-200
          file:bg-gray-50 file:px-3 file:py-2.5
          file:text-sm file:font-semibold file:text-gray-700
          hover:file:bg-gray-100
        "
      />
    </div>
  );
}
