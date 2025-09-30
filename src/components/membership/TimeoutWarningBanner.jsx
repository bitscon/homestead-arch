import React from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Clock } from 'lucide-react';

export default function TimeoutWarningBanner({ onContinue }) {
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-lg z-50 p-4">
      <Alert className="bg-yellow-100 border-yellow-300 text-yellow-900 shadow-lg">
        <Clock className="h-5 w-5 text-yellow-600" />
        <AlertDescription className="flex items-center justify-between">
          <div>
            <p className="font-semibold">Your session is about to expire.</p>
            <p className="text-sm">Click 'Continue' to remain logged in.</p>
          </div>
          <Button 
            onClick={onContinue}
            className="bg-yellow-400 hover:bg-yellow-500 text-yellow-900"
          >
            Continue Session
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}