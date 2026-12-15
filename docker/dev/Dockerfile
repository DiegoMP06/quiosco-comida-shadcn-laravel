# syntax=docker/dockerfile:1

FROM php:8.4-cli-alpine

RUN apk add --no-cache \
    libpq icu-libs libzip libpng libjpeg-turbo libwebp libavif freetype oniguruma \
    sqlite-libs unzip git bash \
    && apk add --no-cache --virtual .build-deps \
    $PHPIZE_DEPS postgresql-dev sqlite-dev icu-dev libzip-dev libpng-dev \
    libjpeg-turbo-dev libwebp-dev libavif-dev freetype-dev oniguruma-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp --with-avif \
    && docker-php-ext-install -j"$(nproc)" \
    pdo_pgsql pdo_sqlite zip bcmath exif intl mbstring gd pcntl \
    && apk del .build-deps

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY --from=node:24-alpine /usr/local/bin/node /usr/local/bin/node
COPY --from=node:24-alpine /usr/local/lib/node_modules /usr/local/lib/node_modules

RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && npm install -g pnpm@10

WORKDIR /var/www/html

EXPOSE 8000 5173 8080
