import api from "./api";

export const taskService = {
  getTasks: async (params = {}) => {
    const response = await api.get("/tasks", { params });
    return response.data;
  },

  getTask: async (id) => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  createTask: async (data) => {
    const response = await api.post("/tasks", data);
    return response.data;
  },

  updateTask: async (id, data) => {
    const response = await api.patch(`/tasks/${id}`, data);
    return response.data;
  },

  deleteTask: async (id) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  },

  updateRecurrence: async (id, data) => {
    const response = await api.patch(
      `/tasks/${id}/recurrence`,
      data
    );

    return response.data;
  },

  convertToRecurring: async (id, data) => {
    const response = await api.post(
      `/tasks/${id}/recurrence`,
      data
    );

    return response.data;
  },

  stopRepeat: async (id) => {
    const response = await api.patch(
      `/tasks/${id}/stop-repeat`
    );

    return response.data;
  },

  restartRepeat: async (id, data = {}) => {
    const response = await api.patch(
      `/tasks/${id}/restart-repeat`,
      data
    );

    return response.data;
  },
};