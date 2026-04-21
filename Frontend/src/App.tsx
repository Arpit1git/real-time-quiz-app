
import {RouterProvider} from 'react-router';
import router from './App.routers';
import {AuthProvider} from "./feature/auth/authContext.tsx";

const App = () => {
  return (
       
    <AuthProvider>
       <RouterProvider router={router}/>
    </AuthProvider>
      
  )
}

export default App

