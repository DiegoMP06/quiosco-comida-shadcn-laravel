import { Button } from '@/components/ui/button';
import { useFullScreen } from '@/hooks/use-full-screen';
import { Maximize, Minimize } from 'lucide-react';

export default function ToggleScreenButton() {
    const { isFullScreen, toggleFullScreen } = useFullScreen();

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={toggleFullScreen}
            aria-label="Pantalla completa"
            className="size-9"
        >
            {isFullScreen ? (
                <Minimize className="size-4" />
            ) : (
                <Maximize className="size-4" />
            )}
        </Button>
    );
}
