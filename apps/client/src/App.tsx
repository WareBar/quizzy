import { router } from "./routes";
import { RouterProvider } from "react-router-dom";
import { ThemeProvider } from "./context/theme-context";
import { AuthProvider } from "./context/auth-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

import './index.css'
import { ToastProvider } from "./context/toast-context";
import { Toaster } from "./components/ui/toaster";



const queryClient = new QueryClient()
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <ThemeProvider defaultTheme="light">
            <RouterProvider router={router}/>
            <Toaster/>
          </ThemeProvider>

        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  )
}

export default App
