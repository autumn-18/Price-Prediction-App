AI-Powered Real Estate Price Predictor App

# **1. Project Summary**
This full-stack application utilizes a custom Multi-Layer Perceptron (MLP) neural network to estimate property values with high precision. Unlike static algorithm-based calculators, this system dynamically trains a TensorFlow.js model on the Kaggle Housing Prices dataset.

It captures non-linear relationships between 8 distinct architectural features—including square footage, furnishing status, and amenities to deliver real-time, data-driven valuations. The application features a secure, production-grade Node.js backend serving a high-performance React frontend.

## **2. Backend Tech Stack**
The server architecture focuses on security, performance, and computational efficiency.

- Runtime Environment: Node.js
- Web Framework: Express.js
- Machine Learning Engine: TensorFlow.js (@tensorflow/tfjs)


## **3. Frontend Tech Stack**

- Build Tool: Vite
- Framework: React 18
- Styling: Tailwind CSS
- Component Library: Shadcn/UI 
- Icons: Lucide React


## **4. Backend Setup & Execution**

- Step 1: Navigate to the backend directory - cd backend
- Step 2: Install dependencies - npm install
- Step 3: Start the server and train the model - node server.js


## **5. Frontend Setup & Execution**

Ensure the backend is running on port 5000 before starting the frontend.

- Step 1: Navigate to the frontend directory - cd frontend
- Step 2: Install dependencies - npm install
- Step 3: Start the development server - npm run dev
- Step 4: Access the Application - Open your browser and navigate to the local host URL provided in the terminal
