FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma
RUN npm ci

COPY tsconfig*.json ./
COPY nest-cli.json ./
COPY src ./src
COPY test ./test
RUN npm run prisma:generate && npm run build

ENV PORT=3001
EXPOSE 3001
CMD ["sh", "-c", "npx prisma db push && npm run prisma:seed && node dist/src/main.js"]
