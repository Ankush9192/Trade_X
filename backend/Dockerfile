FROM node:22-alpine

WORKDIR /app

# Install production dependencies using package-lock.json
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy backend source code
COPY . .

# Ensure logs directory exists
RUN mkdir -p /app/logs

EXPOSE 5001

CMD ["npm", "start"]
