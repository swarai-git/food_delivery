
let _token = null;

export const savePaymentToken = (token) => {
  _token = token;
};

export const getPaymentToken = () => _token;

export const clearPaymentToken = () => {
  _token = null;
};
