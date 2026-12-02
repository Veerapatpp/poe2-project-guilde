import { Navigate, Route, Routes, useParams } from "react-router";
import { Layout, LocaleRedirect } from "./components/Layout";
import { Builds } from "./pages/Builds";
import { Campaign } from "./pages/Campaign";
import { Home } from "./pages/Home";
import { Tools } from "./pages/Tools";

// An unknown page inside a language ("/th/xyz") goes back to that language's home.
const BackToHome = () => {
    const { lang } = useParams();
    return <Navigate to={`/${lang}`} replace />;
};

const App = () => {
    return (
        <Routes>
            <Route path="/" element={<LocaleRedirect />} />
            <Route path="/:lang" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="campaign" element={<Campaign />} />
                <Route path="builds" element={<Builds />} />
                <Route path="tools" element={<Tools />} />
                <Route path="*" element={<BackToHome />} />
            </Route>
            <Route path="*" element={<LocaleRedirect />} />
        </Routes>
    );
};

export default App;
