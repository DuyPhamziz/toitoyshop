import { useLayoutEffect, useRef, useState } from "react";
import MainHeader from "./MainHeader";
import NavBar from "./NavBar";
import TopBar from "./TopBar";

export default function SiteHeader() {
  const [mainHeaderHeight, setMainHeaderHeight] = useState(0);
  const mainHeaderRef = useRef(null);

  useLayoutEffect(() => {
    if (!mainHeaderRef.current) {
      return undefined;
    }

    const updateHeights = () => {
      const nextMainHeaderHeight = mainHeaderRef.current?.getBoundingClientRect().height || 0;
      setMainHeaderHeight(nextMainHeaderHeight);
    };

    updateHeights();

    const observer = new ResizeObserver(updateHeights);
    if (mainHeaderRef.current) {
      observer.observe(mainHeaderRef.current);
    }

    window.addEventListener("resize", updateHeights);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeights);
    };
  }, []);

  return (
    <div className="relative z-[80]">
      <TopBar />
      <MainHeader ref={mainHeaderRef} offsetTop={0} />
      <NavBar offsetTop={mainHeaderHeight} />
    </div>
  );
}
