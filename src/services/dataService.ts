import apiClient from './api';

export const expensesService = {
  /**
   * Get all expenses
   */
  getExpenses: async () => {
    const response = await apiClient.get('/expenses');
    return response.data.data;
  },

  /**
   * Get current month expenses
   */
  getCurrentMonthExpenses: async () => {
    const response = await apiClient.get('/expenses/current-month');
    return response.data.data;
  },

  /**
   * Create new expense
   */
  createExpense: async (expense: {
    amount: number;
    description?: string;
    category_id?: string;
    bank_account_id?: string;
    date?: string;
    type?: 'expense' | 'income';
  }) => {
    const response = await apiClient.post('/expenses', expense);
    return response.data.data;
  },

  /**
   * Update expense
   */
  updateExpense: async (id: string, expense: {
    amount?: number;
    description?: string;
    category_id?: string;
    bank_account_id?: string;
    date?: string;
    type?: 'expense' | 'income';
  }) => {
    const response = await apiClient.put(`/expenses/${id}`, expense);
    return response.data.data;
  },

  /**
   * Delete expense
   */
  deleteExpense: async (id: string) => {
    await apiClient.delete(`/expenses/${id}`);
  },
};

export const categoriesService = {
  /**
   * Get all categories
   */
  getCategories: async () => {
    const response = await apiClient.get('/categories');
    return response.data.data;
  },

  /**
   * Create new category
   */
  createCategory: async (category: {
    name: string;
    icon?: string;
    color?: string;
  }) => {
    const response = await apiClient.post('/categories', category);
    return response.data.data;
  },

  /**
   * Update category
   */
  updateCategory: async (id: string, category: {
    name?: string;
    icon?: string;
    color?: string;
  }) => {
    const response = await apiClient.put(`/categories/${id}`, category);
    return response.data.data;
  },

  /**
   * Delete category
   */
  deleteCategory: async (id: string) => {
    await apiClient.delete(`/categories/${id}`);
  },
};

export const bankAccountsService = {
  /**
   * Get all bank accounts
   */
  getBankAccounts: async () => {
    const response = await apiClient.get('/bank-accounts');
    return response.data.data;
  },

  /**
   * Create new bank account
   */
  createBankAccount: async (account: {
    name: string;
    initial_balance?: number;
  }) => {
    const response = await apiClient.post('/bank-accounts', account);
    return response.data.data;
  },

  /**
   * Update bank account
   */
  updateBankAccount: async (id: string, account: {
    name?: string;
    initial_balance?: number;
    current_balance?: number;
  }) => {
    const response = await apiClient.put(`/bank-accounts/${id}`, account);
    return response.data.data;
  },

  /**
   * Delete bank account
   */
  deleteBankAccount: async (id: string) => {
    await apiClient.delete(`/bank-accounts/${id}`);
  },

  /**
   * Update primary bank account
   */
  updatePrimaryBankAccount: async (id: string) => {
    const response = await apiClient.put(`/bank-accounts/${id}/primary`);
    return response.data.data;
  },
};

export const budgetService = {
  /**
   * Get budget limits
   */
  getBudget: async () => {
    const response = await apiClient.get('/budget');
    return response.data.data;
  },

  /**
   * Update budget limits
   */
  updateBudget: async (budget: {
    monthly_limit?: number;
    weekly_limit?: number;
  }) => {
    const response = await apiClient.put('/budget', budget);
    return response.data.data;
  },
};

export const recurringExpensesService = {
  /**
   * Get all recurring expenses
   */
  getRecurringExpenses: async () => {
    const response = await apiClient.get('/recurring-expenses');
    return response.data.data;
  },

  /**
   * Create new recurring expense
   */
  createRecurringExpense: async (expense: {
    amount: number;
    description?: string;
    category_id?: string;
    bank_account_id?: string;
    frequency: string;
    type?: string;
    next_due_date?: string;
  }) => {
    const response = await apiClient.post('/recurring-expenses', expense);
    return response.data.data;
  },

  /**
   * Update recurring expense
   */
  updateRecurringExpense: async (id: string, expense: {
    amount?: number;
    description?: string;
    category_id?: string | null;
    bank_account_id?: string | null;
    frequency?: string;
    type?: string;
    next_due_date?: string;
  }) => {
    const response = await apiClient.put(`/recurring-expenses/${id}`, expense);
    return response.data.data;
  },

  /**
   * Toggle recurring expense active status
   */
  toggleRecurringExpense: async (id: string, is_active: boolean) => {
    const response = await apiClient.put(`/recurring-expenses/${id}/toggle`, {
      is_active,
    });
    return response.data.data;
  },

  /**
   * Delete recurring expense
   */
  deleteRecurringExpense: async (id: string) => {
    await apiClient.delete(`/recurring-expenses/${id}`);
  },

  /**
   * Process due recurring expenses
   */
  processRecurringExpenses: async () => {
    const response = await apiClient.post('/recurring-expenses/process');
    return response.data.data;
  },
};

