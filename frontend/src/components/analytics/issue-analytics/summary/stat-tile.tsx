interface StatTileProps {
  label: string;
  value: string;
  isLoading: boolean;
}

// Headline number. The value uses text tokens, never a series color.
export default function StatTile({ label, value, isLoading }: StatTileProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>

      {isLoading ? (
        <div className="mt-3 h-8 w-32 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />
      ) : (
        <p className="mt-2 text-title-sm font-semibold text-gray-800 tabular-nums sm:text-title-lg dark:text-white/90">
          {value}
        </p>
      )}
    </div>
  );
}
