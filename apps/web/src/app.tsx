import { createRouter, defineRoutes } from "@solidjs/router";

import HomeRoute from "./routes/home";
import NotFoundRoute from "./routes/not-found";

const Router = createRouter({
    routes: defineRoutes([
        { path: "/", component: HomeRoute },
        { path: "*404", component: NotFoundRoute },
    ]),
});

export default function App() {
    return <Router>{(props) => <>{props.children}</>}</Router>;
}
