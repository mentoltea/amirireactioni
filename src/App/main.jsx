import * as React from "react";
import { createRoot } from "react-dom/client";
import * as App from "./App.jsx";

const state = {
    index: 0,
    text: "igor I AMIR xoxoxo (ebutsya)",
};

const root = createRoot(document.body);
root.render(<App.Root basepath="./" />);
