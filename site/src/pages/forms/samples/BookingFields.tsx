import { Field, type FormAttributes, FormProvider, useEntityForm } from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";
import { Button, FormSection, TimePicker } from "@verstat/ui";
import { useMemo } from "react";
import { bookingSource } from "./booking-source";

export interface BookingFieldsProps {
	onSubmit: (body: Record<string, unknown>) => void;
}

/** A form that stands on a page and not in a window: its button is the page's. */
export function BookingFields({ onSubmit }: BookingFieldsProps) {
	const { t } = useTranslation("formsFields");
	const attributes = useMemo<FormAttributes<typeof bookingSource>>(
		() => ({
			title: { label: t("fields.labels.title") },
			seats: { label: t("fields.labels.seats") },
			price: { label: t("fields.labels.price"), measure: "₴" },
			duration: { label: t("fields.labels.duration") },
			day: { label: t("fields.labels.day") },
			// a control of the kit that the package doesn't derive
			startsAt: { label: t("fields.labels.startsAt"), control: TimePicker },
			phone: { label: t("fields.labels.phone") },
			color: { label: t("fields.labels.color") },
			isUrgent: { label: t("fields.labels.isUrgent") },
		}),
		[t],
	);
	const form = useEntityForm({
		model: bookingSource,
		attributes,
		port: { submit: async (body) => onSubmit(body) },
	});

	return (
		<FormProvider form={form}>
			<FormSection columns={2}>
				<Field name="title" />
				<Field name="seats" />
				<Field name="price" />
				<Field name="duration" />
				<Field name="day" />
				<Field name="startsAt" />
				<Field name="phone" />
				<Field name="color" />
			</FormSection>
			<Field name="isUrgent" />
			<Button onClick={() => void form.submit()} loading={form.isSubmitting}>
				{t("fields.live.save")}
			</Button>
		</FormProvider>
	);
}
