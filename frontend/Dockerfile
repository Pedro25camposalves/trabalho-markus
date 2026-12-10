# ---- Build stage ----
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
# Certificados extras (inspeção HTTPS de antivírus). A pasta pode ter só .gitkeep.
COPY certs/ /tmp/extra-ca/
RUN set -eu; \
    files=""; \
    for f in /tmp/extra-ca/*.pem /tmp/extra-ca/*.crt; do \
      if [ -f "$f" ]; then files="$files $f"; fi; \
    done; \
    if [ -n "$files" ]; then cat $files > /tmp/extra-ca-bundle.pem; export NODE_EXTRA_CA_CERTS=/tmp/extra-ca-bundle.pem; fi; \
    npm ci
COPY . .
RUN npm run build

# ---- Runtime stage ----
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
