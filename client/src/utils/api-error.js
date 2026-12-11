export const getApiError = (
  error,
  fallback = "Something went wrong"
) => {
  if (!error.response) {
    return "Unable to connect to the server. Please try again.";
  }

  return error.response.data?.message || fallback;
};

export const getFieldErrors = (error) => {
  const errors = error.response?.data?.errors;

  if (!Array.isArray(errors)) {
    return {};
  }

  return errors.reduce((result, item) => {
    if (item.field && !result[item.field]) {
      result[item.field] = item.message;
    }

    return result;
  }, {});
};