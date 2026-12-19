import { jsx as _jsx } from "react/jsx-runtime";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import App from "./App.jsx";
import "./index.css";
createRoot(document.getElementById("root")).render(_jsx(App, {}));
