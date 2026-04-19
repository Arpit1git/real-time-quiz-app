import axios from "axios";

const BASE_URL = "http://localhost:8888";



const apiClient = axios.create({
    
    baseURL: BASE_URL, 
    withCredentials: true, 
    headers: {
        'Content-Type': 'application/json',
    },
    
});

apiClient.interceptors.response.use(

    (response :any)=>{
        return response ;
    },
    
    async (error:any)=>{
          
        const originalRequest = error.config;

        console.log("error.config :",error.config);

        if(error.response?.status == 401 && ! originalRequest._retry){
              
                if(originalRequest.url.includes("/api/auth/refresh")){
                    console.log("error :",error);
                   return Promise.reject(error);
                }
            originalRequest._retry = true; 
            console.log(" 401 Detected! Attempting to refresh token...");

            try {
                await apiClient.post('/api/auth/refresh');
                console.log(" Token Refreshed! Retrying original request.");

                return apiClient(originalRequest);

            } catch (refreshError:any) {
                 console.error(" Refresh Failed:", refreshError);
                   // Optional: Force a window reload or redirect to /login here
                return Promise.reject(refreshError);
                 
            }
        }
         return Promise.reject(error);
    }

)

export default apiClient;

