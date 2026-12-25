import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { cva, type VariantProps } from "../../../utils/variants.js";

const alertVariants = cva(
	"relative w-full rounded-container p-4 text-body [&>svg~*]:pl-7 [&>svg]:absolute [&>svg]:top-4 [&>svg]:left-4 [&>svg]:mt-0.5 [&>svg]:size-4",
	{
		variants: {
			variant: {
				default: "bg-surface text-on-surface shadow-panel [&>svg]:text-on-surface-variant",
				// The four tones of a status, the same as those of `Badge`.
				info: "bg-info-container text-on-info-container",
				success: "bg-success-container text-on-success-container",
				warning: "bg-warning-container text-on-warning-container",
				error: "bg-error-container text-on-error-container",
				primary: "bg-primary-container text-on-primary-container",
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
		<h5 ref={ref} className={cn("font-semibold text-body", className)} {...props} />
	),
);
AlertTitle.displayName = "AlertTitle";

const AlertDescription = forwardRef<
	HTMLParagraphElement,
	React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
	<div ref={ref} className={cn("text-body", className)} {...props} />
));
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertDescription, type AlertProps, AlertTitle, alertVariants };
