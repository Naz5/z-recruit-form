<template>
  <v-layout class="rounded rounded-md fill-height dashboard-layout">
    <!-- Sidebar Navigation (Left Panel) -->
    <v-navigation-drawer
      class="glass-sidebar"
      permanent
      width="280"
    >
      <div class="pa-6 d-flex flex-column justify-space-between fill-height">
        <div>
          <!-- Branding Header -->
          <div class="d-flex align-center mb-8">
            <v-avatar color="primary" class="mr-3" size="40">
              <v-icon color="white">mdi-briefcase-outline</v-icon>
            </v-avatar>
            <div>
              <span class="d-block font-weight-bold text-white text-subtitle-1 lh-1">Candidate Portal</span>
              <span class="d-block text-caption text-grey">Job Dashboard</span>
            </div>
          </div>

          <!-- Navigation Tabs -->
          <div class="nav-links-container">
            <button
              class="nav-link-btn"
              :class="{ active: activeTab === 'form' }"
              @click="handleTabSwitch('form')"
            >
              <v-icon class="mr-3" size="20">mdi-clipboard-text-outline</v-icon>
              Application Form
            </button>

            <button
              class="nav-link-btn"
              :class="{ active: activeTab === 'list' }"
              @click="handleTabSwitch('list')"
            >
              <v-icon class="mr-3" size="20">mdi-history</v-icon>
              Submitted Forms
            </button>
          </div>
        </div>

        <!-- Authenticated User Profile & Logout -->
        <div>
          <v-divider class="mb-4 border-grey-darken-3"></v-divider>
          <div class="d-flex align-center justify-space-between mb-4">
            <div class="overflow-hidden mr-2">
              <span class="d-block text-caption text-grey">Logged in as</span>
              <span class="d-block text-body-2 font-weight-bold text-white text-truncate">{{ authStore.user?.email }}</span>
            </div>
            <v-tooltip text="Sign Out">
              <template v-slot:activator="{ props }">
                <v-btn
                  v-bind="props"
                  icon="mdi-logout"
                  variant="text"
                  color="grey"
                  size="small"
                  @click="handleLogoutClick"
                ></v-btn>
              </template>
            </v-tooltip>
          </div>
        </div>
      </div>
    </v-navigation-drawer>

    <!-- Centered Workspaces (Main Workspace) -->
    <v-main class="d-flex align-center justify-center main-content-pane">
      <v-container class="pa-4 pa-md-8 d-flex justify-center fill-height align-center" fluid>
        <!-- Tab: Application Form -->
        <CandidateForm
          ref="candidateFormRef"
          v-show="activeTab === 'form'"
          @submit-success="onSubmissionSuccess"
        />

        <!-- Tab: Submitted Forms History -->
        <v-card
          v-show="activeTab === 'list'"
          class="glass-card pa-6 pa-md-8 w-100 mx-auto"
          max-width="840"
          variant="flat"
        >
          <div class="d-flex flex-column flex-sm-row justify-space-between align-start align-sm-center mb-6">
            <div>
              <h2 class="text-h5 font-weight-bold text-white mb-1">Application History</h2>
              <p class="text-caption text-grey">All previous submissions generated under this account</p>
            </div>
            <v-btn
              color="primary"
              variant="tonal"
              size="small"
              class="mt-3 mt-sm-0 rounded-lg"
              prepend-icon="mdi-refresh"
              :loading="submissionsStore.fetching"
              @click="loadHistory(1)"
            >
              Refresh
            </v-btn>
          </div>

          <!-- Skeleton Loaders -->
          <div v-if="submissionsStore.fetching && submissionsStore.submissions.length === 0" class="py-12">
            <v-progress-linear color="primary" indeterminate height="4" class="mb-4 rounded"></v-progress-linear>
            <div class="text-center text-caption text-grey">Loading submission database...</div>
          </div>

          <!-- Submissions List Table -->
          <div v-else-if="submissionsStore.submissions.length > 0">
            <v-table class="bg-transparent text-white border border-grey-darken-4 rounded-xl overflow-hidden mb-6 history-table">
              <thead>
                <tr>
                  <th class="text-left font-weight-bold text-grey">Position</th>
                  <th class="text-left font-weight-bold text-grey">Date</th>
                  <th class="text-left font-weight-bold text-grey">Contact Email</th>
                  <th class="text-left font-weight-bold text-grey">Zoho Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="sub in submissionsStore.submissions" :key="sub.id" class="history-table-row">
                  <td class="font-weight-bold text-white">
                    <v-chip size="small" color="primary" class="font-weight-bold text-indigo-lighten-4">
                      {{ sub.positionAppliedFor }}
                    </v-chip>
                  </td>
                  <td class="text-grey-lighten-1">{{ formatDate(sub.createdAt) }}</td>
                  <td class="text-grey-lighten-1">{{ sub.email }}</td>
                  <td>
                    <v-chip
                      size="small"
                      :color="sub.zohoCandidateId ? 'success' : 'error'"
                      class="font-weight-bold"
                    >
                      <v-icon start size="14">{{ sub.zohoCandidateId ? 'mdi-check' : 'mdi-alert' }}</v-icon>
                      {{ sub.zohoCandidateId ? 'Synced' : 'Pending' }}
                    </v-chip>
                  </td>
                </tr>
              </tbody>
            </v-table>

            <!-- Pagination Bar -->
            <div class="d-flex justify-center mt-4">
              <v-pagination
                v-model="submissionsStore.currentPage"
                :length="submissionsStore.totalPages"
                total-visible="5"
                color="primary"
                rounded="lg"
                density="comfortable"
                @update:model-value="loadHistory"
              ></v-pagination>
            </div>
          </div>

          <!-- Empty State Container -->
          <div v-else class="text-center py-12 pa-6 d-flex flex-column align-center justify-center">
            <v-avatar color="surface-variant" size="72" class="mb-4 text-grey">
              <v-icon size="36">mdi-folder-open-outline</v-icon>
            </v-avatar>
            <h3 class="text-h6 font-weight-bold text-white mb-2">No Submissions Found</h3>
            <p class="text-caption text-grey max-width-p mb-6">
              You haven't submitted any job application forms yet. Head over to the Application Form tab to create your first submission!
            </p>
            <v-btn
              color="primary"
              class="px-6 rounded-lg font-weight-bold"
              prepend-icon="mdi-plus"
              @click="activeTab = 'form'"
            >
              Start Application
            </v-btn>
          </div>
        </v-card>
      </v-container>
    </v-main>

    <!-- Tab-Switching Unsaved Changes Confirmation Modal -->
    <v-dialog v-model="confirmDialog" max-width="420" persistent>
      <v-card class="glass-card pa-6 text-center rounded-xl border border-grey-darken-3">
        <v-avatar color="error" size="56" class="mb-4 align-self-center">
          <v-icon size="28" color="white">mdi-alert-outline</v-icon>
        </v-avatar>
        <h3 class="text-h6 font-weight-bold text-white mb-2">Discard Progress?</h3>
        <p class="text-body-2 text-grey mb-6">
          You are currently filling out the candidate application form. If you navigate away, all your in-memory progress will be lost.
        </p>
        <div class="d-flex justify-space-around">
          <v-btn
            variant="text"
            color="grey"
            class="rounded-lg font-weight-bold"
            @click="confirmDialog = false"
          >
            Cancel
          </v-btn>
          <v-btn
            color="error"
            class="rounded-lg font-weight-bold px-6"
            @click="executePendingNavigation"
          >
            Yes, Discard
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </v-layout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import { useSubmissionsStore } from '../store/submissions';
import CandidateForm from './CandidateForm.vue';
import type { CandidateFormInstance } from './CandidateForm.vue';

