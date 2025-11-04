import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import NetworkDiagnostic from '@/components/NetworkDiagnostic';
import UserDebug from '@/components/UserDebug';
import { testAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

const Debug: React.FC = () => {
  const { user } = useAuth();
  const [testResults, setTestResults] = useState<any[]>([]);

  const runTests = async () => {
    const results = [];
    
    // Test 1: Basic fetch
    try {
      const response = await fetch('http://localhost:5000/api/health');
      const data = await response.json();
      results.push({ test: 'Basic Fetch', status: 'success', data });
    } catch (error) {
      results.push({ test: 'Basic Fetch', status: 'error', error: error.message });
    }

    // Test 2: API helper
    try {
      const success = await testAPI();
      results.push({ test: 'API Helper', status: success ? 'success' : 'error', data: { success } });
    } catch (error) {
      results.push({ test: 'API Helper', status: 'error', error: error.message });
    }

    // Test 3: CORS test
    try {
      const response = await fetch('http://localhost:5000/api/test', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Origin': 'http://localhost:8080'
        }
      });
      const data = await response.json();
      results.push({ test: 'CORS Test', status: 'success', data });
    } catch (error) {
      results.push({ test: 'CORS Test', status: 'error', error: error.message });
    }

    setTestResults(results);
  };

  return (
    <div className="min-h-screen bg-background pl-64">
      <div className="container mx-auto px-4 pt-8 pb-16 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">Debug Page</h1>
        
        <div className="grid gap-6 md:grid-cols-2">
          <NetworkDiagnostic />
          <UserDebug />
        </div>

        <div className="grid gap-6 md:grid-cols-2 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>User Info</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p><strong>Email:</strong> {user?.email || 'Not logged in'}</p>
                <p><strong>Display Name:</strong> {user?.displayName || 'N/A'}</p>
                <p><strong>GitHub:</strong> {user?.githubUsername || 'Not connected'}</p>
                <p><strong>Firebase UID:</strong> {user?.id || 'N/A'}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Connection Tests
              <Button onClick={runTests}>Run Tests</Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {testResults.length === 0 ? (
              <p className="text-muted-foreground">Click "Run Tests" to check connections</p>
            ) : (
              <div className="space-y-4">
                {testResults.map((result, index) => (
                  <div key={index} className="p-4 border rounded">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={result.status === 'success' ? 'default' : 'destructive'}>
                        {result.status}
                      </Badge>
                      <span className="font-medium">{result.test}</span>
                    </div>
                    <pre className="text-xs bg-muted p-2 rounded overflow-auto">
                      {JSON.stringify(result.data || result.error, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Environment Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p><strong>Frontend URL:</strong> {window.location.origin}</p>
              <p><strong>API URL:</strong> {import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}</p>
              <p><strong>Firebase Project:</strong> {import.meta.env.VITE_FIREBASE_PROJECT_ID}</p>
              <p><strong>User Agent:</strong> {navigator.userAgent}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Debug;