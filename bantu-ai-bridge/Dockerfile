# Multi-stage build for Rust + Node.js
FROM rust:1.72 as builder
WORKDIR /app
COPY . .
RUN cargo build --release

FROM node:20 as node-builder
WORKDIR /app
COPY . .
RUN npm install && npm run build

FROM debian:bullseye-slim
WORKDIR /app
COPY --from=builder /app/target/release/bantu-bridge /usr/local/bin/bantu-bridge
COPY --from=node-builder /app/dist /app/dist
CMD ["bantu-bridge"]
