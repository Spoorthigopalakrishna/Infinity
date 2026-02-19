/**
 * Step 1: Symptom Selection Component
 * Allows users to search and select multiple symptoms from predefined list
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Search, X, CheckCircle2, User, Cake } from 'lucide-react';
import {
  SYMPTOM_LIST,
  SYMPTOM_CATEGORIES,
  searchSymptoms,
  getSymptomsByCategory,
} from '@/lib/symptomCheckerData';
import type { SymptomDefinition } from '@/types/symptomChecker';

interface Step1Props {
  selectedSymptomIds: string[];
  onSymptomChange: (symptomIds: string[]) => void;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  error?: string;
}

const Step1SymptomSelection: React.FC<Step1Props> = ({
  selectedSymptomIds,
  onSymptomChange,
  age,
  gender,
  error,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<string>('all');
  const [customSymptom, setCustomSymptom] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  // Filter symptoms based on search query or category
  const filteredSymptoms = useMemo(() => {
    if (searchQuery.trim()) {
      return searchSymptoms(searchQuery);
    }

    if (activeTab === 'all') {
      return SYMPTOM_LIST.filter((s) => s.category !== 'other');
    }

    return getSymptomsByCategory(activeTab);
  }, [searchQuery, activeTab]);

  const handleSymptomToggle = useCallback(
    (symptomId: string) => {
      const newIds = selectedSymptomIds.includes(symptomId)
        ? selectedSymptomIds.filter((id) => id !== symptomId)
        : [...selectedSymptomIds, symptomId];
      onSymptomChange(newIds);
    },
    [selectedSymptomIds, onSymptomChange]
  );

  const handleAddCustomSymptom = useCallback(() => {
    if (customSymptom.trim() && !selectedSymptomIds.includes('sym_custom')) {
      onSymptomChange([...selectedSymptomIds, 'sym_custom']);
      setCustomSymptom('');
      setShowCustomInput(false);
    }
  }, [customSymptom, selectedSymptomIds, onSymptomChange]);

  const handleRemoveCustom = useCallback(() => {
    onSymptomChange(
      selectedSymptomIds.filter((id) => id !== 'sym_custom')
    );
  }, [selectedSymptomIds, onSymptomChange]);

  const categories = Object.entries(SYMPTOM_CATEGORIES).filter(
    ([key]) => key !== 'other'
  );

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">
          What symptoms are you experiencing?
        </h2>
        <p className="text-muted-foreground">
          Select all that apply. You can search by name or browse by category.
        </p>
      </div>

      {/* Patient Context - Age & Gender */}
      {(age !== undefined || gender) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-2 border-primary/20 rounded-xl">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-lg">
              <Cake className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Age</p>
              <p className="text-lg font-semibold text-foreground">
                {age !== undefined ? `${age} years` : 'Not provided'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-lg">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Gender</p>
              <p className="text-lg font-semibold text-foreground capitalize">
                {gender ? gender : 'Not provided'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <Alert className="border-2 border-destructive bg-destructive/5">
          <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
          <AlertDescription className="text-destructive ml-3">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search symptoms (e.g., cough, fever, headache)..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setActiveTab('all');
          }}
          className="input-medical pl-12"
        />
      </div>

      {/* Category Tabs */}
      {!searchQuery && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant={activeTab === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('all')}
            className="font-medium"
          >
            All Symptoms
          </Button>
          {categories.map(([categoryKey, categoryInfo]) => (
            <Button
              key={categoryKey}
              variant={activeTab === categoryKey ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveTab(categoryKey)}
              className="font-medium"
            >
              {categoryInfo.icon} {categoryInfo.label}
            </Button>
          ))}
        </div>
      )}

      {/* Symptoms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto p-4 bg-secondary/20 border border-border/50 rounded-xl">
        {filteredSymptoms.map((symptom) => (
          <label
            key={symptom.id}
            className="flex items-start gap-3 p-4 rounded-lg bg-card/50 border border-border/30 hover:border-primary/50 hover:bg-card transition-all cursor-pointer group"
          >
            <Checkbox
              checked={selectedSymptomIds.includes(symptom.id)}
              onCheckedChange={() => handleSymptomToggle(symptom.id)}
              className="mt-1 flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                {symptom.name}
              </div>
              {symptom.description && (
                <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {symptom.description}
                </div>
              )}
            </div>
          </label>
        ))}
      </div>

      {filteredSymptoms.length === 0 && (
        <div className="text-center py-12 rounded-xl bg-secondary/20 border border-border/50">
          <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-muted-foreground">No symptoms found matching your search.</p>
        </div>
      )}

      {/* Custom Symptom Section */}
      <div className="space-y-3 pt-4 border-t border-border/50">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <span className="text-primary">+</span> Other Symptoms
        </h3>

        {selectedSymptomIds.includes('sym_custom') && (
          <div className="p-4 bg-primary/10 border-2 border-primary/30 rounded-lg flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Custom symptom added
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                You'll describe this in the additional notes section
              </p>
            </div>
            <button
              onClick={handleRemoveCustom}
              className="text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {!selectedSymptomIds.includes('sym_custom') && !showCustomInput && (
          <Button
            variant="outline"
            onClick={() => setShowCustomInput(true)}
            className="w-full"
          >
            + Add Other Symptom
          </Button>
        )}

        {showCustomInput && !selectedSymptomIds.includes('sym_custom') && (
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              placeholder="Describe your symptom..."
              value={customSymptom}
              onChange={(e) => setCustomSymptom(e.target.value)}
              maxLength={100}
              className="input-medical flex-1"
            />
            <div className="flex gap-2">
              <Button
                onClick={handleAddCustomSymptom}
                disabled={!customSymptom.trim()}
                className="flex-1 sm:flex-none"
              >
                Add
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowCustomInput(false);
                  setCustomSymptom('');
                }}
                className="flex-1 sm:flex-none"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Selected Count */}
      {selectedSymptomIds.length > 0 && (
        <div className="p-4 bg-success/10 border-2 border-success/30 rounded-lg">
          <p className="text-sm font-semibold text-success flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {selectedSymptomIds.length} symptom{selectedSymptomIds.length !== 1 ? 's' : ''} selected
          </p>
        </div>
      )}
    </div>
  );
};

export default Step1SymptomSelection;
