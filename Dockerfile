# --- Étape 1 : Dépendances ---
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copier les fichiers de dépendances
COPY package.json package-lock.json ./
RUN npm config set registry https://registry.npmmirror.com && \
    npm config set fetch-retry-maxtimeout 600000 && \
    npm config set fetch-retry-mintimeout 100000 && \
    npm config set fetch-retries 10 && \
    npm config set maxsockets 3 && \
    npm ci --no-audit --no-fund

# --- Étape 2 : Construction ---
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Variables publiques lues AU MOMENT DU BUILD (inlinées dans le HTML/bundle).
# Docker ignore un --build-arg qui n'est pas déclaré : ces deux lignes sont donc
# indispensables pour que Coolify puisse transmettre NEXT_PUBLIC_ONESIGNAL_APP_ID
# à `npm run build`. Défaut vide : sans identifiant, NotificationsPush renvoie
# null et le site fonctionne normalement, simplement sans notifications.
ARG NEXT_PUBLIC_ONESIGNAL_APP_ID=""
ENV NEXT_PUBLIC_ONESIGNAL_APP_ID=$NEXT_PUBLIC_ONESIGNAL_APP_ID

# On s'assure que NEXT_PUBLIC_SITE_URL est défini au build si nécessaire
# ATTENTION : ne pas déclarer d'ARG vide ici — une variable définie mais vide
# casserait metadataBase (lib/site.ts utilise `??`, qui ne rattrape pas "").
# ARG NEXT_PUBLIC_SITE_URL=""
# ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL

# Utilise Webpack car Turbopack requiert des liaisons natives non disponibles sur cette plate-forme Alpine Docker.
RUN npm run build -- --webpack

# --- Étape 3 : Exécution ---
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Valeur publique également disponible au runtime : les pages rendues à la
# demande (non prérendues) relisent process.env à chaque requête.
ARG NEXT_PUBLIC_ONESIGNAL_APP_ID=""
ENV NEXT_PUBLIC_ONESIGNAL_APP_ID=$NEXT_PUBLIC_ONESIGNAL_APP_ID

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copier les fichiers nécessaires du builder
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Important : copier le dossier data car le site lit le JSON au runtime
COPY --from=builder --chown=nextjs:nodejs /app/data ./data

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
