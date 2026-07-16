# 1. Development Stage
FROM node:22-alpine AS development
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5173
# This is what will run during local development
CMD ["npm", "run", "dev"]

# 2. Build Stage (For Production)
FROM development AS build
RUN npm run build

# 3. Production Stage
FROM nginx:alpine AS production
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
