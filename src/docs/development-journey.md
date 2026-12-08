# Development Journey - Karen Bansale

## [2026-11-24] - Milestone 1: Weeks 12-18 Kit Integration & Auth Setup
- **Objective:** Integrate the Weeks 12–18 kit, configure environment security variables, and prepare the backend for user accounts, password hashing, and JWT authentication.
- **Actions Taken:**
  - Integrated the new kit files, restored previous work using Git, and aligned repository branch history (`feature/auth`).
  - Configured secure environment variables (`JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGINS`).
  - Ran the automatic check framework (`npm run check`) to baseline passing database and seed tests.
- **Challenges Encountered:** Dealing with initial 401 Unauthorized responses on Postman and missing auth route mounting.
- **Next Steps:** Implement user registration and login endpoints, mount `auth.routes.js`, and generate valid tokens to pass the automated test checks.