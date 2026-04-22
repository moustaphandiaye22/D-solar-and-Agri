import { api } from '../lib/axios';
export const submitContactForm = async (payload) => {
    const { data } = await api.post('/contact', payload);
    return data;
};
