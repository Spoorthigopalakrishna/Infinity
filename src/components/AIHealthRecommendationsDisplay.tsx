/**
 * AI Health Recommendations Display Component
 * Shows wellness guidance based on symptom analysis
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Droplets,
  Moon,
  Utensils,
  Activity,
  Brain,
  AlertTriangle,
  Heart,
  Shield
} from 'lucide-react';
import type { AIHealthRecommendations } from '@/types/symptomChecker';
import { ExportUI } from './ExportUI';

interface AIHealthRecommendationsDisplayProps {
  recommendations: AIHealthRecommendations;
  className?: string;
}

const AIHealthRecommendationsDisplay: React.FC<AIHealthRecommendationsDisplayProps> = ({
  recommendations,
  className = ''
}) => {
  // Icon mapping
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'water':
        return <Droplets className="h-6 w-6 text-primary" />;
      case 'sleep':
        return <Moon className="h-6 w-6 text-primary" />;
      case 'utensils':
        return <Utensils className="h-6 w-6 text-primary" />;
      case 'activity':
        return <Activity className="h-6 w-6 text-primary" />;
      case 'brain':
        return <Brain className="h-6 w-6 text-primary" />;
      default:
        return <Heart className="h-6 w-6 text-primary" />;
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex justify-end">
        <ExportUI hasData={recommendations.recommendations.length > 0} />
      </div>      
      {/* Summary */}
      <Card className="glass-card overflow-hidden">
        <div className="bg-primary/10 border-b border-primary/20 p-4">
          <CardTitle className="flex items-center gap-2 text-lg font-bold text-primary">
            <Shield className="h-5 w-5" />
            Health Summary
          </CardTitle>
        </div>
        <CardContent className="p-5">
          <p className="text-muted-foreground leading-relaxed">{recommendations.summary}</p>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="h-1.5 w-10 rounded-xl bg-gradient-to-r from-primary to-transparent" />
          <h3 className="text-2xl font-bold text-foreground">Wellness Recommendations</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {recommendations.recommendations.map((rec, index) => (
            <Card
              key={index}
              className="bg-card border border-primary/20 transition-all duration-300 hover:shadow-glow hover:border-primary/50"
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    {getIcon(rec.icon)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground mb-1 text-lg">{rec.title}</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{rec.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Preventive Tips */}
      <Card className="bg-card border border-primary/30">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-primary">
            <Shield className="h-5 w-5" />
            Preventive Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {recommendations.preventive_tips.map((tip, index) => (
              <li key={index} className="flex items-start gap-3">
                <Badge className="mt-0.5 flex-shrink-0 bg-primary/20 text-primary border border-primary/30">
                  {index + 1}
                </Badge>
                <span className="text-sm text-muted-foreground">{tip}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Warning */}
      <Alert className="border-warning/30 bg-warning/10">
        <AlertTriangle className="h-4 w-4 text-warning" />
        <AlertDescription className="text-warning">{recommendations.warning}</AlertDescription>
      </Alert>
    </div>
  );
};

export default AIHealthRecommendationsDisplay;