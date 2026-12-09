import { apiRequest } from "./client.js";

export const getBlogposts = (signal) => apiRequest("/blogposts", { signal });

export const getBlogpost = (id, signal) => apiRequest(`/blogposts/${id}`, { signal });
