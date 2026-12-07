import HomeIntro from "../features/home/home";
import Frame from "../pattern/frame";

export default function IndexRoute() {
    return (
        <Frame>
            <HomeIntro />
        </Frame>
    );
}
