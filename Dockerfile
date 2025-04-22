# Universal Dockerfile for Node.js and Python Services

# ---- Base stage ----
    FROM python:3.12-slim AS base
    WORKDIR /app
    
    # Install shared dependencies
    RUN apt-get update && apt-get install -y \
        curl git build-essential python3-dev \
        && rm -rf /var/lib/apt/lists/*
    
    # ---- Python Build Stage ----
    FROM base AS python-builder
    COPY . /app
    # Use your universal virtual env and install Python deps if requirements.txt exists
    RUN test -f requirements.txt && pip install --no-cache-dir -r requirements.txt || echo "No Python deps"
    
    # ---- Node.js Build Stage ----
    FROM node:20 AS node-builder
    WORKDIR /app
    COPY . /app
    RUN test -f package.json && npm install || echo "No Node.js project"
    
    # ---- Final Runtime Image ----
    FROM base AS final
    WORKDIR /app
    
    # Copy Python artifacts
    COPY --from=python-builder /app /app
    
    # Copy Node.js artifacts
    COPY --from=node-builder /app /app
    
    # Expose common ports (override in docker-compose)
    EXPOSE 3000 8000
    
    # Set default command (override in docker-compose)
    CMD ["bash"]
    