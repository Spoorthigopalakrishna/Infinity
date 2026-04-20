# Infinity Health Portal Frontend

A comprehensive medical technology platform frontend designed for healthcare management. It provides doctors, patients, and administrators with an integrated system for managing appointments, medical records, and patient care.

## Features

- Role-based dashboards (Patient, Doctor, Staff, Admin)
- Appointment booking and management
- Symptom checker with AI recommendations
- Real-time health metrics and charts
- Patient records and profile management
- Privacy and data control

## Technologies

- **Frontend Framework:** React with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS with shadcn/ui components
- **State Management:** React Context
- **Testing:** Cypress for E2E tests

## Setup and Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd infinity-health-portal-source
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components for different routes
├── contexts/      # React contexts for state management
├── hooks/         # Custom React hooks
├── lib/           # Utility functions and API clients
├── services/      # API service functions
├── types/         # TypeScript type definitions
└── assets/        # Static assets
```

## Development

- Use `npm run lint` to check code quality
- Run E2E tests with `npx cypress run`
- Ensure all components are properly typed with TypeScript

## Contributing

1. Create a feature branch from `frontend`
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

[Add license information if applicable]

