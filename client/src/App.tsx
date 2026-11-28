import { Route, Routes } from "react-router-dom";
import { InicioPage } from "./pages/InicioPage";
import "./App.css";

function App() {
  return (
    <Routes>
      <Route path="/" element={<InicioPage />} />
    </Routes>
  );
}

export default App;
