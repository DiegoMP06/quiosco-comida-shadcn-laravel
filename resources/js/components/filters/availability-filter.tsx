import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

type AvailabilityFilterProps = {
    value?: string | number | boolean | null;
    onChange: (value: string) => void;
    placeholder?: string;
    allLabel?: string;
    availableLabel?: string;
    unavailableLabel?: string;
    className?: string;
};

const ALL_VALUE = 'all';

export function AvailabilityFilter({
    value,
    onChange,
    placeholder = 'Disponibilidad',
    allLabel = 'Todos los estados',
    availableLabel = 'Disponibles',
    unavailableLabel = 'No disponibles',
    className,
}: AvailabilityFilterProps) {
    const normalizeValue = (): string => {
        if (value === true || value === '1' || value === 1) return '1';
        if (value === false || value === '0' || value === 0) return '0';
        return ALL_VALUE;
    };

    const handleValueChange = (newValue: string) => {
        onChange(newValue === ALL_VALUE ? '' : newValue);
    };

    return (
        <Select value={normalizeValue()} onValueChange={handleValueChange}>
            <SelectTrigger className={cn('w-full sm:w-48', className)}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>

            <SelectContent>
                <SelectItem value={ALL_VALUE}>{allLabel}</SelectItem>
                <SelectItem value="1">{availableLabel}</SelectItem>
                <SelectItem value="0">{unavailableLabel}</SelectItem>
            </SelectContent>
        </Select>
    );
}
