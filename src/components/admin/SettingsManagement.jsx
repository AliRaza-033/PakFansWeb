'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Plus, X, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsManagement() {
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    fanModels: [],
    fanColors: [],
    dispatchModes: [],
    electricityCompanies: [],
    pricePerFan: 0,
    vendor: ''
  });

  const [newValues, setNewValues] = useState({
    fanModel: '',
    fanColor: '',
    dispatchMode: '',
    electricityCompany: ''
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('/api/admin/settings');
      setSettings(response.data.settings);
      setFormData({
        fanModels: response.data.settings.fanModels || [],
        fanColors: response.data.settings.fanColors || [],
        dispatchModes: response.data.settings.dispatchModes || [],
        electricityCompanies: response.data.settings.electricityCompanies || [],
        pricePerFan: response.data.settings.pricePerFan || 0,
        vendor: response.data.settings.vendor || ''
      });
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setIsSaving(true);
      await axios.patch('/api/admin/settings', formData);
      toast.success('Settings updated successfully');
      fetchSettings();
    } catch (error) {
      console.error('Failed to update settings:', error);
      toast.error('Failed to update settings');
    } finally {
      setIsSaving(false);
    }
  };

  const addItem = (field, value) => {
    if (!value.trim()) return;
    if (formData[field].includes(value.trim())) {
      toast.error('Item already exists');
      return;
    }
    setFormData({
      ...formData,
      [field]: [...formData[field], value.trim()]
    });
    setNewValues({ ...newValues, [field.replace(/s$/, '')]: '' });
  };

  const removeItem = (field, index) => {
    setFormData({
      ...formData,
      [field]: formData[field].filter((_, i) => i !== index)
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Application Settings</h2>
          <p className="text-muted-foreground">
            Manage system-wide configuration and options
          </p>
        </div>
        <Button onClick={handleSaveSettings} disabled={isSaving}>
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Price Per Fan */}
        <Card>
          <CardHeader>
            <CardTitle>Price Per Fan</CardTitle>
            <CardDescription>Set the default price for each fan unit</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="pricePerFan">Price (₨)</Label>
              <Input
                id="pricePerFan"
                type="number"
                value={formData.pricePerFan}
                onChange={(e) => setFormData({ ...formData, pricePerFan: parseFloat(e.target.value) || 0 })}
                placeholder="11395"
              />
            </div>
          </CardContent>
        </Card>

        {/* Vendor */}
        <Card>
          <CardHeader>
            <CardTitle>Vendor Name</CardTitle>
            <CardDescription>Default vendor/manufacturer name</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="vendor">Vendor</Label>
              <Input
                id="vendor"
                value={formData.vendor}
                onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                placeholder="Vendor name"
              />
            </div>
          </CardContent>
        </Card>

        {/* Fan Models */}
        <Card>
          <CardHeader>
            <CardTitle>Fan Models</CardTitle>
            <CardDescription>Available fan models for orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newValues.fanModel}
                  onChange={(e) => setNewValues({ ...newValues, fanModel: e.target.value })}
                  placeholder="Add model..."
                  onKeyPress={(e) => e.key === 'Enter' && addItem('fanModels', newValues.fanModel)}
                />
                <Button 
                  size="icon" 
                  onClick={() => addItem('fanModels', newValues.fanModel)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.fanModels.map((model, index) => (
                  <Badge 
                    key={index} 
                    variant="secondary" 
                    className="gap-2 pr-1 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                  >
                    {model}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => removeItem('fanModels', index)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
                {formData.fanModels.length === 0 && (
                  <p className="text-sm text-muted-foreground">No models added yet</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fan Colors */}
        <Card>
          <CardHeader>
            <CardTitle>Fan Colors</CardTitle>
            <CardDescription>Available fan colors for orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newValues.fanColor}
                  onChange={(e) => setNewValues({ ...newValues, fanColor: e.target.value })}
                  placeholder="Add color..."
                  onKeyPress={(e) => e.key === 'Enter' && addItem('fanColors', newValues.fanColor)}
                />
                <Button 
                  size="icon" 
                  onClick={() => addItem('fanColors', newValues.fanColor)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.fanColors.map((color, index) => (
                  <Badge 
                    key={index} 
                    variant="secondary" 
                    className="gap-2 pr-1 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                  >
                    {color}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => removeItem('fanColors', index)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
                {formData.fanColors.length === 0 && (
                  <p className="text-sm text-muted-foreground">No colors added yet</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dispatch Modes */}
        <Card>
          <CardHeader>
            <CardTitle>Dispatch Modes</CardTitle>
            <CardDescription>Available dispatch/delivery methods</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newValues.dispatchMode}
                  onChange={(e) => setNewValues({ ...newValues, dispatchMode: e.target.value })}
                  placeholder="Add mode..."
                  onKeyPress={(e) => e.key === 'Enter' && addItem('dispatchModes', newValues.dispatchMode)}
                />
                <Button 
                  size="icon" 
                  onClick={() => addItem('dispatchModes', newValues.dispatchMode)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.dispatchModes.map((mode, index) => (
                  <Badge 
                    key={index} 
                    variant="secondary" 
                    className="gap-2 pr-1 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                  >
                    {mode}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => removeItem('dispatchModes', index)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
                {formData.dispatchModes.length === 0 && (
                  <p className="text-sm text-muted-foreground">No modes added yet</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Electricity Companies */}
        <Card>
          <CardHeader>
            <CardTitle>Electricity Companies</CardTitle>
            <CardDescription>Available electricity companies</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newValues.electricityCompany}
                  onChange={(e) => setNewValues({ ...newValues, electricityCompany: e.target.value })}
                  placeholder="Add company..."
                  onKeyPress={(e) => e.key === 'Enter' && addItem('electricityCompanies', newValues.electricityCompany)}
                />
                <Button 
                  size="icon" 
                  onClick={() => addItem('electricityCompanies', newValues.electricityCompany)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.electricityCompanies.map((company, index) => (
                  <Badge 
                    key={index} 
                    variant="secondary" 
                    className="gap-2 pr-1 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                  >
                    {company}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => removeItem('electricityCompanies', index)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
                {formData.electricityCompanies.length === 0 && (
                  <p className="text-sm text-muted-foreground">No companies added yet</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
