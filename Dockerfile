FROM php:8.4-cli

# Dependencias del sistema, extensiones PHP (MySQL, Postgres, GD/WebP para Media Library) y Node + pnpm
RUN apt-get update && apt-get install -y --no-install-recommends \
    git unzip curl libpq-dev libpng-dev libjpeg-dev libfreetype6-dev \
    libwebp-dev libzip-dev libicu-dev libxml2-dev default-mysql-client \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j"$(nproc)" pdo pdo_mysql pdo_pgsql gd zip intl bcmath exif opcache \
    && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && npm install -g pnpm@10 \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
COPY . .

# Instalar dependencias y compilar frontend (con .env temporal para Wayfinder)
RUN composer install --no-dev --optimize-autoloader --no-interaction \
    && cp .env.example .env || touch .env \
    && pnpm install --frozen-lockfile \
    && pnpm run build \
    && rm -f .env \
    && rm -rf node_modules \
    && mkdir -p storage/framework/{cache,sessions,views} storage/logs bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

EXPOSE 8080

CMD php artisan storage:link || true && php artisan migrate --force && php -S 0.0.0.0:8080 -t public
