# BantuBlovk Miner Client Dockerfile
FROM rust:1.70-slim
LABEL maintainer="BantuBlovk"

WORKDIR /app
COPY . .

RUN cargo build --release

# Expose manifest and API endpoints
EXPOSE 8080

CMD ["cargo", "run", "--release"]
