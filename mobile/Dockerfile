# Stage 1: Build Ionic App
FROM node:18-alpine AS build
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code & build web assets
COPY . .
RUN npm run build

# Stage 2: Serve dengan Nginx
FROM nginx:alpine
# Copy hasil build ke folder public nginx
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]