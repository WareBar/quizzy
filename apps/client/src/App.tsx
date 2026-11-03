import { router } from "./routes";
import { RouterProvider } from "react-router-dom";
import { ThemeProvider } from "./context/theme-context";
import { AuthProvider } from "./context/auth-context";
import './index.css'
function App() {
  return (
    <AuthProvider>

      <ThemeProvider
      defaultTheme="light"
      >
        <RouterProvider router={router}/>
      </ThemeProvider>

    </AuthProvider>
  )
}

export default App
