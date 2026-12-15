#!/bin/sh
set -e

# Se cachea al arrancar para usar las variables reales de producción
php artisan optimize

exec "$@"
