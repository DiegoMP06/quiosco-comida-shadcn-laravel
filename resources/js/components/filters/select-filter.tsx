import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { SelectOption } from "@/types/forms";

type SelectFilterProps<T extends SelectOption> = {
    options: T[];
    value?: string | number | null;
    onChange: (value: string) => void;
    placeholder?: string;
    allLabel?: string;
    className?: string;
};

const ALL_VALUE = "all";

export function SelectFilter<T extends SelectOption>({
    options,
    value,
    onChange,
    placeholder = "Categoría",
    allLabel = "Todas las categorías",
    className,
}: SelectFilterProps<T>) {
    const selectedValue =
        value !== undefined && value !== null && String(value) !== ""
            ? String(value)
            : ALL_VALUE;

    const handleValueChange = (newValue: string) => {
        onChange(newValue === ALL_VALUE ? "" : newValue);
    };

    return (
        <Select value={selectedValue} onValueChange={handleValueChange}>
            <SelectTrigger className={cn("w-full sm:w-52", className)}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>

            <SelectContent>
                <SelectItem value={ALL_VALUE}>{allLabel}</SelectItem>
                {options.map((option) => (
                    <SelectItem key={option.value} value={String(option.value)}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
