import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

export default function OnboardingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-poker-green via-green-700 to-poker-green flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-poker-green rounded-full mb-4">
          <CheckCircle className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome!</h1>
        <p className="text-gray-600">
          Your account has been created successfully. Let's get started with your poker learning journey.
        </p>
        <button
          onClick={() => navigate('/')}
          className="w-full bg-poker-green text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
        >
          Get Started
        </button>
      </div>
    </div>
  );
}

