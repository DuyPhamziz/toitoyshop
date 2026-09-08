import MainHeader from "./MainHeader";
import TopBar from "./TopBar";

export default function SiteHeader() {
  return (
    <div className="relative z-[80]">
      <TopBar />
      <MainHeader offsetTop={0} />
    </div>
  );
}
