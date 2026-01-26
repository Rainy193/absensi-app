# Gunakan Node versi ringan
FROM node:18-alpine

WORKDIR /app

# Copy package.json dulu biar cache installnya awet
COPY package*.json ./
RUN npm install

# Copy sisa kodingan
COPY . .

# Expose port (sesuai server.js Anda 3000)
EXPOSE 3000

CMD ["npm", "start"]