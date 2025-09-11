# Usa Node 20 en Alpine (liviano)
FROM node:20-alpine

# Entorno de ejecución
ENV NODE_ENV=production

# Carpeta de trabajo
WORKDIR /app

# Copiar package.json y lock primero (mejor cache)
COPY package*.json ./

# Instalar solo dependencias de producción
RUN npm ci --omit=dev

# Copiar todo el código
COPY . .

# Puerto expuesto
EXPOSE 8080

# Comando de inicio
CMD ["node", "src/server.js"]
