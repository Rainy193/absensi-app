# TAHAP 1: Build React
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# TAHAP 2: Serving dengan Nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Copy config nginx khusus (kita buat di langkah 3)
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]