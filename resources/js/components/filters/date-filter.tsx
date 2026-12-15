import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CalendarIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Matcher } from 'react-day-picker';

type DateFilterProps = {
    value?: string | Date | null;
    onChange: (value: string) => void;
    placeholder?: string;
    clearLabel?: string;
    locale?: string;
    disabled?: boolean;
    disabledDates?: Matcher | Matcher[];
    align?: 'start' | 'center' | 'end';
    className?: string;
};

function parseDateValue(value?: string | Date | null): Date | undefined {
    if (!value) return undefined;

    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? undefined : value;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
    if (match) {
        const [, year, month, day] = match;
        return new Date(Number(year), Number(month) - 1, Number(day));
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function formatDateQuery(date?: Date): string {
    if (!date) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function DateFilter({
    value,
    onChange,
    placeholder = 'Cualquier fecha',
    clearLabel = 'Limpiar fecha',
    locale = 'es-MX',
    disabled = false,
    disabledDates,
    align = 'start',
    className,
}: DateFilterProps) {
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    const selectedDate = useMemo(() => parseDateValue(value), [value]);

    const formattedLabel = useMemo(() => {
        if (!selectedDate) return null;

        return new Intl.DateTimeFormat(locale, {
            dateStyle: 'medium',
        }).format(selectedDate);
    }, [selectedDate, locale]);

    const handleDateSelect = (date: Date | undefined) => {
        onChange(formatDateQuery(date));
        setIsCalendarOpen(false);
    };

    return (
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    className={cn(
                        'h-9 min-w-50 justify-start gap-2 text-left font-normal',
                        className,
                    )}
                >
                    <CalendarIcon className="size-4 shrink-0 text-primary" />
                    {formattedLabel ? (
                        <span>{formattedLabel}</span>
                    ) : (
                        <span className="text-muted-foreground">
                            {placeholder}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-auto p-0" align={align}>
                <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    disabled={disabledDates}
                />

                {selectedDate && (
                    <div className="border-t p-2 text-center">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="w-full text-xs"
                            onClick={() => handleDateSelect(undefined)}
                        >
                            {clearLabel}
                        </Button>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
}
