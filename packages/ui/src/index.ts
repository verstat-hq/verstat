// The root of the Verstat kit: its components, the shell of an application, the hooks and
// providers, and the utilities. The icons come from `@verstat/ui/icons`, not from here; the styles,
// with the tokens of the design system, from `@verstat/ui/globals.css`.

export {
	type BrandConfig,
	type BrandDrawing,
	type BrandDrawings,
	type BrandLogo,
	type BrandMark,
	brandStorageKey,
	configureBrand,
	getBrand,
} from "./brand/brand.js";
export * from "./components/LanguageToggle/index.js";
export * from "./components/ThemeToggle/index.js";
export * from "./environment/index.js";
export * from "./layout/AppShell/index.js";
export * from "./layout/DesktopSidebar/index.js";
export * from "./layout/MobileBottomNav/index.js";
export * from "./layout/MobileSubTabBar/index.js";
export * from "./layout/MobileTopHeader/index.js";
export * from "./layout/StandaloneShell/index.js";
export * from "./layout/StartScreen/index.js";
export * from "./layout/SystemMenuSheet/index.js";
export * from "./layout/UserMenu/index.js";
export { uiLocales } from "./locales/index.js";
export {
	configurePress,
	type PressableProps,
	type PressConfig,
	type PressEffect,
	type PressKind,
	type PressStrength,
	pressable,
} from "./press/index.js";
export { ACCENT_VARIANTS } from "./primitives/actions/accent-variants.js";
export { Button, type ButtonProps, buttonVariants } from "./primitives/actions/Button/index.js";
export {
	FloatingToolbar,
	type FloatingToolbarProps,
	type ToolbarAction,
	type ToolbarIconAction,
	type ToolbarPrimaryAction,
} from "./primitives/actions/FloatingToolbar/index.js";
export {
	IconButton,
	type IconButtonProps,
	iconButtonVariants,
} from "./primitives/actions/IconButton/index.js";
export {
	FormField,
	type FormFieldContainerProps,
	type FormFieldProps,
	formatErrorMessage,
	useFormField,
} from "./primitives/controls/FormField/index.js";
export {
	FormSection,
	type FormSectionProps,
} from "./primitives/controls/FormSection/index.js";
export { Input, type InputProps, inputVariants } from "./primitives/controls/Input/index.js";
export {
	NumberInput,
	type NumberInputProps,
} from "./primitives/controls/NumberInput/index.js";
export {
	configurePhoneInput,
	formatPhone,
	PhoneInput,
	type PhoneInputConfig,
	type PhoneInputMeta,
	type PhoneInputProps,
} from "./primitives/controls/PhoneInput/index.js";
export {
	countInRange,
	isInRange,
	isOpenRange,
	type RangePreset,
	type RangeScale,
	RangeSlider,
	type RangeSliderProps,
	type RangeValue,
} from "./primitives/controls/RangeSlider/index.js";
export {
	Slider,
	type SliderProps,
} from "./primitives/controls/Slider/index.js";
export {
	Switch,
	type SwitchProps,
	TouchSwitch,
} from "./primitives/controls/Switch/index.js";
export {
	AutoResizeTextarea,
	Textarea,
	type TextareaProps,
	textareaVariants,
} from "./primitives/controls/Textarea/index.js";
export {
	Alert,
	AlertDescription,
	type AlertProps,
	AlertTitle,
	alertVariants,
} from "./primitives/display/Alert/index.js";
export { Avatar, type AvatarProps } from "./primitives/display/Avatar/index.js";
export { Badge, type BadgeProps } from "./primitives/display/Badge/index.js";
export {
	Card,
	type CardContentProps,
	type CardFooterProps,
	type CardHeaderProps,
	type CardMediaProps,
	type CardProps,
	cardVariants,
} from "./primitives/display/Card/index.js";
export {
	Chip,
	type ChipProps,
	ChipRow,
	type ChipRowProps,
} from "./primitives/display/Chip/index.js";
export { Count, type CountProps } from "./primitives/display/Count/index.js";
export {
	EmptyState,
	type EmptyStateAction,
	type EmptyStateProps,
} from "./primitives/display/EmptyState/index.js";
export { Logo, type LogoProps } from "./primitives/display/Logo/index.js";
export {
	PreviewSection,
	type PreviewSectionProps,
} from "./primitives/display/PreviewSection/index.js";
export {
	SettingsRow,
	type SettingsRowProps,
	SettingsSection,
	type SettingsSectionProps,
} from "./primitives/display/SettingsSection/index.js";
export {
	configureSkeleton,
	LoadingBar,
	type LoadingBarProps,
	Skeleton,
	type SkeletonConfig,
	SkeletonGroup,
	type SkeletonGroupProps,
	type SkeletonMotion,
	type SkeletonProps,
} from "./primitives/display/Skeleton/index.js";
export {
	TABLE_DENSITY,
	Table,
	type TableColumn,
	type TableDensity,
	type TableFieldColumn,
	type TableFormatColumn,
	type TableGroupDisplay,
	type TableHandle,
	type TableProps,
	type TableRenderColumn,
	type TableSort,
	type TableTotals,
} from "./primitives/display/Table/index.js";
export {
	type ChartBandTone,
	type ChartSeriesColor,
	type TimeSeriesBand,
	TimeSeriesChart,
	type TimeSeriesChartProps,
	type TimeSeriesLine,
	type TimeSeriesScale,
	type TimeSeriesTooltipRow,
} from "./primitives/display/TimeSeriesChart/index.js";
export { Tooltip, type TooltipProps } from "./primitives/display/Tooltip/index.js";
export {
	COMPACT_VALUE_LIST,
	ValueList,
	type ValueListDensity,
	type ValueListProps,
	ValueRow,
	type ValueRowProps,
} from "./primitives/display/ValueList/index.js";
export {
	VirtualList,
	type VirtualListHandle,
	type VirtualListProps,
} from "./primitives/display/VirtualList/index.js";
export type {
	ContentInsets,
	RowGroup,
	ScrollState,
	ScrollToKeyOptions,
	ScrollToKeyResult,
} from "./primitives/display/virtual/types.js";
export {
	BottomSheet,
	type BottomSheetAction,
	type BottomSheetProps,
} from "./primitives/feedback/BottomSheet/index.js";
export {
	type ConfirmFn,
	type ConfirmOptions,
	ConfirmProvider,
	type ConfirmProviderProps,
	type ConfirmSurface,
	type ConfirmTone,
	useConfirm,
} from "./primitives/feedback/Confirm/index.js";
export { DialogShell, type DialogShellProps } from "./primitives/feedback/DialogShell/index.js";
export {
	DefaultErrorFallback,
	ErrorBoundary,
	type ErrorBoundaryProps,
	type ErrorFallbackProps,
} from "./primitives/feedback/ErrorBoundary/index.js";
export {
	FormShell,
	type FormShellProps,
} from "./primitives/feedback/FormShell/index.js";
export { Modal, type ModalProps, type ModalSize } from "./primitives/feedback/Modal/index.js";
export type { OverlayAction } from "./primitives/feedback/overlay-types.js";
export { Popover, type PopoverProps } from "./primitives/feedback/Popover/index.js";
export {
	PreviewActionBar,
	type PreviewActionBarProps,
} from "./primitives/feedback/PreviewActionBar/index.js";
export {
	type PreviewAction,
	PreviewShell,
	type PreviewShellProps,
	usePreviewContext,
} from "./primitives/feedback/PreviewShell/index.js";
export { SideDrawer, type SideDrawerProps } from "./primitives/feedback/SideDrawer/index.js";
export {
	type ToastFn,
	type ToastHandle,
	type ToastOptions,
	ToastProvider,
	type ToastProviderProps,
	type ToastTone,
	useToast,
} from "./primitives/feedback/Toast/index.js";
export {
	UpdatePromptModal,
	type UpdatePromptModalProps,
} from "./primitives/feedback/UpdatePromptModal/index.js";
export {
	ContextMenu,
	type ContextMenuProps,
	Menu,
	type MenuContent,
	type MenuGroup,
	type MenuItem,
	type MenuItems,
	type MenuProps,
} from "./primitives/menu/Menu/index.js";
export {
	type TabItem,
	Tabs,
	type TabsProps,
	type TabValue,
} from "./primitives/navigation/Tabs/index.js";
export {
	TabView,
	type TabViewPanelProps,
	type TabViewProps,
} from "./primitives/navigation/TabView/index.js";
export {
	CalendarGrid,
	type CalendarGridProps,
	DatePicker,
	type DatePickerProps,
	DateTimePicker,
	type DateTimePickerProps,
	type DateTimeRange,
	type DateTimeRangeParts,
	DateTimeRangePicker,
	type DateTimeRangePickerDatesProps,
	type DateTimeRangePickerPeriodsProps,
	type DateTimeRangePickerProps,
	type DateTimeRangeTextOptions,
	type DateTimeRangeValue,
	DurationPicker,
	type DurationPickerProps,
	type DurationPreset,
	PickerWrapper,
	type PickerWrapperProps,
	TimePicker,
	type TimePickerProps,
	useDateTimeRangeParts,
	useDateTimeRangeText,
} from "./primitives/pickers/index.js";
export {
	Checkbox,
	CheckboxGroup,
	type CheckboxGroupOrder,
	type CheckboxGroupProps,
	type CheckboxGroupValue,
	type CheckboxProps,
} from "./primitives/selectors/Checkbox/index.js";
export {
	CALENDAR_PALETTE,
	ColorPicker,
	type ColorPickerProps,
} from "./primitives/selectors/ColorPicker/index.js";
export {
	Radio,
	RadioGroup,
	type RadioGroupProps,
	type RadioGroupValue,
	type RadioProps,
} from "./primitives/selectors/Radio/index.js";
export {
	SegmentedControl,
	type SegmentedControlProps,
	type SegmentedControlValue,
} from "./primitives/selectors/SegmentedControl/index.js";
export {
	Select,
	type SelectAction,
	type SelectBaseProps,
	type SelectProps,
	type SelectValue,
	triggerVariants,
} from "./primitives/selectors/Select/index.js";
export * from "./theme/ThemeContext.js";
export type { ChoiceState, ChoiceValue, Chosen } from "./types/choice.js";
export type { ControlSize } from "./types/size.js";
export type { Tone } from "./types/tone.js";
export { cn } from "./utils/cn.js";
export {
	buildEnumOptions,
	type EnumOption,
	type EnumOptions,
} from "./utils/enum-options.js";
export { focusFirstErrorIn } from "./utils/focus-first-error.js";
export {
	DateFormatterProvider,
	type DateFormatterProviderProps,
	useDateFormatter,
} from "./utils/use-date-formatter.js";
export { type DragHandleProps, type DragOrder, useDragOrder } from "./utils/use-drag-order.js";
export { useFocusFirstError } from "./utils/use-focus-first-error.js";
export { useHasPointerFine } from "./utils/use-has-pointer-fine.js";
export {
	MoneyFormatterProvider,
	type MoneyFormatterProviderProps,
	useMoneyFormatter,
} from "./utils/use-money-formatter.js";
export {
	type OverlayStateResult,
	useOverlayState,
} from "./utils/use-overlay-state.js";
export { cva, type VariantProps } from "./utils/variants.js";
