import React from 'react';
import { Button } from '../ui/button';
import { RotateCcw } from 'lucide-react';

type ResetFiltersProps = {
    handleResetFilters: () => void;
    label?: string;
};

export default function ResetFilters({
    handleResetFilters,
    label = 'Limpiar filtros',
}: ResetFiltersProps) {
    return (
        <Button
            type="button"
            variant="ghost"
            onClick={handleResetFilters}
            className="gap-2"
        >
            <RotateCcw className="size-4" />
            {label}
        </Button>
    );
}
