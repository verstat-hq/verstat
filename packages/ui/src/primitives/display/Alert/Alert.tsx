import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { cva, type VariantProps } from "../../../utils/variants.js";

const alertVariants = cva(
	"relative w-full rounded-container border p-4 [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground",
	{
		variants: {
			variant: {
				default: "bg-surface-container-low text-on-surface border-outline-variant",
				error: "bg-error-container text-on-error-container border-error [&>svg]:text-error",
				primary:
					"bg-primary-container text-on-primary-container border-primary [&>svg]:text-primary",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

interface AlertProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof alertVariants> {
	icon?: React.ReactNode;
}

const Alert = forwardRef<HTMLDivElement, AlertProps>(
	({ className, variant, icon, children, ...props }, ref) => (
		<div ref={ref} role="alert" className={cn(alertVariants({ variant }), className)} {...props}>
			{icon}
			{children}
		</div>
	),
);
Alert.displayName = "Alert";

const AlertTitle = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
	({ className, ...props }, ref) => (
		<h5
			ref={ref}
			className={cn("mb-1 font-medium leading-none tracking-tight", className)}
			{...props}
		/>
	),
);
AlertTitle.displayName = "AlertTitle";

const AlertDescription = forwardRef<
	HTMLParagraphElement,
	React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
	<div ref={ref} className={cn("text-sm [&_p]:leading-relaxed", className)} {...props} />
));
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertDescription, type AlertProps, AlertTitle, alertVariants };
