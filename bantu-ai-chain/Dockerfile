# Rust build for blockchain node
FROM rust:1.72 as builder
WORKDIR /app
COPY . .
RUN cargo build --release

FROM debian:bullseye-slim
WORKDIR /app
COPY --from=builder /app/target/release/bantu-chain /usr/local/bin/bantu-chain
CMD ["bantu-chain"]
