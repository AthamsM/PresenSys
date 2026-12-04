import { twMerge } from "tailwind-merge";

function Input({
  leftIcon,
  rightIcon,
  className,
  containerClassName,
  ...rest
}) {
  return (
    <div className={twMerge("relative flex items-center w-full", containerClassName)}>
      {leftIcon && (
        <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center justify-center text-gray-500">
          {leftIcon}
        </div>
      )}

      <input
        {...rest}
        className={twMerge(
          "w-full h-10 rounded-lg border border-gray-300 bg-[#FFFFFC] px-3 py-0 leading-normal text-sm text-[#263238] placeholder:text-gray-400 outline-none transition focus:border-[#155DDD] focus:ring-2 focus:ring-[#155DDD]/25 disabled:bg-gray-100 disabled:cursor-not-allowed",
          leftIcon ? "pl-10" : "",
          rightIcon ? "pr-10" : "",
          className
        )}
      />

      {rightIcon && (
        <div className="absolute inset-y-0 right-2 flex items-center justify-center">
          {rightIcon}
        </div>
      )}
    </div>
  );
}

export default Input;
