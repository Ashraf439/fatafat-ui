# One image recipe for all five apps. Pick the app with --build-arg APP=landing|customer|restaurant|admin|rider.
#   docker build --build-arg APP=customer --build-arg VITE_API_BASE_URL=https://api.example.com -t fatafat-customer .
# VITE_* values are baked into the JavaScript at build time, so changing them needs a rebuild.

# ---- build ------------------------------------------------------------------------
# Debian-based (glibc) image: Vite 8's native rolldown/lightningcss binaries install cleanly here.
FROM node:22-slim AS build
ARG APP
WORKDIR /src

# Install dependencies first so they're cached until the lockfile changes.
COPY ${APP}/package.json ${APP}/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY ${APP}/ ./

ARG VITE_API_BASE_URL
ARG VITE_WS_URL
ARG VITE_RAZORPAY_KEY_ID
# Landing page only: where its buttons and search send people
ARG VITE_CUSTOMER_URL
ARG VITE_RESTAURANT_URL
ARG VITE_RIDER_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_WS_URL=${VITE_WS_URL} \
    VITE_RAZORPAY_KEY_ID=${VITE_RAZORPAY_KEY_ID} \
    VITE_CUSTOMER_URL=${VITE_CUSTOMER_URL} \
    VITE_RESTAURANT_URL=${VITE_RESTAURANT_URL} \
    VITE_RIDER_URL=${VITE_RIDER_URL}
RUN npm run build

# ---- serve ------------------------------------------------------------------------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
