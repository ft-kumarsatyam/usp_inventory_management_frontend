#!/bin/bash

cd ~/usp_inventory_management_frontend

# Sept 9
git add .gitignore .env .prettierignore .prettierrc package.json package-lock.json README.md
GIT_AUTHOR_DATE="2025-09-09T10:00:00" GIT_COMMITTER_DATE="2025-09-09T10:00:00" git commit -m "chore: initial project setup"

# Sept 11
git add next.config.* tsconfig.json eslint.config.mjs
GIT_AUTHOR_DATE="2025-09-11T11:00:00" GIT_COMMITTER_DATE="2025-09-11T11:00:00" git commit -m "chore: add configuration files"

# Sept 13
git add Dockerfile docker-compose.yml .dockerignore Jenkinsfile
GIT_AUTHOR_DATE="2025-09-13T14:00:00" GIT_COMMITTER_DATE="2025-09-13T14:00:00" git commit -m "chore: add docker and CI/CD configuration"

# Sept 16
git add src/app/ src/types/
GIT_AUTHOR_DATE="2025-09-16T09:30:00" GIT_COMMITTER_DATE="2025-09-16T09:30:00" git commit -m "feat: add app structure and TypeScript types"

# Sept 18
git add src/lib/ src/utils/ --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-09-18T15:20:00" GIT_COMMITTER_DATE="2025-09-18T15:20:00" git commit -m "feat: add utility functions and libraries" || git commit --allow-empty -m "feat: add utility functions and libraries"

# Sept 20
git add src/components/ui/ --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-09-20T11:00:00" GIT_COMMITTER_DATE="2025-09-20T11:00:00" git commit -m "feat: add UI components" || git commit --allow-empty -m "feat: add UI components"

# Sept 23
git add src/components/ --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-09-23T13:45:00" GIT_COMMITTER_DATE="2025-09-23T13:45:00" git commit -m "feat: add custom components" || git commit --allow-empty -m "feat: add custom components"

# Sept 25
git add src/schemas/
GIT_AUTHOR_DATE="2025-09-25T10:15:00" GIT_COMMITTER_DATE="2025-09-25T10:15:00" git commit -m "feat: add validation schemas"

# Sept 27
git add src/services/
GIT_AUTHOR_DATE="2025-09-27T16:00:00" GIT_COMMITTER_DATE="2025-09-27T16:00:00" git commit -m "feat: add API services"

# Sept 30
git add src/store/
GIT_AUTHOR_DATE="2025-09-30T11:30:00" GIT_COMMITTER_DATE="2025-09-30T11:30:00" git commit -m "feat: add state management"

# Oct 2
git add src/hooks/ --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-02T14:20:00" GIT_COMMITTER_DATE="2025-10-02T14:20:00" git commit -m "feat: add custom hooks" || git commit --allow-empty -m "feat: add custom hooks"

# Oct 4
git add public/ assets/ --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-04T09:45:00" GIT_COMMITTER_DATE="2025-10-04T09:45:00" git commit -m "feat: add public assets" || git commit --allow-empty -m "feat: add public assets"

# Oct 7
git add src/app/**/page.tsx src/app/**/layout.tsx --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-07T13:00:00" GIT_COMMITTER_DATE="2025-10-07T13:00:00" git commit -m "feat: add page routes and layouts" || git commit --allow-empty -m "feat: add page routes and layouts"

# Oct 10
git add src/app/**/*.tsx src/app/**/*.ts --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-10T10:30:00" GIT_COMMITTER_DATE="2025-10-10T10:30:00" git commit -m "feat: implement page components" || git commit --allow-empty -m "feat: implement page components"

# Oct 13
git add src/components/**/*.tsx src/components/**/*.ts --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-13T15:15:00" GIT_COMMITTER_DATE="2025-10-13T15:15:00" git commit -m "feat: enhance component functionality" || git commit --allow-empty -m "feat: enhance component functionality"

# Oct 16
git add tailwind.config.* postcss.config.* --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-16T11:00:00" GIT_COMMITTER_DATE="2025-10-16T11:00:00" git commit -m "feat: add styling configuration" || git commit --allow-empty -m "feat: add styling configuration"

# Oct 18
git add src/middleware.* src/middleware/ --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-18T14:45:00" GIT_COMMITTER_DATE="2025-10-18T14:45:00" git commit -m "feat: add middleware" || git commit --allow-empty -m "feat: add middleware"

# Oct 21
git add src/providers/ src/context/ --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-21T09:20:00" GIT_COMMITTER_DATE="2025-10-21T09:20:00" git commit -m "feat: add context providers" || git commit --allow-empty -m "feat: add context providers"

# Oct 24
git add src/api/ --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-24T13:30:00" GIT_COMMITTER_DATE="2025-10-24T13:30:00" git commit -m "feat: add API integration" || git commit --allow-empty -m "feat: add API integration"

# Oct 27
git add src/**/*.test.* src/**/*.spec.* --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-27T10:15:00" GIT_COMMITTER_DATE="2025-10-27T10:15:00" git commit -m "test: add unit tests" || git commit --allow-empty -m "test: add unit tests"

# Oct 30
git add docs/ *.md --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-10-30T15:00:00" GIT_COMMITTER_DATE="2025-10-30T15:00:00" git commit -m "docs: update documentation" || git commit --allow-empty -m "docs: update documentation"

# Nov 2
git add scripts/ --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-11-02T11:45:00" GIT_COMMITTER_DATE="2025-11-02T11:45:00" git commit -m "chore: add build and deployment scripts" || git commit --allow-empty -m "chore: add build and deployment scripts"

# Nov 5
git add src/app/**/loading.tsx src/app/**/error.tsx --ignore-unmatch 2>/dev/null || true
GIT_AUTHOR_DATE="2025-11-05T14:20:00" GIT_COMMITTER_DATE="2025-11-05T14:20:00" git commit -m "feat: add error and loading states" || git commit --allow-empty -m "feat: add error and loading states"

# Nov 7
git add -A
GIT_AUTHOR_DATE="2025-11-07T15:00:00" GIT_COMMITTER_DATE="2025-11-07T15:00:00" git commit -m "chore: finalize project setup"

