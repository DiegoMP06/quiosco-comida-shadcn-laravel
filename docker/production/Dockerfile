# syntax=docker/dockerfile:1

# ---------- Base PHP ----------
FROM php:8.4-fpm-alpine AS base

RUN apk add --no-cache \
    libpq icu-libs libzip libpng libjpeg-turbo libwebp libavif freetype oniguruma \
    jpegoptim optipng pngquant gifsicle \
    && apk add --no-cache --virtual .build-deps \
    $PHPIZE_DEPS postgresql-dev icu-dev libzip-dev libpng-dev \
    libjpeg-turbo-dev libwebp-dev libavif-dev freetype-dev oniguruma-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp --with-avif \
    && docker-php-ext-install -j"$(nproc)" \
    pdo_pgsql zip bcmath exif intl mbstring gd pcntl opcache \
    && apk del .build-deps

WORKDIR /var/www/html

# ---------- Dependencias de Composer ----------
FROM base AS vendor

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
RUN apk add --no-cache unzip

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

COPY . .
RUN mkdir -p bootstrap/cache storage/logs storage/app/public storage/app/private \
    storage/framework/cache/data storage/framework/sessions storage/framework/views \
    && composer dump-autoload --no-dev --optimize

# ---------- Compilación del frontend (Wayfinder necesita PHP) ----------
FROM base AS assets

RUN apk add --no-cache libstdc++
COPY --from=node:24-alpine /usr/local/bin/node /usr/local/bin/node
COPY --from=node:24-alpine /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && npm install -g pnpm@10

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY --from=vendor /var/www/html ./

# Vite incrusta estos valores en el JavaScript al compilar
ARG VITE_APP_NAME
ARG VITE_REVERB_APP_KEY
ARG VITE_REVERB_HOST
ARG VITE_REVERB_PORT
ARG VITE_REVERB_SCHEME
ENV VITE_APP_NAME=$VITE_APP_NAME \
    VITE_REVERB_APP_KEY=$VITE_REVERB_APP_KEY \
    VITE_REVERB_HOST=$VITE_REVERB_HOST \
    VITE_REVERB_PORT=$VITE_REVERB_PORT \
    VITE_REVERB_SCHEME=$VITE_REVERB_SCHEME

RUN pnpm run build

# ---------- Aplicación (php-fpm, queue, scheduler, reverb) ----------
FROM base AS app

RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY docker/production/php.ini "$PHP_INI_DIR/conf.d/zz-app.ini"

COPY --from=vendor /var/www/html ./
COPY --from=assets /var/www/html/public/build ./public/build

COPY docker/production/entrypoint.sh /usr/local/bin/app-entrypoint
RUN sed -i 's/\r$//' /usr/local/bin/app-entrypoint \
    && chmod +x /usr/local/bin/app-entrypoint \
    && ln -sfn /var/www/html/storage/app/public public/storage \
    && chown -R www-data:www-data storage bootstrap/cache

USER www-data

ENTRYPOINT ["app-entrypoint"]
CMD ["php-fpm", "-F"]

# ---------- Servidor web ----------
FROM nginx:1-alpine AS web

COPY docker/production/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=assets /var/www/html/public /var/www/html/public
RUN ln -sfn /var/www/html/storage/app/public /var/www/html/public/storage
