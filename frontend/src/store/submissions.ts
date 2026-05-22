import { defineStore } from 'pinia';
import axios from 'axios';

export interface Submission {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  positionAppliedFor: string;
  createdAt: string;
  zohoCandidateId: string | null;
}

export const useSubmissionsStore = defineStore('submissions', {
  state: () => ({
    submissions: [] as Submission[],
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    fetching: false,
    submitting: false,
    fetchError: null as string | null,
    submitError: null as string | null,
  }),

  actions: {
    async fetchSubmissions(page = 1, limit = 5) {
      this.fetching = true;
      this.fetchError = null;
      try {
        const response = await axios.get('/submissions', {
          params: { page, limit },
        });
        const { data, meta } = response.data;
        this.submissions = data;
        this.totalItems = meta.total;
        this.totalPages = meta.totalPages;
        this.currentPage = meta.page;
      } catch (err: any) {
        this.fetchError = err.response?.data?.error || 'Failed to retrieve application history.';
      } finally {
        this.fetching = false;
      }
    },

    async submitApplication(formData: FormData): Promise<boolean> {
      this.submitting = true;
      this.submitError = null;
      try {
        await axios.post('/submissions', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return true;
      } catch (err: any) {
        this.submitError = err.response?.data?.error || 'Failed to submit application. Please review your entries and try again.';
        return false;
      } finally {
        this.submitting = false;
      }
    },
  },
});
