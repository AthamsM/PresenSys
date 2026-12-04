import { twMerge } from "tailwind-merge";

function Input({
  leftIcon,
  rightIcon,
  className,
  containerClassName,
  disabled,
  ...rest
}) {
  return (
    <div
      className={twMerge(
        "flex items-center gap-2 w-full h-10 rounded-lg border border-gray-300 bg-[#FFFFFC] px-3 text-sm text-[#263238] transition focus-within:border-[#155DDD] focus-within:ring-2 focus-within:ring-[#155DDD]/25",
        disabled ? "bg-gray-100 cursor-not-allowed opacity-80" : "",
        containerClassName,
        className
      )}
    >
      {leftIcon && (
        <div className="pointer-events-none shrink-0 flex items-center justify-center text-gray-500">
          {leftIcon}
        </div>
      )}

      <input
        {...rest}
        disabled={disabled}
        className="w-full min-w-0 flex-1 bg-transparent border-0 p-0 m-0 text-[inherit] leading-none text-[#263238] placeholder:text-gray-400 outline-none disabled:cursor-not-allowed"
      />

      {rightIcon && (
        <div className="shrink-0 flex items-center justify-center">
          {rightIcon}
        </div>
      )}
    </div>
  );
}

export default Input;
