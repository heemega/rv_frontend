// src/hooks/useCustomerPreferences.ts
import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PreferencesService, CustomerPreferences } from '../services/PreferencesService.ts';

export const useCustomerPreferences = () => {
  const [customerPref, setCustomerPref] = useState<CustomerPreferences>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const getCustomerPreferences = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const preferences = await PreferencesService.getCustomerPreferences();
      if (preferences) {
        setCustomerPref(preferences);
      }
    } catch (error: any) {
      setError(error.message);
      if (error.message === 'Authentication required') {
        navigate('/signin');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const updateCustomerPreferences = useCallback(async (preferences: Partial<CustomerPreferences>) => {
    setLoading(true);
    setError(null);

    try {
      const result = await PreferencesService.updateCustomerPreferences(preferences);

      if (result.success) {
        // Refresh preferences to get the latest data
        await getCustomerPreferences();
        return { success: true, message: result.message };
      } else {
        setError(result.message || 'Update failed');
        return { success: false, message: result.message };
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to update preferences';
      setError(errorMessage);

      if (error.message === 'Authentication required') {
        navigate('/signin');
      }

      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [getCustomerPreferences, navigate]);

  const updateSinglePreference = useCallback(async (key: string, value: any, syncToServer: boolean = false) => {
    try {
      await PreferencesService.updatePreference(key, value, syncToServer);

      // Update local state
      setCustomerPref(prev => ({ ...prev, [key]: value }));
    } catch (error: any) {
      setError(error.message);
    }
  }, []);

  return {
    customerPref,
    loading,
    error,
    getCustomerPreferences,
    updateCustomerPreferences,
    updateSinglePreference,
    clearError: () => setError(null),
  };
};