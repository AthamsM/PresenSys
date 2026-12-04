import { twMerge } from "tailwind-merge";

const VARIANT_CLASSES = {
  primary:
    "bg-[#155DDD] hover:bg-[#0A5DE4] active:bg-[#133069] text-white border border-transparent shadow-sm",
  secondary:
    "bg-white hover:bg-gray-50 active:bg-gray-100 text-[#263238] border border-gray-300 shadow-sm",
  success:
    "bg-[#347D39] hover:bg-[#3A8C40] active:bg-[#2A682E] text-white border border-transparent shadow-sm",
  danger:
    "bg-[#C10007] hover:bg-[#DB0008] active:bg-[#A30006] text-white border border-transparent shadow-sm",
  ghost:
    "bg-transparent hover:bg-gray-100 active:bg-gray-200 text-[#263238] border border-transparent",
};

function Button({ variant, type = "button", className, children, ...props }) {
  const variantClass = variant ? VARIANT_CLASSES[variant] || "" : "";

  return (
    <button
      type={type}
      {...props}
      className={twMerge(
        "inline-flex items-center justify-center p-2 rounded-lg font-semibold cursor-pointer transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155DDD] focus-visible:ring-offset-2 disabled:opacity-45 disabled:cursor-not-allowed",
        variantClass,
        className
      )}
    >
      {children}
    </button>
  );
}

export default Button;
