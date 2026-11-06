import { router } from "./routes";
import { RouterProvider } from "react-router-dom";
import { ThemeProvider } from "./context/theme-context";
import { AuthProvider } from "./context/auth-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import './index.css'


const queryClient = new QueryClient()
function App() {
  return (
    <QueryClientProvider client={queryClient}>

      <AuthProvider>

        <ThemeProvider
        defaultTheme="light"
        >
          <RouterProvider router={router}/>
        </ThemeProvider>

      </AuthProvider>

    </QueryClientProvider>
  )
}

export default App
