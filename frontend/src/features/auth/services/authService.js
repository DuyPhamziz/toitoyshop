import api from "../../../api/api";

export const register = (user) => {
    const response = api.post("/auth/register", user);

    return response;
}

export const login = (credentials) => {
    const response = api.post("/auth/login", credentials);

    return response;
};

export const sendEmailOtp = (email) => {
    return api.post("/auth/email/send-otp", { email });
};

export const verifyEmailOtp = (email, otp) => {
    return api.post("/auth/email/verify-otp", { email, otp });
};