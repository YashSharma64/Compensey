FROM python:3.13-slim

WORKDIR /app

# Install system dependencies for C++ extensions and PostgreSQL client
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy pinned requirements first for caching
COPY requirements.txt .

# Install Python packages with no cache to minimize container size
RUN pip install --no-cache-dir -r requirements.txt

# Copy application source code
COPY . .

# Create unprivileged system user for container security
RUN useradd -m -u 1000 compensey && chown -R compensey:compensey /app
USER compensey

# Expose API port
EXPOSE 8000

# Start FastAPI server
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
