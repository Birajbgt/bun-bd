.PHONY: help build deploy develop staging production status logs clean

# Environment variables
ENV ?= $(shell git branch --show-current)

# Default target
help:
	@echo "GoTravel Partner - Universal Build and Deploy"
	@echo "============================================="
	@echo ""
	@echo "Available targets:"
	@echo "  develop    - Build and deploy to develop environment"
	@echo "  staging    - Build and deploy to staging environment" 
	@echo "  production - Build and deploy to production environment"
	@echo ""
	@echo "Individual commands:"
	@echo "  build ENV=<env>   - Build Docker image for environment"
	@echo "  deploy ENV=<env>  - Deploy to environment"
	@echo "  status ENV=<env>  - Show deployment status"
	@echo "  logs ENV=<env>    - Show service logs"
	@echo "  clean ENV=<env>   - Remove deployment"
	@echo ""
	@echo "Required environment variables per environment:"
	@echo "  DOPPLER_TOKEN           - Doppler API token"
	@echo "  GITHUB_TOKEN            - GitHub registry token"
	@echo "  GITHUB_ACTOR            - GitHub username"
	@echo "  POSTGRES_USER           - Database username"
	@echo "  POSTGRES_PASSWORD       - Database password"
	@echo ""
	@echo "Examples:"
	@echo "  make develop           # Deploy to develop"
	@echo "  make build ENV=staging # Build for staging"
	@echo "  make logs ENV=production # Show production logs"

# Build Docker image
build:
	@echo "Building Docker image for $(ENV)..."
	@chmod +x scripts/build.sh
	@./scripts/build.sh $(ENV)

# Deploy to environment
deploy:
	@echo "Deploying to $(ENV)..."
	@chmod +x scripts/deploy.sh
	@./scripts/deploy.sh $(ENV)

# Full develop pipeline
develop: ENV=develop
develop: build deploy
	@echo "Develop deployment completed!"
	@echo "API: https://devapi.gotravelpartner.com.au"
	@echo "Dashboard: https://dev-dashboard.gotravelpartner.com.au"

# Full staging pipeline  
staging: ENV=staging
staging: build deploy
	@echo "Staging deployment completed!"
	@echo "API: https://stagingapi.gotravelpartner.com.au"
	@echo "Dashboard: https://staging-dashboard.gotravelpartner.com.au"
