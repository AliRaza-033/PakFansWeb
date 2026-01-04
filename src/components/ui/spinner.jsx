import { cn } from "@/lib/utils"

function Spinner({
  className,
  size = "default",
  ...props
}) {
  const sizeClasses = {
    sm: "w-4 h-4",
    default: "w-8 h-8",
    lg: "w-12 h-12",
    xl: "w-16 h-16"
  };

  return (
    <div className="flex items-center justify-center" role="status" aria-label="Loading">
      <div className="relative">
        {/* Outer spinning ring */}
        <div className={cn(
          "absolute inset-0 rounded-full border-4 border-transparent border-t-violet-600 border-r-purple-600 animate-spin",
          sizeClasses[size]
        )}></div>
        
        {/* Middle spinning ring - opposite direction */}
        <div className={cn(
          "absolute inset-0 rounded-full border-4 border-transparent border-b-fuchsia-600 border-l-pink-600 animate-spin-reverse",
          sizeClasses[size]
        )} style={{ animationDuration: "1s" }}></div>
        
        {/* Inner pulsing dot */}
        <div className={cn(
          "absolute inset-0 flex items-center justify-center"
        )}>
          <div className={cn(
            "rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 animate-pulse",
            size === "sm" ? "w-1.5 h-1.5" : size === "lg" ? "w-4 h-4" : size === "xl" ? "w-6 h-6" : "w-3 h-3"
          )}></div>
        </div>
      </div>
    </div>
  );
}

export { Spinner }
