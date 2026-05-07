import { defineStore } from 'pinia';
import { COMPANY } from '../constants/company';
import {
  fetchCompanySettings,
  updateCompanySettings,
  type CompanySettings,
  type CompanySettingsPayload,
} from '../services/settings';

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    company: { ...COMPANY, coordinates: { ...COMPANY.coordinates } } as CompanySettings,
    loading: false,
    saving: false,
  }),
  actions: {
    async hydrate() {
      this.loading = true;
      try {
        this.company = await fetchCompanySettings();
      } finally {
        this.loading = false;
      }
    },
    async updateCompany(payload: CompanySettingsPayload) {
      this.saving = true;
      try {
        this.company = await updateCompanySettings(payload);
        return this.company;
      } finally {
        this.saving = false;
      }
    },
  },
});
