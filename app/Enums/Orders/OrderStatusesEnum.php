<?php

declare(strict_types=1);

namespace App\Enums\Orders;

enum OrderStatusesEnum: string
{
    case Pending = 'pending';
    case Preparing = 'preparing';
    case Ready = 'ready';
    case Sent = 'sent';
    case Complete = 'complete';
    case Canceled = 'canceled';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pendiente',
            self::Preparing => 'En preparación',
            self::Ready => 'Listo',
            self::Sent => 'Enviado',
            self::Complete => 'Completado',
            self::Canceled => 'Cancelado',
        };
    }

    /**
     * Retorna las transiciones de estado permitidas según si la orden es de delivery o local.
     *
     * @return array<self>
     */
    public function allowedTransitions(bool $homeDelivery): array
    {
        return match ($this) {
            self::Pending => [self::Preparing, self::Canceled],
            self::Preparing => $homeDelivery
                ? [self::Sent, self::Canceled]
                : [self::Ready, self::Canceled],
            self::Ready => $homeDelivery ? [] : [self::Complete],
            self::Sent => $homeDelivery ? [self::Complete] : [],
            self::Complete, self::Canceled => [],
        };
    }
}
