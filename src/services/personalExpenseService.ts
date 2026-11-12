import { apiDelete, apiGet, apiPost } from "@/config/api";

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message?: string;
  data: T;
}

export interface PersonalExpensePayload {
  purpose: string;
  price: number;
}

export interface PersonalExpenseResponse extends PersonalExpensePayload {
  _id: string;
  createdAt: string;
}

const createPersonalExpense = async (payload: PersonalExpensePayload) => {
  const response = await apiPost<
    PersonalExpensePayload,
    ApiResponse<PersonalExpenseResponse>
  >("/personal-expenses/", payload);

  return response.data.data;
};

const getMyPersonalExpenses = async () => {
  const response = await apiGet<ApiResponse<PersonalExpenseResponse[]>>(
    "/personal-expenses/me",
  );

  return response.data.data;
};

const deletePersonalExpense = async (expenseId: string) => {
  await apiDelete(`/personal-expenses/${expenseId}`);
};

export const personalExpenseService = {
  createPersonalExpense,
  getMyPersonalExpenses,
  deletePersonalExpense,
};