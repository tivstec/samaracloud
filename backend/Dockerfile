FROM node:20-alpine

WORKDIR /app

# Install dependencies and PostgreSQL client for optional DB init
COPY package.json package-lock.json* ./
RUN npm ci --production && apk add --no-cache postgresql-client

# Copy app source
COPY . .

RUN chmod +x ./docker-entrypoint.sh

ENV NODE_ENV=production
EXPOSE 4000

CMD ["./docker-entrypoint.sh"]
