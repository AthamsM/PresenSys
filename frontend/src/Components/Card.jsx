import { twMerge } from "tailwind-merge";

export default function Card({
  image,
  title,
  value,
  subtitle,
  loading = false,
  onClick,
  className,
}) {
  const isInteractive = typeof onClick === "function";

  const handleKeyDown = (event) => {
    if (isInteractive && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <div
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      title={subtitle}
      className={twMerge(
        "flex items-center px-3 py-3 sm:px-5 sm:py-4 gap-x-2.5 sm:gap-x-4 bg-[#FFFFFC] border border-gray-200 shadow-sm rounded-xl transition min-w-0",
        isInteractive
          ? "cursor-pointer hover:border-[#155DDD]/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155DDD]"
          : "",
        className
      )}
    >
      <div className="shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-lg bg-blue-50 flex items-center justify-center">
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="w-5 h-5 sm:w-7 sm:h-7"
        />
      </div>

      <div className="min-w-0 text-left flex-1">
        <p className="text-xs sm:text-sm text-gray-600 font-medium truncate">
          {title}
        </p>

        {loading ? (
          <div className="h-6 w-14 bg-gray-200 animate-pulse rounded mt-1" />
        ) : (
          <p className="text-lg sm:text-2xl font-bold text-[#263238] leading-tight mt-0.5 truncate">
            {value}
          </p>
        )}

        {subtitle && !loading && (
          <p className="hidden sm:block text-[11px] text-gray-500 truncate mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
