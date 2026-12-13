# Local stand-in for Hostinger: Apache with .htaccess support and PHP 8.3.
FROM php:8.3-apache
# unzip: Composer unpacks packages with it.
RUN apt-get update && apt-get install -y --no-install-recommends unzip \
 && rm -rf /var/lib/apt/lists/* \
 && docker-php-ext-install pdo_mysql \
 && a2enmod rewrite headers expires deflate alias proxy proxy_http proxy_wstunnel
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY sites/ /etc/apache2/sites-available/
RUN a2dissite 000-default && a2ensite dev static \
 && sed -i 's/^Listen 80$//' /etc/apache2/ports.conf \
 && mkdir -p /var/www/dev
WORKDIR /var/www
