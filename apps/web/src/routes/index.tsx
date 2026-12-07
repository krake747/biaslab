import { HomeIntro } from "../features/home/home"
import { ModuleList } from "../features/lab/module-list"
import { Frame } from "../pattern/frame"

export default function IndexRoute() {
    return (
        <Frame>
            <HomeIntro />
            <ModuleList />
        </Frame>
    )
}