export const groupsService = {
  getGroups: async () => {
    const response = await apiClient.get('/groups');
    return response.data.data;
  },

  getGroup: async (id: string) => {
    const response = await apiClient.get(`/groups/${id}`);
    return response.data.data;
  },

  createGroup: async (group: { name: string; description?: string }) => {
    const response = await apiClient.post('/groups', group);
    return response.data.data;
  },

  updateGroup: async (id: string, group: {
    name?: string;
    description?: string;
    is_archived?: boolean;
  }) => {
    const response = await apiClient.put(`/groups/${id}`, group);
    return response.data.data;
  },

  deleteGroup: async (id: string) => {
    await apiClient.delete(`/groups/${id}`);
  },

  getGroupMembers: async (groupId: string) => {
    const response = await apiClient.get(`/groups/${groupId}/members`);
    return response.data.data;
  },

  addGroupMember: async (groupId: string, member: {
    name: string;
    email: string;
  }) => {
    const response = await apiClient.post(`/groups/${groupId}/members`, member);
    return response.data.data;
  },

  updateGroupMember: async (groupId: string, memberId: string, member: {
    name?: string;
    nickname?: string;
  }) => {
    const response = await apiClient.put(`/groups/${groupId}/members/${memberId}`, member);
    return response.data.data;
  },

  removeGroupMember: async (groupId: string, memberId: string) => {
    await apiClient.delete(`/groups/${groupId}/members/${memberId}`);
  },

  getGroupExpenses: async (groupId: string) => {
    const response = await apiClient.get(`/groups/${groupId}/expenses`);
    return response.data.data;
  },

  createGroupExpense: async (groupId: string, expense: any) => {
    const response = await apiClient.post(`/groups/${groupId}/expenses`, expense);
    return response.data.data;
  },

  updateGroupExpense: async (groupId: string, expenseId: string, expense: any) => {
    const response = await apiClient.put(`/groups/${groupId}/expenses/${expenseId}`, expense);
    return response.data.data;
  },

  deleteGroupExpense: async (groupId: string, expenseId: string) => {
    await apiClient.delete(`/groups/${groupId}/expenses/${expenseId}`);
  },

  getGroupBalances: async (groupId: string) => {
    const response = await apiClient.get(`/groups/${groupId}/balances`);
    return response.data.data;
  },

  getGroupSettlements: async (groupId: string) => {
    const response = await apiClient.get(`/groups/${groupId}/settlements`);
    return response.data.data;
  },

  createSettlement: async (groupId: string, settlement: any) => {
    const response = await apiClient.post(`/groups/${groupId}/settlements`, settlement);
    return response.data.data;
  },

  deleteSettlement: async (groupId: string, settlementId: string) => {
    await apiClient.delete(`/groups/${groupId}/settlements/${settlementId}`);
  },

  joinGroupByInvite: async (inviteCode: string) => {
    const response = await apiClient.post(`/groups/join/${inviteCode}`);
    return response.data.data;
  },
};

export const notificationsService = {
  /**
   * Subscribe to push notifications
   */
  subscribeToPush: async (subscription: PushSubscription) => {
    const response = await apiClient.post('/notifications/subscribe', subscription);
    return response.data;
  },

  /**
   * Get all notifications
   */
  getNotifications: async (unreadOnly = false) => {
    const response = await apiClient.get('/notifications', {
      params: { unreadOnly },
    });
    return response.data;
  },

  /**
   * Mark notification as read
   */
  markAsRead: async (notificationId: string) => {
    const response = await apiClient.put(`/notifications/${notificationId}/read`);
    return response.data;
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async () => {
    const response = await apiClient.put('/notifications/read-all');
    return response.data;
  },

  /**
   * Delete notification
   */
  deleteNotification: async (notificationId: string) => {
    await apiClient.delete(`/notifications/${notificationId}`);
  },

  /**
   * Get notification preferences
   */
  getPreferences: async () => {
    const response = await apiClient.get('/notifications/preferences');
    return response.data.preferences;
  },

  /**
   * Update notification preferences
   */
  updatePreferences: async (preferences: {
    budget_alerts?: boolean;
    weekly_summary?: boolean;
    monthly_recap?: boolean;
    group_updates?: boolean;
    marketing_emails?: boolean;
    payment_receipts?: boolean;
  }) => {
    const response = await apiClient.put('/notifications/preferences', preferences);
    return response.data.preferences;
  },
};