const router = useRouter();
const authStore = useAuthStore();
const submissionsStore = useSubmissionsStore();

const activeTab = ref<'form' | 'list'>('form');
const confirmDialog = ref(false);
const candidateFormRef = ref<CandidateFormInstance | null>(null);

// Tracks where the user wanted to go when we intercepted with the dirty dialog
let pendingTab: 'form' | 'list' | 'logout' | null = null;

onMounted(() => {
  // Fetch history initially on boot to cache table details
  loadHistory(1);
});

function loadHistory(page = 1) {
  submissionsStore.fetchSubmissions(page, 5);
}

// Intercept tab changes to check for dirty status
function handleTabSwitch(tab: 'form' | 'list') {
  if (activeTab.value === tab) return;

  if (activeTab.value === 'form' && candidateFormRef.value?.isDirty) {
    pendingTab = tab;
    confirmDialog.value = true;
  } else {
    activeTab.value = tab;
    if (tab === 'list') {
      loadHistory(1);
    }
  }
}

// Intercept logout to check for dirty status
function handleLogoutClick() {
  if (activeTab.value === 'form' && candidateFormRef.value?.isDirty) {
    pendingTab = 'logout';
    confirmDialog.value = true;
  } else {
    executeLogout();
  }
}

// Dialog Confirmation Action
function executePendingNavigation() {
  confirmDialog.value = false;

  // Clear in-memory dirty status by resetting the child form
  if (candidateFormRef.value) {
    candidateFormRef.value.resetForm();
  }

  if (pendingTab === 'logout') {
    executeLogout();
  } else if (pendingTab) {
    activeTab.value = pendingTab;
    if (pendingTab === 'list') {
      loadHistory(1);
    }
  }
  pendingTab = null;
}

function executeLogout() {
  authStore.logout();
  router.push({ name: 'login' });
}

// Callback when form is successfully submitted
function onSubmissionSuccess() {
  // Reset active tab to history to display the new entry
  activeTab.value = 'list';
  loadHistory(1);
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}
</script>

<style scoped>
.dashboard-layout {
  min-height: 100vh;
}

.glass-sidebar {
  background: rgba(18, 24, 38, 0.4) !important;
  backdrop-filter: blur(16px) saturate(110%);
  border-right: 1px solid rgba(255, 255, 255, 0.05) !important;
  z-index: 1004;
}

.main-content-pane {
  background: transparent;
  min-height: 100vh;
}

/* Sidebar Navigation Buttons */
.nav-links-container {
  display: flex;
  flex-column: column;
  flex-direction: column;
  gap: 8px;
}

.nav-link-btn {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 12px 16px;
  background: transparent;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  color: #94a3b8;
  text-align: left;
  cursor: pointer;
  transition: all 0.3s ease;
}

.nav-link-btn:hover {
  background: rgba(255, 255, 255, 0.03);
  color: #fff;
}

.nav-link-btn.active {
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.2);
  color: var(--v-primary-base, #6366f1);
  font-weight: 600;
}

.max-width-p {
  max-width: 420px;
}

/* History table customization */
.history-table th {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
}

.history-table-row {
  transition: background 0.3s ease;
}

.history-table-row:hover {
  background: rgba(255, 255, 255, 0.015);
}

.history-table-row td {
  border-bottom: 1px solid rgba(255, 255, 255, 0.04) !important;
  height: 52px;
}
</style>
