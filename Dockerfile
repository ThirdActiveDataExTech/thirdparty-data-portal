# stage 1: Vite 빌드
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# stage 2: nginx 정적 서빙
FROM nginx:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
# nginx 기본 설정은 ConfigMap으로 마운트 (런타임 교체 가능)
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
