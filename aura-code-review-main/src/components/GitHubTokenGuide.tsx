import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const GitHubTokenGuide: React.FC = () => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const steps = [
    {
      step: 1,
      title: 'Go to GitHub Settings',
      description: 'Navigate to GitHub Personal Access Tokens page',
      action: (
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.open('https://github.com/settings/tokens/new', '_blank')}
        >
          <ExternalLink className="mr-2 h-4 w-4" />
          Open GitHub
        </Button>
      )
    },
    {
      step: 2,
      title: 'Create New Token',
      description: 'Click "Generate new token" → "Generate new token (classic)"',
      action: null
    },
    {
      step: 3,
      title: 'Configure Token',
      description: 'Fill in the required fields:',
      details: [
        { label: 'Note', value: 'AI Code Reviewer Access' },
        { label: 'Expiration', value: '90 days (or custom)' }
      ]
    },
    {
      step: 4,
      title: 'Select Scopes',
      description: 'Check these permissions:',
      scopes: [
        { name: 'repo', description: 'Full control of private repositories' },
        { name: 'user:email', description: 'Access user email addresses' }
      ]
    },
    {
      step: 5,
      title: 'Generate & Copy',
      description: 'Click "Generate token" and copy the token immediately',
      warning: 'You won\'t be able to see it again!'
    }
  ];

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-green-500" />
          GitHub Token Setup Guide
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {steps.map((step) => (
          <div key={step.step} className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                {step.step}
              </div>
            </div>
            <div className="flex-1 space-y-2">
              <h3 className="font-semibold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.description}</p>
              
              {step.details && (
                <div className="space-y-1">
                  {step.details.map((detail, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">{detail.label}</Badge>
                      <span className="text-sm">{detail.value}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => copyToClipboard(detail.value)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              
              {step.scopes && (
                <div className="space-y-1">
                  {step.scopes.map((scope, index) => (
                    <div key={index} className="flex items-start gap-2 p-2 bg-muted/50 rounded">
                      <Badge variant="secondary" className="text-xs font-mono">{scope.name}</Badge>
                      <span className="text-xs text-muted-foreground">{scope.description}</span>
                    </div>
                  ))}
                </div>
              )}
              
              {step.warning && (
                <div className="p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-xs text-yellow-700 dark:text-yellow-300">
                  ⚠️ {step.warning}
                </div>
              )}
              
              {step.action && step.action}
            </div>
          </div>
        ))}
        
        <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded">
          <h4 className="font-semibold text-sm mb-2">Token Format</h4>
          <p className="text-xs text-muted-foreground mb-2">Your token should look like this:</p>
          <code className="text-xs bg-muted px-2 py-1 rounded">ghp_1234567890abcdef1234567890abcdef12345678</code>
        </div>
      </CardContent>
    </Card>
  );
};

export default GitHubTokenGuide;