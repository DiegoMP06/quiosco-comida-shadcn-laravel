import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';

type SearchFilterProps = {
    value?: string | null;
    onSearch: (value: string) => void;
    placeholder?: string;
    debounceMs?: number;
    className?: string;
};

export function SearchFilter({
    value = '',
    onSearch,
    placeholder = 'Buscar...',
    debounceMs = 350,
    className,
}: SearchFilterProps) {
    const normalizedValue = value ?? '';
    const [query, setQuery] = useState(normalizedValue);

    useEffect(() => {
        setQuery(normalizedValue);
    }, [normalizedValue]);

    useEffect(() => {
        if (query === normalizedValue) return;

        const timer = setTimeout(() => {
            onSearch(query.trim());
        }, debounceMs);

        return () => clearTimeout(timer);
    }, [query, normalizedValue, debounceMs, onSearch]);

    const handleClear = () => {
        setQuery('');
        onSearch('');
    };

    return (
        <div className={cn('relative w-full sm:max-w-xs', className)}>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                className="pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden"
            />

            {query && (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={handleClear}
                    aria-label="Limpiar búsqueda"
                    className="absolute top-1/2 right-1 size-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                    <X className="size-4" />
                </Button>
            )}
        </div>
    );
}
