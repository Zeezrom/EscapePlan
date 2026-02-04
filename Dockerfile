FROM node:20-alpine

WORKDIR /app

# Install deps first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci

# App source (overridden by bind-mount in docker-compose for dev)
COPY . .

EXPOSE 3000

# Dev server (env.local is mounted by docker-compose)
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]

