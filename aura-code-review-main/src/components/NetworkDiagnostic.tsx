import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { testAPI } from '@/lib/api';
import { CheckCircle, XCircle, RefreshCw, AlertTriangle } from 'lucide-react';

const NetworkDiagnostic: React.FC = () => {
  const [status, setStatus] = useState<'checking' | 'success' | 'error'>('checking');
  const [details, setDetails] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const runDiagnostic = async () => {
    setLoading(true);
    setStatus('checking');
    setDetails('Testing connection...');

    try {
      // Test basic fetch to backend
      const response = await fetch('http://localhost:5000/api/health');
      
      if (response.ok) {
        const data = await response.json();
        setStatus('success');
        setDetails(`Backend is running: ${data.message}`);
      } else {
        setStatus('error');
        setDetails(`Backend responded with status: ${response.status}`);
      }
    } catch (error: any) {
      setStatus('error');
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        setDetails('Cannot connect to backend. Make sure the server is running on port 5000.');
      } else {
        setDetails(`Network error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runDiagnostic();
  }, []);

  const getStatusIcon = () => {
    if (loading) return <RefreshCw className="h-5 w-5 animate-spin" />;
    if (status === 'success') return <CheckCircle className="h-5 w-5 text-green-500" />;
    if (status === 'error') return <XCircle className="h-5 w-5 text-red-500" />;
    return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
  };

  const getStatusBadge = () => {
    if (status === 'success') return <Badge className="bg-green-500">Connected</Badge>;
    if (status === 'error') return <Badge variant="destructive">Disconnected</Badge>;
    return <Badge variant="secondary">Checking...</Badge>;
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          Network Status
          {getStatusBadge()}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm">
          <p className="font-medium mb-2">Backend Connection:</p>
          <p className="text-muted-foreground">{details}</p>
        </div>
        
        <div className="space-y-2">
          <p className="text-xs font-medium">Quick Checks:</p>
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              Frontend: http://localhost:8080 ✅
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${status === 'success' ? 'bg-green-500' : 'bg-red-500'}`} />
              Backend: http://localhost:5000 {status === 'success' ? '✅' : '❌'}
            </div>
          </div>
        </div>

        <Button 
          onClick={runDiagnostic} 
          disabled={loading}
          variant="outline" 
          size="sm"
          className="w-full"
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Test Connection
        </Button>

        {status === 'error' && (
          <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded text-xs">
            <p className="font-medium text-red-700 dark:text-red-300 mb-1">Troubleshooting:</p>
            <ul className="text-red-600 dark:text-red-400 space-y-1">
              <li>• Make sure backend server is running: <code>npm run dev</code></li>
              <li>• Check if port 5000 is available</li>
              <li>• Verify MongoDB is running</li>
              <li>• Check firewall/antivirus settings</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NetworkDiagnostic;