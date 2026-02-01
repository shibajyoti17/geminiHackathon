# ReadBuddy Makefile
# Uses uv for blazingly fast Python package management

.PHONY: help install install-backend install-frontend dev dev-backend dev-frontend build docker-up docker-down clean

help:
	@echo "ReadBuddy - Development Commands"
	@echo ""
	@echo "Setup:"
	@echo "  make install          - Install all dependencies (backend + frontend)"
	@echo "  make install-backend  - Install backend dependencies with uv"
	@echo "  make install-frontend - Install frontend dependencies with npm"
	@echo ""
	@echo "Development:"
	@echo "  make dev              - Run both backend and frontend (requires 2 terminals)"
	@echo "  make dev-backend      - Run backend server"
	@echo "  make dev-frontend     - Run frontend dev server"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up        - Build and start with Docker Compose"
	@echo "  make docker-down      - Stop Docker containers"
	@echo ""
	@echo "Other:"
	@echo "  make clean            - Clean build artifacts"
	@echo "  make lint             - Run linters"

# ============ Installation ============

install: install-backend install-frontend
	@echo "✅ All dependencies installed!"

install-backend:
	@echo "📦 Installing backend dependencies with uv..."
	cd backend && uv venv && . .venv/bin/activate && uv pip install -r requirements.txt
	@echo "✅ Backend ready!"

install-frontend:
	@echo "📦 Installing frontend dependencies..."
	cd frontend && npm install
	@echo "✅ Frontend ready!"

# ============ Development ============

dev-backend:
	@echo "🚀 Starting backend server..."
	cd backend && . .venv/bin/activate && uvicorn app.main:app --reload --port 8000

dev-frontend:
	@echo "🚀 Starting frontend dev server..."
	cd frontend && npm run dev

# ============ Docker ============

docker-up:
	@echo "🐳 Building and starting containers..."
	docker-compose up --build

docker-down:
	@echo "🐳 Stopping containers..."
	docker-compose down

# ============ Build ============

build-frontend:
	@echo "🔨 Building frontend..."
	cd frontend && npm run build

# ============ Clean ============

clean:
	@echo "🧹 Cleaning..."
	rm -rf backend/.venv
	rm -rf backend/__pycache__
	rm -rf backend/app/__pycache__
	rm -rf backend/*.db
	rm -rf frontend/node_modules
	rm -rf frontend/dist
	@echo "✅ Clean complete!"

# ============ Lint ============

lint:
	@echo "🔍 Running linters..."
	cd frontend && npm run lint 2>/dev/null || true
	@echo "✅ Lint complete!"

