import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const UserDebug: React.FC = () => {
  const { user, firebaseUser } = useAuth();

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Current User Debug</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-xs">
          <div>
            <strong>Auth User:</strong>
            <pre className="bg-muted p-2 rounded mt-1 overflow-auto">
              {JSON.stringify(user, null, 2)}
            </pre>
          </div>
          <div>
            <strong>Firebase User:</strong>
            <pre className="bg-muted p-2 rounded mt-1 overflow-auto">
              {JSON.stringify(firebaseUser, null, 2)}
            </pre>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserDebug;