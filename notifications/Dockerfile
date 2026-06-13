FROM golang:1.26-alpine AS builder
WORKDIR /app
COPY go.mod main.go ./
RUN go build -o notifications .

FROM alpine:latest
WORKDIR /app
COPY --from=builder /app/notifications .
EXPOSE 4000
CMD ["./notifications"]
