import { createRouter } from "@solidjs/router"
import { fileRoutes } from "@solidjs/router/fs"
import { pageRoutes } from "virtual:file-routes"

const Router = createRouter({ routes: fileRoutes(pageRoutes) })

export function App() {
    return <Router>{(props) => <>{props.children}</>}</Router>
}
