FROM node:20-slim

WORKDIR /app

# Copy package files first for layer caching
COPY package.json package-lock.json* ./
RUN npm install --production

# Copy application code
COPY src/ ./src/
COPY assets/ ./assets/

# Create non-root user
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser
USER appuser

EXPOSE 3000

ENV NODE_ENV=production
CMD ["node", "src/server.js"]