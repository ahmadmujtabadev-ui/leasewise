FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy and install dependencies
COPY package.json package-lock.json ./

# Deterministic install for CI + avoid corrupted cache issues
RUN npm config set registry https://registry.npmjs.org/ \
 && npm config set fetch-retries 5 \
 && npm config set fetch-retry-mintimeout 20000 \
 && npm config set fetch-retry-maxtimeout 120000 \
 && npm cache clean --force \
 && npm ci --no-audit --no-fund

# Copy source files
COPY . .

# Set environment variable for Next.js build
ENV NEXT_PUBLIC_STAGE=stag
ENV NEXT_PUBLIC_STAGE=$NEXT_PUBLIC_STAGE


# Build the app
RUN npm run build

# Expose port
EXPOSE 3000

# Start the app
CMD ["npm", "start"]
