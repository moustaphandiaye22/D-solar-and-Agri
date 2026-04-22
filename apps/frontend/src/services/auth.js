import { api } from '../lib/axios';
export const fetchMe = async () => {
    const { data } = await api.get('/users/me');
    return data;
};
